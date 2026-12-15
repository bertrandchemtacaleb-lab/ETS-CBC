const fs = require('fs');
const path = require('path');

const cssPath = path.join(__dirname, '..', 'app', 'css', 'styles.css');
let css = fs.readFileSync(cssPath, 'utf8');

const marker = '[data-accent="slate"] {';
const idx = css.indexOf(marker);
if (idx !== -1) {
    const closeIdx = css.indexOf('}', idx);
    css = css.slice(0, closeIdx + 1) + '\n';
}

const additions = `
/* =====================================================================
   CLASSES UTILITAIRES & COMPOSANTS COMPLÉMENTAIRES SAAS (TOUTES PAGES)
   ===================================================================== */
.topbar-left-zone {
    display: flex;
    align-items: center;
    gap: 12px;
}

.w-4 { width: 16px; }
.h-4 { height: 16px; }
.w-5 { width: 20px; }
.h-5 { height: 20px; }
.w-full { width: 100%; }
.font-bold { font-weight: 700; }
.text-xs { font-size: 12px; }
.text-blue-600 { color: var(--blue-primary); }
.cursor-pointer { cursor: pointer; }

.badge {
    display: inline-flex;
    align-items: center;
    padding: 3px 9px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 700;
    line-height: 1.2;
    white-space: nowrap;
}

.grid-2, .form-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
}

@media (max-width: 768px) {
    .grid-2, .form-grid {
        grid-template-columns: 1fr;
    }
}

.kpi-grid-enterprise {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 16px;
    margin-bottom: 24px;
}

.kpi-card-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
}

.kpi-card-icon {
    width: 38px;
    height: 38px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--blue-light);
    color: var(--blue-primary);
}

.profile-stat-box {
    background: var(--surface-bg);
    border: 1px solid var(--border-main);
    border-radius: 12px;
    padding: 14px 16px;
}

.profile-stat-label {
    font-size: 11px;
    font-weight: 700;
    color: var(--text-muted);
    text-transform: uppercase;
    letter-spacing: 0.4px;
}

.profile-stat-val {
    font-size: 20px;
    font-weight: 900;
    color: var(--navy-900);
    margin: 4px 0;
}

.profile-stat-sub {
    font-size: 11.5px;
    color: var(--text-secondary);
}

.user-profile-name {
    font-size: 18px;
    font-weight: 900;
    color: var(--navy-900);
}

.user-profile-role-badge {
    display: inline-block;
    padding: 3px 10px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 800;
    background: var(--blue-light);
    color: var(--blue-primary);
}

.super-admin-avatar {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    background: linear-gradient(135deg, var(--blue-primary), #1d4ed8);
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 900;
    font-size: 18px;
}

.super-admin-badge-box {
    display: flex;
    align-items: center;
    gap: 12px;
}

.super-admin-name {
    font-size: 15px;
    font-weight: 900;
    color: var(--navy-900);
}

.super-admin-role {
    font-size: 12px;
    color: var(--text-muted);
    font-weight: 600;
}

.invoice-brand-title { font-size: 20px; font-weight: 900; color: var(--navy-950); }
.invoice-brand-sub { font-size: 12px; color: var(--text-muted); }
.invoice-client-card { background: var(--surface-bg); border: 1px solid var(--border-main); border-radius: 10px; padding: 14px; }
.invoice-contact-line { font-size: 12px; color: var(--text-secondary); }
.invoice-emitter-box { font-size: 12px; color: var(--text-secondary); }
.invoice-meta-row { display: flex; justify-content: space-between; font-size: 12px; padding: 4px 0; }
.invoice-num-big { font-size: 18px; font-weight: 900; color: var(--blue-primary); }
.invoice-title-badge { background: var(--navy-900); color: #fff; padding: 4px 12px; border-radius: 6px; font-weight: 800; font-size: 12px; display: inline-block; }

.table-sticky-col {
    position: sticky;
    left: 0;
    background: inherit;
    z-index: 2;
}

.sig-col { text-align: center; flex: 1; }
.sig-title { font-size: 12px; font-weight: 800; color: var(--navy-900); margin-bottom: 40px; }
.sig-line { border-top: 1px solid var(--border-focus); padding-top: 6px; font-size: 11px; color: var(--text-muted); }
`;

fs.writeFileSync(cssPath, css + additions, 'utf8');
console.log('CSS cleaned and updated! Total lines:', (css + additions).split('\n').length);
