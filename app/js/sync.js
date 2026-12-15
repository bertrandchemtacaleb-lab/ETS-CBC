/**
 * MOTEUR DE SYNCHRONISATION ATOMIQUE SUPABASE + FILE D'ATTENTE HORS-LIGNE (ETS CBC)
 * - Enregistrement atomique ligne par ligne (aucun écrasement concurrent)
 * - File d'attente persistante hors-ligne (ETS_CBC_SYNC_QUEUE_V1)
 * - Fusion sûre des mises à jour distantes sans perte locale
 * - Realtime WebSocket Supabase + vérification incrémentale toutes les 8s
 */
const CBCSync = (function () {
    const CLOUD_CFG_KEY = "ETS_CBC_CLOUD_CFG_V1";
    const QUEUE_KEY = "ETS_CBC_SYNC_QUEUE_V1";
    const CRED_KEY = "ETS_CBC_SYNC_CRED_V1";
    const DEVICE_KEY = "ETS_CBC_DEVICE_TAG_V1";
    const VER_KEY = "ETS_CBC_SERVER_VER_V1";

    const ARRAY_ENTITIES = [
        { field: "operations", idKey: "id" },
        { field: "documents", idKey: "id" },
        { field: "documentLines", idKey: "id" },
        { field: "debts", idKey: "id" },
        { field: "repayments", idKey: "id" },
        { field: "employees", idKey: "id" },
        { field: "categories", idKey: "id" },
        { field: "payrollEmployeeRecords", idKey: "id" },
        { field: "attendanceRecords", idKey: "id" },
        { field: "employeeEvaluations", idKey: "id" },
        { field: "salaryPayments", idKey: "id" },
        { field: "blockedSalaries", idKey: "id" },
        { field: "teamMessages", idKey: "id" },
        { field: "registrationRequests", idKey: "id" },
        { field: "employeeNotifications", idKey: "id" },
        { field: "auditLogs", idKey: "id" },
        { field: "users", idKey: "username" }
    ];

    const CONFIG_KEYS = ["company", "fiscalYears", "historical2026", "payrollConfig", "settings"];

    let shadowData = null;
    let queue = [];
    let isSyncing = false;
    let lastError = null;
    let lastSyncAt = null;
    let pollTimer = null;
    let ws = null;
    let wsHeartbeat = null;
    let listeners = {
        onStatus: null,
        onRemoteApplied: null,
        onSyncError: null
    };

    function safeLSGet(k) {
        try { return typeof localStorage !== "undefined" ? localStorage.getItem(k) : null; } catch { return null; }
    }
    function safeLSSet(k, v) {
        try { if (typeof localStorage !== "undefined") localStorage.setItem(k, v); } catch {}
    }
    function safeLSRemove(k) {
        try { if (typeof localStorage !== "undefined") localStorage.removeItem(k); } catch {}
    }

    function deepClone(obj) {
        if (obj === undefined || obj === null) return obj;
        return JSON.parse(JSON.stringify(obj));
    }

    function absorbUrlSyncLink() {
        try {
            if (typeof window === "undefined" || !window.location) return;
            const hash = window.location.hash || "";
            if (hash.startsWith("#sync=")) {
                const b64 = decodeURIComponent(hash.slice(6));
                const json = JSON.parse(atob(b64));
                if (json && json.url && json.anonKey) {
                    saveCloudConfig(json.url, json.anonKey);
                    if (window.history && typeof window.history.replaceState === "function") {
                        window.history.replaceState(null, "", window.location.pathname + window.location.search);
                    }
                }
            }
        } catch {}
    }

    function getDeviceTag() {
        let tag = safeLSGet(DEVICE_KEY);
        if (!tag) {
            tag = Math.random().toString(36).substring(2, 6).toUpperCase();
            safeLSSet(DEVICE_KEY, tag);
        }
        return tag;
    }

    function formatUniqueId(baseId) {
        if (!isConfigured()) return baseId;
        const tag = getDeviceTag();
        if (String(baseId).endsWith("-" + tag)) return baseId;
        return `${baseId}-${tag}`;
    }

    function normalizeSupabaseUrl(rawUrl) {
        return String(rawUrl || "")
            .trim()
            .replace(/\/rest\/v1\/?$/i, "")
            .replace(/\/+$/, "");
    }

    function getCloudConfig() {
        absorbUrlSyncLink();
        const fileCfg = (typeof window !== "undefined" && window.CBC_SUPABASE_CONFIG) ? window.CBC_SUPABASE_CONFIG : {};
        const fileUrl = normalizeSupabaseUrl(fileCfg.url);
        const fileKey = (fileCfg.anonKey || "").trim();
        if (fileUrl && fileKey) {
            return { url: fileUrl, anonKey: fileKey, autoSyncMs: Number(fileCfg.autoSyncMs) || 8000, source: "file" };
        }
        try {
            const raw = safeLSGet(CLOUD_CFG_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && parsed.url && parsed.anonKey) {
                    return {
                        url: normalizeSupabaseUrl(parsed.url),
                        anonKey: String(parsed.anonKey).trim(),
                        autoSyncMs: Number(fileCfg.autoSyncMs) || 8000,
                        source: "local"
                    };
                }
            }
        } catch {}
        return { url: "", anonKey: "", autoSyncMs: 8000, source: "none" };
    }

    function saveCloudConfig(url, anonKey) {
        const cleanUrl = normalizeSupabaseUrl(url);
        const cleanKey = String(anonKey || "").trim();
        if (!cleanUrl || !cleanKey) {
            safeLSRemove(CLOUD_CFG_KEY);
        } else {
            safeLSSet(CLOUD_CFG_KEY, JSON.stringify({ url: cleanUrl, anonKey: cleanKey }));
        }
        emitStatus();
    }

    function buildShareSyncUrl() {
        const cfg = getCloudConfig();
        if (!cfg.url || !cfg.anonKey || typeof window === "undefined") return "";
        const token = btoa(JSON.stringify({ url: cfg.url, anonKey: cfg.anonKey }));
        return `${window.location.origin}${window.location.pathname}#sync=${encodeURIComponent(token)}`;
    }

    function isConfigured() {
        const cfg = getCloudConfig();
        return !!(cfg.url && cfg.anonKey);
    }

    function isOnline() {
        if (typeof navigator !== "undefined" && typeof navigator.onLine === "boolean") {
            return navigator.onLine;
        }
        return true;
    }

    function setCredentials(identifier, secret) {
        if (!identifier || !secret) {
            safeLSRemove(CRED_KEY);
            return;
        }
        safeLSSet(CRED_KEY, JSON.stringify({ identifier, secret }));
    }

    function getCredentials() {
        try {
            const raw = safeLSGet(CRED_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch { return null; }
    }

    function clearCredentials() {
        safeLSRemove(CRED_KEY);
        stopAutoSync();
    }

    function loadQueue() {
        try {
            const raw = safeLSGet(QUEUE_KEY);
            queue = raw ? JSON.parse(raw) : [];
            if (!Array.isArray(queue)) queue = [];
        } catch { queue = []; }
        return queue;
    }

    function saveQueue() {
        safeLSSet(QUEUE_KEY, JSON.stringify(queue));
        emitStatus();
    }

    function getServerVersion() {
        return Number(safeLSGet(VER_KEY) || 0);
    }

    function setServerVersion(v) {
        if (v !== undefined && v !== null) safeLSSet(VER_KEY, String(Number(v) || 0));
    }

    function emitStatus() {
        if (typeof listeners.onStatus === "function") {
            listeners.onStatus(getStatus());
        }
    }

    function getStatus() {
        const cfg = getCloudConfig();
        return {
            configured: !!(cfg.url && cfg.anonKey),
            source: cfg.source,
            online: isOnline(),
            syncing: isSyncing,
            pendingCount: queue.length,
            serverVersion: getServerVersion(),
            lastSyncAt,
            lastError
        };
    }

    async function callRpc(fnName, args = {}) {
        const cfg = getCloudConfig();
        if (!cfg.url || !cfg.anonKey) {
            throw new Error("CLOUD_NOT_CONFIGURED");
        }
        if (typeof fetch !== "function") {
            throw new Error("FETCH_UNAVAILABLE");
        }
        const controller = (typeof AbortController === "function") ? new AbortController() : null;
        const timer = controller ? setTimeout(() => controller.abort(), 5000) : null;
        let res;
        try {
            res = await fetch(`${cfg.url}/rest/v1/rpc/${fnName}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "apikey": cfg.anonKey,
                    "Authorization": `Bearer ${cfg.anonKey}`
                },
                body: JSON.stringify(args),
                signal: controller ? controller.signal : undefined
            });
        } finally {
            if (timer) clearTimeout(timer);
        }
        const text = await res.text();
        let data = null;
        try { data = text ? JSON.parse(text) : null; } catch { data = text; }
        if (!res.ok) {
            const msg = (data && (data.message || data.error || data.hint)) || `HTTP ${res.status}`;
            throw new Error(msg);
        }
        return data;
    }

    async function testConnection(url, anonKey) {
        const cleanUrl = normalizeSupabaseUrl(url);
        const cleanKey = String(anonKey || "").trim();
        const res = await fetch(`${cleanUrl}/rest/v1/rpc/cbc_check_sync_version`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "apikey": cleanKey,
                "Authorization": `Bearer ${cleanKey}`
            },
            body: "{}"
        });
        const json = await res.json();
        if (!res.ok || !json || !json.ok) {
            throw new Error((json && json.message) || `Erreur HTTP ${res.status}`);
        }
        return json;
    }

    async function authenticate(identifier, secret) {
        return callRpc("cbc_authenticate", { p_identifier: identifier, p_secret: secret });
    }

    async function submitRegistration(req) {
        return callRpc("cbc_submit_registration", { p_req: req });
    }

    function normalizeRecordId(item, idKey, fallbackIdx) {
        if (!item || typeof item !== "object") return String(fallbackIdx);
        if (item[idKey]) return String(item[idKey]);
        if (item.employeeId && item.year && item.month) return `${item.employeeId}-${item.year}-${item.month}`;
        return String(fallbackIdx);
    }

    function indexClosures(closuresObj) {
        const map = {};
        if (!closuresObj || typeof closuresObj !== "object") return map;
        Object.keys(closuresObj).forEach(yr => {
            const months = closuresObj[yr] || {};
            Object.keys(months).forEach(m => {
                if (months[m]) map[`${yr}-${m}`] = months[m];
            });
        });
        return map;
    }

    function captureShadow(data) {
        shadowData = deepClone(data);
    }

    function pushMutation(mut) {
        // Coalescer toute mutation précédente sur le même (entity, id)
        if (mut.op === "reset_finances") {
            queue = [mut];
            saveQueue();
            return;
        }
        queue = queue.filter(q => !(q.op !== "reset_finances" && q.entity === mut.entity && q.id === mut.id));
        queue.push(mut);
        saveQueue();
    }

    function enqueueDiffFromState(nextData) {
        if (!nextData) return;
        if (!shadowData) {
            captureShadow(nextData);
            return;
        }

        // 1. Collections indexées
        ARRAY_ENTITIES.forEach(({ field, idKey }) => {
            const prevArr = Array.isArray(shadowData[field]) ? shadowData[field] : [];
            const nextArr = Array.isArray(nextData[field]) ? nextData[field] : [];
            const prevMap = new Map();
            prevArr.forEach((item, idx) => {
                const k = normalizeRecordId(item, idKey, idx);
                prevMap.set(k, JSON.stringify(item));
            });
            const nextKeys = new Set();
            nextArr.forEach((item, idx) => {
                const k = normalizeRecordId(item, idKey, idx);
                nextKeys.add(k);
                const serialized = JSON.stringify(item);
                if (!prevMap.has(k) || prevMap.get(k) !== serialized) {
                    pushMutation({ op: "upsert", entity: field, id: k, payload: deepClone(item) });
                }
            });
            prevMap.forEach((_, k) => {
                if (!nextKeys.has(k)) {
                    pushMutation({ op: "delete", entity: field, id: k });
                }
            });
        });

        // 2. Clôtures de paie (clé `${year}-${month}`)
        const prevCl = indexClosures(shadowData.payrollClosures);
        const nextCl = indexClosures(nextData.payrollClosures);
        Object.keys(nextCl).forEach(k => {
            if (!prevCl[k] || JSON.stringify(prevCl[k]) !== JSON.stringify(nextCl[k])) {
                pushMutation({ op: "upsert", entity: "payrollClosures", id: k, payload: deepClone(nextCl[k]) });
            }
        });
        Object.keys(prevCl).forEach(k => {
            if (!nextCl[k]) {
                pushMutation({ op: "delete", entity: "payrollClosures", id: k });
            }
        });

        // 3. Configs singletons
        CONFIG_KEYS.forEach(cfgKey => {
            const prevS = JSON.stringify(shadowData[cfgKey] || null);
            const nextS = JSON.stringify(nextData[cfgKey] || null);
            if (prevS !== nextS && nextData[cfgKey] !== undefined) {
                pushMutation({ op: "upsert", entity: "appConfig", id: cfgKey, payload: deepClone(nextData[cfgKey]) });
            }
        });

        captureShadow(nextData);
    }

    function enqueueResetFinances(nextData) {
        pushMutation({
            op: "reset_finances",
            entity: "ALL",
            id: "ALL",
            payload: {
                fiscalYears: deepClone(nextData.fiscalYears || []),
                historical2026: deepClone(nextData.historical2026 || {})
            }
        });
        captureShadow(nextData);
    }

    function mergeRemoteSnapshot(remoteData, localData, pendingMuts) {
        const merged = deepClone(remoteData || {});
        const pending = Array.isArray(pendingMuts) ? pendingMuts : [];

        // Préserver les réglages d'ergonomie locaux si absents
        if (!merged.settings && localData?.settings) merged.settings = deepClone(localData.settings);
        merged._sanitized_2026_2027_v1 = true;

        // Réappliquer localement les mutations en attente non encore confirmées par le serveur
        pending.forEach(m => {
            if (m.op === "reset_finances") return;
            if (m.entity === "appConfig") {
                merged[m.id] = deepClone(m.payload);
                return;
            }
            if (m.entity === "payrollClosures") {
                const [yr, mo] = String(m.id).split("-");
                if (!merged.payrollClosures) merged.payrollClosures = { 2026: {}, 2027: {} };
                if (!merged.payrollClosures[yr]) merged.payrollClosures[yr] = {};
                if (m.op === "delete") delete merged.payrollClosures[yr][mo];
                else merged.payrollClosures[yr][mo] = deepClone(m.payload);
                return;
            }
            const def = ARRAY_ENTITIES.find(e => e.field === m.entity);
            if (!def) return;
            if (!Array.isArray(merged[m.entity])) merged[m.entity] = [];
            const arr = merged[m.entity];
            const idx = arr.findIndex((item, i) => normalizeRecordId(item, def.idKey, i) === m.id);
            if (m.op === "delete") {
                if (idx !== -1) arr.splice(idx, 1);
            } else {
                if (idx !== -1) arr[idx] = deepClone(m.payload);
                else arr.unshift(deepClone(m.payload));
            }
        });

        return merged;
    }

    async function flushQueue() {
        const cred = getCredentials();
        if (!isConfigured() || !isOnline() || !cred || queue.length === 0) return { flushed: 0 };

        let flushed = 0;
        while (queue.length > 0) {
            const batch = queue.slice(0, 40);
            try {
                const res = await callRpc("cbc_apply_mutations", {
                    p_identifier: cred.identifier,
                    p_secret: cred.secret,
                    p_mutations: batch
                });
                if (res && res.ok) {
                    queue = queue.slice(batch.length);
                    flushed += batch.length;
                    if (res.serverVersion) setServerVersion(res.serverVersion);
                    lastError = null;
                    saveQueue();
                } else {
                    throw new Error((res && res.error) || "Erreur serveur de synchronisation.");
                }
            } catch (err) {
                const msg = err && err.message ? err.message : String(err);
                if (msg.includes("RBAC_DENIED") || msg.includes("SALARY_BLOCKED") || msg.includes("CHECK_FAILED") || msg.includes("AUTH_")) {
                    // Mutation rejetée par les règles serveur : retirer de la file et signaler
                    queue = queue.slice(batch.length);
                    saveQueue();
                    lastError = msg;
                    if (typeof listeners.onSyncError === "function") {
                        listeners.onSyncError(msg);
                    }
                    // Forcer un pull pour rétablir l'état serveur canonique
                    await pullSnapshot(true);
                    throw err;
                }
                lastError = msg;
                emitStatus();
                throw err;
            }
        }
        return { flushed };
    }

    async function pullSnapshot(force = false) {
        const cred = getCredentials();
        if (!isConfigured() || !isOnline() || !cred) return { updated: false };

        if (!force) {
            const verRes = await callRpc("cbc_check_sync_version");
            const srvVer = verRes && verRes.serverVersion ? Number(verRes.serverVersion) : 0;
            if (srvVer <= getServerVersion()) {
                lastSyncAt = new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
                lastError = null;
                emitStatus();
                return { updated: false };
            }
        }

        const snap = await callRpc("cbc_fetch_snapshot", {
            p_identifier: cred.identifier,
            p_secret: cred.secret
        });
        if (!snap || !snap.ok || !snap.data) {
            throw new Error((snap && snap.error) || "Snapshot invalide");
        }
        setServerVersion(snap.serverVersion);
        lastSyncAt = new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
        lastError = null;
        if (typeof listeners.onRemoteApplied === "function") {
            listeners.onRemoteApplied(snap.data, queue);
        }
        emitStatus();
        return { updated: true, data: snap.data };
    }

    async function syncNow(forcePull = false) {
        if (isSyncing) return { skipped: true };
        const cred = getCredentials();
        if (!isConfigured() || !isOnline() || !cred) {
            emitStatus();
            return { skipped: true };
        }
        isSyncing = true;
        emitStatus();
        try {
            await flushQueue();
            const res = await pullSnapshot(forcePull);
            lastError = null;
            return res;
        } catch (err) {
            lastError = err && err.message ? err.message : String(err);
            return { error: lastError };
        } finally {
            isSyncing = false;
            emitStatus();
        }
    }

    function connectRealtime() {
        const cfg = getCloudConfig();
        if (!cfg.url || !cfg.anonKey || typeof WebSocket !== "function" || !isOnline()) return;
        disconnectRealtime();
        try {
            const wsUrl = cfg.url.replace(/^http/i, "ws") + `/realtime/v1/websocket?apikey=${encodeURIComponent(cfg.anonKey)}&vsn=1.0.0`;
            ws = new WebSocket(wsUrl);
            ws.onopen = () => {
                try {
                    ws.send(JSON.stringify({
                        topic: "realtime:public:cbc_sync_events",
                        event: "phx_join",
                        payload: { config: { postgres_changes: [{ event: "INSERT", schema: "public", table: "cbc_sync_events" }] } },
                        ref: "1"
                    }));
                    wsHeartbeat = setInterval(() => {
                        if (ws && ws.readyState === 1) {
                            ws.send(JSON.stringify({ topic: "phoenix", event: "heartbeat", payload: {}, ref: "hb" }));
                        }
                    }, 25000);
                } catch {}
            };
            ws.onmessage = (ev) => {
                try {
                    const msg = JSON.parse(ev.data);
                    if (msg.event === "postgres_changes") {
                        syncNow(false);
                    }
                } catch {}
            };
            ws.onclose = () => {
                if (wsHeartbeat) { clearInterval(wsHeartbeat); wsHeartbeat = null; }
            };
        } catch {}
    }

    function disconnectRealtime() {
        if (wsHeartbeat) { clearInterval(wsHeartbeat); wsHeartbeat = null; }
        if (ws) { try { ws.close(); } catch {} ws = null; }
    }

    function startAutoSync() {
        stopAutoSync();
        if (!isConfigured() || !getCredentials()) return;
        const cfg = getCloudConfig();
        connectRealtime();
        pollTimer = setInterval(() => {
            if (isOnline() && getCredentials()) syncNow(false);
        }, cfg.autoSyncMs || 8000);
    }

    function stopAutoSync() {
        if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
        disconnectRealtime();
    }

    function init({ onStatus, onRemoteApplied, onSyncError } = {}) {
        listeners.onStatus = onStatus || null;
        listeners.onRemoteApplied = onRemoteApplied || null;
        listeners.onSyncError = onSyncError || null;
        loadQueue();
        getCloudConfig();
        if (typeof window !== "undefined") {
            window.addEventListener("online", () => {
                emitStatus();
                connectRealtime();
                syncNow(true);
            });
            window.addEventListener("offline", () => {
                disconnectRealtime();
                emitStatus();
            });
            if (typeof document !== "undefined") {
                document.addEventListener("visibilitychange", () => {
                    if (!document.hidden && isOnline() && getCredentials()) {
                        syncNow(false);
                    }
                });
            }
        }
        emitStatus();
    }

    return {
        init,
        isConfigured,
        isOnline,
        getCloudConfig,
        saveCloudConfig,
        buildShareSyncUrl,
        testConnection,
        authenticate,
        submitRegistration,
        setCredentials,
        getCredentials,
        clearCredentials,
        getDeviceTag,
        formatUniqueId,
        captureShadow,
        enqueueDiffFromState,
        enqueueResetFinances,
        mergeRemoteSnapshot,
        flushQueue,
        pullSnapshot,
        syncNow,
        startAutoSync,
        stopAutoSync,
        getStatus,
        getPendingQueue: () => deepClone(queue)
    };
})();

if (typeof module !== "undefined" && module.exports) {
    module.exports = CBCSync;
}
