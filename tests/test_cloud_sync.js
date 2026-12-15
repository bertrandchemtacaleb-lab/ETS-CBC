const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const syncJs = fs.readFileSync(path.join(ROOT, "app", "js", "sync.js"), "utf8");
const setupSql = fs.readFileSync(path.join(ROOT, "database", "supabase_setup.sql"), "utf8");

function makeEnv(deviceTag) {
    const store = { ETS_CBC_DEVICE_TAG_V1: deviceTag };
    const sandbox = {
        console,
        Math,
        Date,
        JSON,
        Number,
        String,
        Array,
        Object,
        Set,
        Map,
        btoa: (s) => Buffer.from(s, "utf8").toString("base64"),
        atob: (s) => Buffer.from(s, "base64").toString("utf8"),
        encodeURIComponent,
        decodeURIComponent,
        setTimeout,
        clearTimeout,
        setInterval,
        clearInterval,
        navigator: { onLine: true },
        window: {
            CBC_SUPABASE_CONFIG: { url: "", anonKey: "", autoSyncMs: 8000 },
            location: { origin: "https://ets-cbc.vercel.app", pathname: "/", search: "", hash: "" },
            history: { replaceState: () => {} },
            addEventListener: () => {}
        },
        document: { hidden: false, addEventListener: () => {} },
        localStorage: {
            getItem: (k) => (k in store ? store[k] : null),
            setItem: (k, v) => { store[k] = String(v); },
            removeItem: (k) => { delete store[k]; }
        },
        fetch: null
    };
    vm.createContext(sandbox);
    vm.runInContext(syncJs, sandbox);
    const CBCSync = vm.runInContext("CBCSync", sandbox);
    return { sandbox, CBCSync, store };
}

let passed = 0;
function test(name, fn) {
    const res = fn();
    if (res && typeof res.then === "function") return res.then(() => { passed++; console.log(`PASS SYNC [${passed}]: ${name}`); });
    passed++;
    console.log(`PASS SYNC [${passed}]: ${name}`);
    return Promise.resolve();
}

