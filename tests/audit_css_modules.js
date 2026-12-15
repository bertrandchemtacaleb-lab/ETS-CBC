const fs = require('fs');
const path = require('path');

const appDir = path.join(__dirname, '..', 'app');
const css = fs.readFileSync(path.join(appDir, 'css', 'styles.css'), 'utf8');
const appJs = fs.readFileSync(path.join(appDir, 'js', 'app.js'), 'utf8');
const html = fs.readFileSync(path.join(appDir, 'index.html'), 'utf8');

// 1. Check CSS brace balance
let depth = 0, line = 1, unclosedAt = [];
for (let i = 0; i < css.length; i++) {
    if (css[i] === '\n') line++;
    if (css[i] === '{') {
        depth++;
        if (depth === 1) unclosedAt.push(line);
    } else if (css[i] === '}') {
        depth--;
        if (depth < 0) {
            console.log(`EXTRA } at line ${line}`);
            depth = 0;
        }
    }
}
console.log(`CSS total lines: ${line}, final brace depth: ${depth}`);

// 2. Collect all defined CSS classes
const definedClasses = new Set();
const cssClassRegex = /\.([a-zA-Z_-][a-zA-Z0-9_-]*)/g;
let m;
while ((m = cssClassRegex.exec(css)) !== null) {
    definedClasses.add(m[1]);
}

// 3. Collect all used classes in app.js and index.html
const usedClasses = new Set();
const classAttrRegex = /class="([^"]+)"/g;
for (const src of [html, appJs]) {
    while ((m = classAttrRegex.exec(src)) !== null) {
        const val = m[1].replace(/\$\{[^}]+\}/g, ' ');
        for (const cls of val.split(/\s+/)) {
            if (cls && !cls.includes('${')) usedClasses.add(cls);
        }
    }
}

const missingClasses = [...usedClasses].filter(c => !definedClasses.has(c)).sort();
console.log(`Used classes: ${usedClasses.size}, Defined classes: ${definedClasses.size}, Missing classes (${missingClasses.length}):`);
console.log(missingClasses.join(', '));
