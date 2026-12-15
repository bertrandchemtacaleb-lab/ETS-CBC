const fs = require('fs');
const vm = require('vm');
const path = require('path');

const appDir = path.join(__dirname, '..', 'app');
const indexHtml = fs.readFileSync(path.join(appDir, 'index.html'), 'utf8');
const dataJs = fs.readFileSync(path.join(appDir, 'js', 'data.js'), 'utf8');
const engineJs = fs.readFileSync(path.join(appDir, 'js', 'engine.js'), 'utf8');
const appJs = fs.readFileSync(path.join(appDir, 'js', 'app.js'), 'utf8');

function createSandboxedApp(initialStorage = {}) {
    const storage = { ...initialStorage };
    const elementsById = {};
    function makeEl(id) {
        return {
            id: id || '',
            innerHTML: '',
            textContent: '',
            value: '',
            checked: false,
            disabled: false,
            options: [],
            elements: new Proxy({}, {
                get(target, prop) {
                    if (!target[prop]) target[prop] = makeEl(prop);
                    return target[prop];
                }
            }),
            style: {},
            dataset: {},
            classList: {
                _set: new Set(),
                add(c) { this._set.add(c); },
                remove(c) { this._set.delete(c); },
                toggle(c, f) {
                    if (f === undefined) {
                        if (this._set.has(c)) this._set.delete(c);
                        else this._set.add(c);
                    } else if (f) this._set.add(c);
                    else this._set.delete(c);
                },
                contains(c) { return this._set.has(c); }
            },
            addEventListener: () => {},
            setAttribute: () => {},
            getAttribute: () => null,
            querySelector: () => makeEl(),
            querySelectorAll: () => [],
            appendChild: () => {},
            remove: () => {},
            click: () => {},
            focus: () => {},
            reset: () => {},
            closest: () => makeEl(),
            scrollIntoView: () => {}
        };
    }

    const sandbox = {
        console,
        Date,
        Math,
        Number,
        String,
        Array,
        Object,
        JSON,
        Set,
        parseInt,
        parseFloat,
        isNaN,
        setTimeout: (fn) => { if (typeof fn === 'function') fn(); return 0; },
        clearTimeout: () => {},
        requestAnimationFrame: (cb) => cb(),
        Blob: function (parts) { this.parts = parts; },
        URL: { createObjectURL: () => '' },
        confirm: () => true,
        prompt: () => '2026',
        alert: () => {},
        localStorage: {
            getItem: (k) => (k in storage ? storage[k] : null),
            setItem: (k, v) => { storage[k] = String(v); },
            removeItem: (k) => { delete storage[k]; }
        },
        document: {
            documentElement: { setAttribute() {}, style: {} },
            body: makeEl('body'),
            getElementById: (id) => {
                if (!elementsById[id]) elementsById[id] = makeEl(id);
                return elementsById[id];
            },
            querySelector: () => null,
            querySelectorAll: () => [],
            createElement: () => makeEl(),
            addEventListener: () => {}
        },
        window: {
            scrollTo: () => {},
            addEventListener: () => {},
            print: () => {}
        }
    };
    sandbox.window.document = sandbox.document;
    sandbox.globalThis = sandbox;

    vm.createContext(sandbox);
    vm.runInContext(dataJs + '\n' + engineJs + '\n' + appJs, sandbox);

    const exportsObj = vm.runInContext('({ CBC_DATA, CBCEngine, CBCApp })', sandbox);
    sandbox.CBC_DATA = exportsObj.CBC_DATA;
    sandbox.CBCEngine = exportsObj.CBCEngine;
    sandbox.CBCApp = exportsObj.CBCApp;

    // Prepare realistic form elements used by submitOperation
    const opForm = sandbox.document.getElementById('form-operation');
    ['op-date', 'op-employee', 'op-designation', 'op-amount', 'op-category', 'op-partner', 'op-payment', 'op-proof', 'op-notes', 'op-status'].forEach(k => {
        opForm.elements[k] = sandbox.document.getElementById(k);
    });

    sandbox.CBCApp.init();
    return { sandbox, storage };
}

function assert(cond, msg) {
    if (!cond) {
        console.error('ASSERTION FAILED:', msg);
        process.exit(1);
    }
}

console.log('=== SUITE DE TESTS OBLIGATOIRES ETS CBC (2026 & 2027) ===');

