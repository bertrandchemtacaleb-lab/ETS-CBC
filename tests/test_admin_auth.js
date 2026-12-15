const vm = require('vm');
const fs = require('fs');

const ctx = vm.createContext({
    console,
    window: {},
    document: {
        getElementById: () => ({ value: "", style: {}, classList: { toggle: () => {}, remove: () => {}, add: () => {} } }),
        querySelectorAll: () => [],
        documentElement: { setAttribute: () => {}, style: {} },
        addEventListener: () => {}
    },
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    setTimeout: (fn) => fn(),
    clearTimeout: () => {}
});
ctx.window = ctx;

vm.runInContext(fs.readFileSync("app/js/data.js", "utf8"), ctx);
vm.runInContext(fs.readFileSync("app/js/engine.js", "utf8"), ctx);
vm.runInContext(fs.readFileSync("app/js/app.js", "utf8"), ctx);

ctx.CBCApp.init();

const tests = [
    { u: "bertrandchemtacaleb@gmail.com", p: "caleb" },
    { u: "admin", p: "caleb" },
    { u: "bertrandchemtacaleb@gmail.com", p: "2026" },
    { u: "admin", p: "2026" }
];

tests.forEach(t => {
    let err = null;
    ctx.document.getElementById = (id) => {
        if (id === "auth-login-user") return { value: t.u };
        if (id === "auth-login-pass") return { value: t.p };
        if (id === "auth-login-error") return { style: {}, set textContent(v) { err = v; } };
        return { value: "", style: {}, classList: { toggle: () => {}, remove: () => {}, add: () => {} } };
    };
    ctx.CBCApp.selectAuthRole("admin");
    ctx.CBCApp.handleAuthLogin({ preventDefault: () => {} });
    if (err) {
        console.error("FAILED:", t.u, t.p, err);
        process.exit(1);
    } else {
        console.log("SUCCESS:", t.u, t.p, "logged in!");
    }
});

console.log("ALL ADMIN CREDENTIAL COMBINATIONS VERIFIED!");
