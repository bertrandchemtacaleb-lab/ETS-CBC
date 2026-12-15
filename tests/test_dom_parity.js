const fs = require('fs');
const vm = require('vm');
const path = require('path');

const appDir = path.join(__dirname, '..', 'app');
const indexHtml = fs.readFileSync(path.join(appDir, 'index.html'), 'utf8');
const dataJs = fs.readFileSync(path.join(appDir, 'js', 'data.js'), 'utf8');
const engineJs = fs.readFileSync(path.join(appDir, 'js', 'engine.js'), 'utf8');
const appJs = fs.readFileSync(path.join(appDir, 'js', 'app.js'), 'utf8');

// Extract all CBCApp.<method> references from index.html and app.js
const refs = new Set();
const regex = /CBCApp\.([a-zA-Z0-9_]+)/g;
let m;
while ((m = regex.exec(indexHtml)) !== null) refs.add(m[1]);
while ((m = regex.exec(appJs)) !== null) refs.add(m[1]);

// Mock minimal browser environment
const storage = {};
function makeEl(id) {
    return {
        id: id || '',
        innerHTML: '',
        textContent: '',
        value: '',
        style: {},
        dataset: {},
        elements: {},
        classList: {
            _set: new Set(),
            add(c) { this._set.add(c); },
            remove(c) { this._set.delete(c); },
            toggle(c, f) { if (f === undefined) { if (this._set.has(c)) { this._set.delete(c); return false; } else { this._set.add(c); return true; } } else { if (f) this._set.add(c); else this._set.delete(c); return f; } },
            contains(c) { return this._set.has(c); }
        },
        addEventListener() {},
        appendChild() {},
        focus() {},
        click() {},
        reset() {},
        querySelector() { return null; },
        querySelectorAll() { return []; }
    };
}
const elementsById = {};
const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    Date,
    Math,
    JSON,
    Number,
    String,
    Array,
    Object,
    Set,
    Map,
    Blob: function() {},
    URL: { createObjectURL: () => '' },
    confirm: () => true,
    prompt: () => '2026',
    alert: () => {},
    requestAnimationFrame: (cb) => cb(),
    localStorage: {
        getItem: (k) => storage[k] || null,
        setItem: (k, v) => { storage[k] = String(v); },
        removeItem: (k) => { delete storage[k]; }
    },
    document: {
        documentElement: { setAttribute() {} },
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

const CBCApp = vm.runInContext('typeof CBCApp !== "undefined" ? CBCApp : null', sandbox);
if (!CBCApp) {
    console.error("FATAL: CBCApp is undefined!");
    process.exit(1);
}

let missing = [];
for (const method of refs) {
    if (typeof CBCApp[method] !== 'function') {
        missing.push(method);
    }
}

console.log(`Checked ${refs.size} CBCApp.* references across index.html and app.js.`);
if (missing.length > 0) {
    console.error("MISSING METHODS ON CBCApp:", missing);
    process.exit(1);
} else {
    console.log("ALL CBCApp.* methods exist and are functions!");
}

// Test init()
CBCApp.init();
console.log("CBCApp.init() executed cleanly.");

// Test every module navigation
const modules = [
    'dashboard', 'registre', 'recettes', 'depenses', 'bilan_mensuel',
    'bilan_annuel', 'budget', 'factures', 'categories', 'personnel',
    'performance', 'parametres', 'admin', 'profil', 'notifications',
    'historique', 'rapports', 'juridique', 'a_propos'
];
for (const mod of modules) {
    CBCApp.navigateTo(mod);
}
console.log(`All ${modules.length} modules rendered cleanly without errors!`);

// Test mobile sidebar, year switch, modals
CBCApp.toggleMobileSidebar();
CBCApp.closeMobileSidebar();
CBCApp.switchYear(2027);
CBCApp.switchYear(2026);
CBCApp.openOperationModal('Recette');
CBCApp.closeModal('modal-operation');
CBCApp.openInvoiceModal();
CBCApp.closeModal('modal-facture');
CBCApp.openEmployeeModal();
CBCApp.closeModal('modal-employee');
console.log("All interactive UI triggers (sidebar, year toggle, modals) executed cleanly!");

// Test Admin and Staff Authentication
const authTests = [
    { u: "bertrandchemtacaleb@gmail.com", p: "caleb", role: "admin" },
    { u: "admin", p: "caleb", role: "admin" },
    { u: "bertrandchemtacaleb@gmail.com", p: "2026", role: "admin" },
    { u: "admin", p: "2026", role: "admin" },
    { u: "constant", p: "2026", role: "staff" },
    { u: "beni", p: "2026", role: "staff" },
    { u: "nancy", p: "2026", role: "staff" }
];

for (const t of authTests) {
    let err = null;
    sandbox.document.getElementById('auth-login-user').value = t.u;
    sandbox.document.getElementById('auth-login-pass').value = t.p;
    sandbox.document.getElementById('auth-login-error').textContent = '';
    
    CBCApp.selectAuthRole(t.role);
    CBCApp.handleAuthLogin({ preventDefault: () => {} });
    
    const errText = sandbox.document.getElementById('auth-login-error').textContent;
    if (errText) {
        console.error(`FAILED AUTH: ${t.u} with '${t.p}' as ${t.role} -> ${errText}`);
        process.exit(1);
    } else {
        console.log(`PASS AUTH: ${t.u} with '${t.p}' as ${t.role} logged in successfully!`);
    }
}
console.log("ALL AUTHENTICATION TESTS PASSED 100%!");