// -----------------------------------------------------------------------------
// PRE-CHECK: Migration / Assainissement d'une ancienne base contaminée
// -----------------------------------------------------------------------------
const dirtyOldDb = {
    operations: [{ id: 'OP-OLD-1', date: '2026-09-10', category: 'Saisies', nature: 'Recette', income: 99999, expense: 0, status: 'Validé', isAccounted: true }],
    documents: [{ id: 'FAC-OLD', issueDate: '2026-09-10', totalHt: 99999 }],
    debts: [{ id: 'DET-OLD', initialAmount: 200 }],
    historical2026: { Saisies: [10000, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
    categories: [{ id: 'C1', name: 'Saisies', type: 'Recette', inCA: true, active: true }],
    users: [{ id: 'USR-01', username: 'admin', fullName: 'Bertrand Chemta Caleb', role: 'Super Administrateur', pin: '2026', active: true }],
    employees: [{ id: 'SAL-001', fullName: 'Constant', role: 'Opérateur', status: 'Actif' }],
    settings: { theme: 'light' },
    company: { officialName: 'ETS CBC' }
};
const { sandbox: sbMigrated, storage: stMigrated } = createSandboxedApp({
    ETS_CBC_STORAGE_V2: JSON.stringify(dirtyOldDb)
});
const migratedDb = JSON.parse(stMigrated.ETS_CBC_STORAGE_V2);
assert(migratedDb.operations.length === 0, 'Migration must purge old operations');
assert(migratedDb.documents.length === 0, 'Migration must purge old documents');
assert(migratedDb.debts.length === 0, 'Migration must purge old debts');
assert(migratedDb.historical2026.Saisies.every(v => v === 0), 'Migration must zero historical2026');
assert(migratedDb.categories.length === 1 && migratedDb.users.length === 1 && migratedDb.employees.length === 1, 'Migration must preserve categories, users, and employees');
console.log('[PRE-CHECK] Assainissement automatique d\'une base existante : OK (0 FCFA, structures conservées)');

// -----------------------------------------------------------------------------
// Fresh Clean Instance for Tests A..E
// -----------------------------------------------------------------------------
const { sandbox, storage } = createSandboxedApp();
const { CBC_DATA, CBCEngine, CBCApp } = sandbox;

// Verify clean initial state & absence of hardcoded demo numbers in UI
for (const yr of [2026, 2027]) {
    CBCApp.switchYear(yr);
    const m = CBCEngine.calculateMonthlyBalance(yr, CBC_DATA.operations, yr === 2026 ? CBC_DATA.historical2026 : null, CBC_DATA.categories, []);
    assert(m.months.length === 12, `Year ${yr} must have 12 months`);
    assert(m.totals.revenues === 0 && m.totals.totalExpenses === 0 && m.totals.netBalance === 0, `Year ${yr} must start at 0 FCFA`);

    for (const mod of ['dashboard', 'registre', 'recettes', 'depenses', 'bilan_mensuel', 'bilan_annuel', 'budget', 'factures', 'personnel']) {
        CBCApp.navigateTo(mod);
        const html = sandbox.document.getElementById('main-content-body').innerHTML;
        assert(!html.includes('415 700') && !html.includes('164 750') && !html.includes('250 950'), `Module ${mod} (${yr}) contains stale 2026 Excel demo figures!`);
        assert(!html.includes('172 300') && !html.includes('89 250') && !html.includes('34 190') && !html.includes('270 950'), `Module ${mod} (${yr}) contains hardcoded demo figures!`);
        assert(!html.includes('FAC-2026-0001') && !html.includes('Partenaire Bélabo'), `Module ${mod} (${yr}) contains dummy invoice fallback!`);
        assert(!html.includes('undefined'), `Module ${mod} (${yr}) rendered 'undefined' text!`);
    }
}
console.log('[INITIAL] Exercices 2026 & 2027 100% vierges (0 FCFA) et zéro chiffre fictif dans tous les modules : OK');

// -----------------------------------------------------------------------------
// Helper to submit an isolated test operation
// -----------------------------------------------------------------------------
function submitTestOp({ date, nature, category, designation, amount, employee = 'Constant' }) {
    sandbox.document.getElementById('op-edit-id').value = '';
    sandbox.document.getElementById('op-nature-input').value = nature;
    sandbox.document.getElementById('op-date').value = date;
    sandbox.document.getElementById('op-employee').value = employee;
    sandbox.document.getElementById('op-designation').value = designation;
    sandbox.document.getElementById('op-amount').value = String(amount);
    sandbox.document.getElementById('op-category-select').value = category;
    sandbox.document.getElementById('op-partner').value = 'Client Test Isolé';
    sandbox.document.getElementById('op-payment').value = 'Espèces';
    sandbox.document.getElementById('op-proof').value = 'TEST-REF';
    sandbox.document.getElementById('op-notes').value = '';
    sandbox.document.getElementById('op-status').value = 'Validé';
    CBCApp.submitOperation({ preventDefault: () => {} });
}

// -----------------------------------------------------------------------------
// TEST A: Operation en 2026 ne doit pas affecter 2027
// -----------------------------------------------------------------------------
CBCApp.switchYear(2026);
submitTestOp({
    date: '2026-05-15',
    nature: 'Recette',
    category: 'Saisies',
    designation: 'Test A Recette Mai 2026',
    amount: 45000
});

let stored = JSON.parse(storage.ETS_CBC_STORAGE_V2);
let bal2026 = CBCEngine.calculateMonthlyBalance(2026, stored.operations, stored.historical2026, stored.categories, []);
let bal2027 = CBCEngine.calculateMonthlyBalance(2027, stored.operations, null, stored.categories, []);

assert(bal2026.totals.revenues === 45000 && bal2026.months[4].revenues === 45000, 'TEST A: 2026 Mai should be 45 000 FCFA');
assert(bal2027.totals.revenues === 0 && bal2027.totals.totalExpenses === 0 && bal2027.totals.netBalance === 0, 'TEST A: 2027 must remain 0 FCFA');

CBCApp.switchYear(2027);
CBCApp.navigateTo('registre');
const reg2027HtmlAfterA = sandbox.document.getElementById('main-content-body').innerHTML;
assert(!reg2027HtmlAfterA.includes('Test A Recette Mai 2026'), 'TEST A: 2026 op leaked into 2027 Registre UI!');
console.log('[TEST A] Opération test 2026 (45 000 FCFA en Mai) isolée : 2027 reste strictement à 0 FCFA : PASS');

// -----------------------------------------------------------------------------
// TEST B: Opération en 2027 ne doit pas affecter 2026
// -----------------------------------------------------------------------------
CBCApp.switchYear(2027);
submitTestOp({
    date: '2027-08-20',
    nature: 'Dépense',
    category: 'Achats formats',
    designation: 'Test B Depense Aout 2027',
    amount: 18000,
    employee: 'Nancy'
});

stored = JSON.parse(storage.ETS_CBC_STORAGE_V2);
bal2026 = CBCEngine.calculateMonthlyBalance(2026, stored.operations, stored.historical2026, stored.categories, []);
bal2027 = CBCEngine.calculateMonthlyBalance(2027, stored.operations, null, stored.categories, []);

assert(bal2027.totals.totalExpenses === 18000 && bal2027.months[7].totalExpenses === 18000 && bal2027.totals.netBalance === -18000, 'TEST B: 2027 Aout expense should be 18 000 FCFA');
assert(bal2026.totals.revenues === 45000 && bal2026.totals.totalExpenses === 0 && bal2026.totals.netBalance === 45000, 'TEST B: 2026 must remain untouched (45 000 rec, 0 dep)');

CBCApp.switchYear(2026);
CBCApp.navigateTo('registre');
const reg2026HtmlAfterB = sandbox.document.getElementById('main-content-body').innerHTML;
assert(!reg2026HtmlAfterB.includes('Test B Depense Aout 2027'), 'TEST B: 2027 op leaked into 2026 Registre UI!');
console.log('[TEST B] Opération test 2027 (18 000 FCFA en Août) isolée : 2026 n\'est pas affecté : PASS');

// -----------------------------------------------------------------------------
// TEST C: Vérifier les bilans mensuels et annuels des deux exercices
// -----------------------------------------------------------------------------
CBCApp.switchYear(2026);
CBCApp.navigateTo('bilan_mensuel');
let html = sandbox.document.getElementById('main-content-body').innerHTML;
assert(html.includes('45\u00a0000') || html.includes('45 000'), 'TEST C: Bilan Mensuel 2026 must reflect 45 000');
CBCApp.navigateTo('bilan_annuel');
html = sandbox.document.getElementById('main-content-body').innerHTML;
assert(html.includes('Trimestre 2 (T2)') && (html.includes('45\u00a0000') || html.includes('45 000')), 'TEST C: Bilan Annuel 2026 T2 must show 45 000');

CBCApp.switchYear(2027);
CBCApp.navigateTo('bilan_mensuel');
html = sandbox.document.getElementById('main-content-body').innerHTML;
assert(html.includes('18\u00a0000') || html.includes('18 000'), 'TEST C: Bilan Mensuel 2027 must reflect 18 000');
assert(!html.includes('45\u00a0000') && !html.includes('45 000'), 'TEST C: Bilan Mensuel 2027 must not show 2026 value');
CBCApp.navigateTo('bilan_annuel');
html = sandbox.document.getElementById('main-content-body').innerHTML;
assert(html.includes('Trimestre 3 (T3)') && (html.includes('18\u00a0000') || html.includes('18 000')), 'TEST C: Bilan Annuel 2027 T3 must show 18 000');
console.log('[TEST C] Bilans mensuels (12 mois) & annuels (T1-T4) synchronisés et étanches : PASS');

// -----------------------------------------------------------------------------
// TEST D: Vérifier les filtres (exercice, mois, date)
// -----------------------------------------------------------------------------
CBCApp.switchYear(2026);
CBCApp.navigateTo('registre');
CBCApp.setRegistreFilter('month', '5'); // Mai
html = sandbox.document.getElementById('main-content-body').innerHTML;
assert(html.includes('Test A Recette Mai 2026'), 'TEST D: Month 5 filter in 2026 must display Mai operation');

CBCApp.setRegistreFilter('month', '6'); // Juin
html = sandbox.document.getElementById('main-content-body').innerHTML;
assert(!html.includes('Test A Recette Mai 2026'), 'TEST D: Month 6 filter in 2026 must exclude Mai operation');

CBCApp.setRegistreFilter('month', 'all');
CBCApp.setRegistreFilter('date', '2026-05-15');
html = sandbox.document.getElementById('main-content-body').innerHTML;
assert(html.includes('Test A Recette Mai 2026'), 'TEST D: Exact date filter 2026-05-15 must match');

CBCApp.resetRegistreFilters();
CBCApp.switchYear(2027);
CBCApp.setRegistreFilter('month', '8'); // Août
html = sandbox.document.getElementById('main-content-body').innerHTML;
assert(html.includes('Test B Depense Aout 2027'), 'TEST D: Month 8 filter in 2027 must display Aout operation');
console.log('[TEST D] Filtres par exercice, mois (12 mois) et date précise vérifiés : PASS');

// -----------------------------------------------------------------------------
// TEST E: Suppression des données de test -> les deux exercices redeviennent vierges
// -----------------------------------------------------------------------------
CBCApp.triggerFinancialReset();
stored = JSON.parse(storage.ETS_CBC_STORAGE_V2);
assert(stored.operations.length === 0, 'TEST E: Operations must be empty after reset');
assert(stored.documents.length === 0, 'TEST E: Documents must be empty after reset');
assert(stored.debts.length === 0, 'TEST E: Debts must be empty after reset');
assert(stored.categories.length === 28, 'TEST E: All 28 categories must remain preserved');
assert(stored.users.length === 4, 'TEST E: All 4 users must remain preserved');
assert(stored.employees.length === 4, 'TEST E: All 4 employees must remain preserved');

for (const yr of [2026, 2027]) {
    const b = CBCEngine.calculateMonthlyBalance(yr, stored.operations, yr === 2026 ? stored.historical2026 : null, stored.categories, []);
    assert(b.totals.revenues === 0 && b.totals.totalExpenses === 0 && b.totals.netBalance === 0 && b.totals.turnover === 0, `TEST E: Year ${yr} must be 0 FCFA after reset`);
}
console.log('[TEST E] Réinitialisation post-test : 2026 et 2027 revenus à 0 FCFA, structures intactes : PASS');
console.log('=== TOUS LES TESTS OBLIGATOIRES (A, B, C, D, E) ONT RÉUSSI À 100% ===');