(async () => {
    await test("1. Diff granulaire capture uniquement les ajouts/modifications/suppressions hors-ligne", () => {
        const { CBCSync } = makeEnv("DEVA");
        CBCSync.init();
        const initial = { operations: [], attendanceRecords: [], salaryPayments: [], teamMessages: [], blockedSalaries: [], categories: [], employees: [], users: [], payrollClosures: { 2026: {}, 2027: {} } };
        CBCSync.captureShadow(initial);

        const next = JSON.parse(JSON.stringify(initial));
        next.operations.push({ id: "OP-2027-0001-DEVA", date: "2027-03-01", nature: "Recette", income: 50000, expense: 0, status: "Validé" });
        next.attendanceRecords.push({ id: "ATT-1", employeeId: "SAL-001", date: "2027-03-01", status: "Présent" });
        CBCSync.enqueueDiffFromState(next);

        const q = CBCSync.getPendingQueue();
        assert.strictEqual(q.length, 2);
        assert.deepStrictEqual(q.map(m => `${m.op}:${m.entity}:${m.id}`), [
            "upsert:operations:OP-2027-0001-DEVA",
            "upsert:attendanceRecords:ATT-1"
        ]);
    });

    await test("2. IDs multi-appareils distincts & fusion concurrente sans écrasement (Device A offline + Device B server)", () => {
        const devA = makeEnv("DEVA");
        const devB = makeEnv("DEVB");
        devA.CBCSync.saveCloudConfig("https://proj.supabase.co", "anon-key-test");
        devB.CBCSync.saveCloudConfig("https://proj.supabase.co", "anon-key-test");

        const idA = devA.CBCSync.formatUniqueId("OP-2027-0001");
        const idB = devB.CBCSync.formatUniqueId("OP-2027-0001");
        assert.notStrictEqual(idA, idB);

        devA.CBCSync.init();
        const base = { operations: [], payrollClosures: { 2026: {}, 2027: {} } };
        devA.CBCSync.captureShadow(base);

        const localA = { operations: [{ id: idA, date: "2027-03-10", income: 10000 }], payrollClosures: { 2026: {}, 2027: {} } };
        devA.CBCSync.enqueueDiffFromState(localA);

        const serverSnapshot = { operations: [{ id: idB, date: "2027-03-10", income: 25000 }], payrollClosures: { 2026: {}, 2027: {} } };
        const merged = devA.CBCSync.mergeRemoteSnapshot(serverSnapshot, localA, devA.CBCSync.getPendingQueue());
        assert.strictEqual(merged.operations.length, 2);
        assert.ok(merged.operations.some(o => o.id === idA && o.income === 10000));
        assert.ok(merged.operations.some(o => o.id === idB && o.income === 25000));
    });

    await test("3. Flush automatique vers PostgreSQL RPC + rejet RBAC annulé proprement", async () => {
        const { sandbox, CBCSync } = makeEnv("DEVA");
        let appliedCalls = 0;
        let syncErrors = [];
        sandbox.fetch = async (url, opts) => {
            if (url.endsWith("cbc_apply_mutations")) {
                appliedCalls++;
                const body = JSON.parse(opts.body);
                if (body.p_mutations.some(m => m.entity === "salaryPayments")) {
                    return { ok: false, status: 400, text: async () => JSON.stringify({ message: "RBAC_DENIED: Un salarié ne peut jamais payer." }) };
                }
                return { ok: true, status: 200, text: async () => JSON.stringify({ ok: true, applied: body.p_mutations.length, serverVersion: 42 }) };
            }
            if (url.endsWith("cbc_check_sync_version")) {
                return { ok: true, status: 200, text: async () => JSON.stringify({ ok: true, serverVersion: 42 }) };
            }
            if (url.endsWith("cbc_fetch_snapshot")) {
                return { ok: true, status: 200, text: async () => JSON.stringify({ ok: true, serverVersion: 42, data: { operations: [], salaryPayments: [], users: [] } }) };
            }
            return { ok: true, status: 200, text: async () => "{}" };
        };

        CBCSync.init({ onSyncError: (msg) => syncErrors.push(msg) });
        CBCSync.saveCloudConfig("https://proj.supabase.co", "anon-key");
        CBCSync.setCredentials("constant", "1111");
        CBCSync.captureShadow({ operations: [], salaryPayments: [] });

        // Enqueue allowed op
        CBCSync.enqueueDiffFromState({ operations: [{ id: "OP-OK", income: 1000 }], salaryPayments: [] });
        const res1 = await CBCSync.syncNow(false);
        assert.strictEqual(appliedCalls, 1);
        assert.strictEqual(CBCSync.getPendingQueue().length, 0);
        assert.strictEqual(CBCSync.getStatus().serverVersion, 42);

        // Enqueue unauthorized salary payment
        CBCSync.captureShadow({ operations: [{ id: "OP-OK", income: 1000 }], salaryPayments: [] });
        CBCSync.enqueueDiffFromState({ operations: [{ id: "OP-OK", income: 1000 }], salaryPayments: [{ id: "PAY-BAD", amountPaid: 50000 }] });
        await CBCSync.syncNow(false);
        assert.strictEqual(CBCSync.getPendingQueue().length, 0); // purged rejected mutation!
        assert.ok(syncErrors.some(e => e.includes("RBAC_DENIED")));
    });

    await test("4. Lien de partage 1-clic #sync=... auto-configure un nouvel appareil", () => {
        const devAdmin = makeEnv("ADM1");
        devAdmin.CBCSync.saveCloudConfig("https://cbc.supabase.co", "key-xyz");
        const shareUrl = devAdmin.CBCSync.buildShareSyncUrl();
        assert.ok(shareUrl.includes("#sync="));

        const hashPart = shareUrl.slice(shareUrl.indexOf("#sync="));
        const devStaff = makeEnv("STF1");
        devStaff.sandbox.window.location.hash = hashPart;
        devStaff.CBCSync.init();
        assert.strictEqual(devStaff.CBCSync.isConfigured(), true);
        assert.strictEqual(devStaff.CBCSync.getCloudConfig().url, "https://cbc.supabase.co");
        assert.strictEqual(devStaff.CBCSync.getCloudConfig().anonKey, "key-xyz");
    });

    await test("5. Script SQL database/supabase_setup.sql complet (tables, unicité, triggers, Realtime, RBAC)", () => {
        const reqs = [
            "cbc_operations",
            "cbc_attendance_records",
            "UNIQUE (employee_id, att_date)",
            "cbc_salary_payments",
            "fn_cbc_guard_salary_payments",
            "cbc_blocked_salaries",
            "cbc_team_messages",
            "cbc_sync_events",
            "supabase_realtime ADD TABLE cbc_sync_events",
            "cbc_authenticate",
            "cbc_check_sync_version",
            "cbc_submit_registration",
            "cbc_fetch_snapshot",
            "cbc_apply_mutations",
            "RBAC_DENIED",
            "SALARY_BLOCKED"
        ];
        reqs.forEach(tok => assert.ok(setupSql.includes(tok), `Token SQL manquant: ${tok}`));
    });

    console.log(`\nALL ${passed}/5 CLOUD SYNC TESTS PASSED.`);
})();
