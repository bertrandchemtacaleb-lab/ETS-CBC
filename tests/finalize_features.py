import re

app_js_path = r"C:\Users\D0NA COMPUTER\.gemini\antigravity\scratch\ets-cbc-app\app\js\app.js"
with open(app_js_path, "r", encoding="utf-8") as f:
    code = f.read()

# -------------------------------------------------------------
# 1. Add approveRegistrationRequest, rejectRegistrationRequest, markDirectiveRead
# -------------------------------------------------------------
registration_and_report_methods = '''
// =========================================================================
// GESTION DES DEMANDES D'INSCRIPTION & APPROBATION PAR LE SUPER ADMIN
// =========================================================================
function approveRegistrationRequest(reqId) {
    if (!state.data.registrationRequests) return;
    const req = state.data.registrationRequests.find(r => r.id === reqId);
    if (!req) {
        showToast("Demande d'accès introuvable.", "error");
        return;
    }

    const assignedRole = prompt(`Rôle à attribuer pour ${req.fullName} :`, req.requestedRole || "Opérateur bureautique");
    if (!assignedRole) return;

    const baseUsername = req.fullName.trim().split(" ")[0].toLowerCase().replace(/[^a-z0-9]/g, "");
    const finalUsername = prompt(`Identifiant de connexion pour ${req.fullName} :`, req.username || baseUsername || "collaborateur");
    if (!finalUsername) return;

    const pin = prompt(`Code PIN provisoire (4 chiffres) :`, "2026");
    if (!pin) return;

    if (!state.data.users) state.data.users = [];
    const existing = state.data.users.find(u => u.username.toLowerCase() === finalUsername.toLowerCase());
    if (existing) {
        existing.role = assignedRole;
        existing.phone = req.phone || existing.phone;
        existing.email = req.email || existing.email;
        existing.active = true;
        existing.pin = pin;
    } else {
        state.data.users.push({
            id: "USR-" + (state.data.users.length + 1),
            username: finalUsername,
            fullName: req.fullName,
            role: assignedRole,
            phone: req.phone || "",
            email: req.email || "",
            pin: pin,
            active: true
        });
    }

    if (!state.data.employees) state.data.employees = [];
    if (!state.data.employees.find(e => e.fullName.toLowerCase() === req.fullName.toLowerCase())) {
        state.data.employees.push({
            id: "SAL-00" + (state.data.employees.length + 1),
            fullName: req.fullName,
            role: assignedRole,
            hireDate: new Date().toISOString().substring(0, 10),
            status: "Actif",
            phone: req.phone || "",
            email: req.email || "",
            baseSalary: 75000,
            responsibilities: "Exploitation bureautique et saisie commerciale",
            skills: "Bureautique, service client"
        });
    }

    req.status = "Validé";
    req.approvedAt = new Date().toISOString().replace("T", " ").substring(0, 16);
    req.assignedUsername = finalUsername;
    saveData();

    logAudit("SECURITY", "users", finalUsername, `Compte validé et créé pour ${req.fullName} (Rôle: ${assignedRole})`);
    showToast(`Accès validé avec succès ! Compte « ${finalUsername} » créé avec PIN : ${pin}`, "success");
    renderCurrentModule();
}

function rejectRegistrationRequest(reqId) {
    if (!state.data.registrationRequests) return;
    const req = state.data.registrationRequests.find(r => r.id === reqId);
    if (!req) return;

    const reason = prompt(`Motif du refus pour la demande de ${req.fullName} (facultatif) :`, "Profil non retenu pour le moment");
    req.status = "Refusé";
    req.rejectReason = reason || "";
    req.rejectedAt = new Date().toISOString().replace("T", " ").substring(0, 16);
    saveData();

    logAudit("SECURITY", "registrationRequests", reqId, `Demande refusée pour ${req.fullName} : ${reason}`);
    showToast(`Demande de ${req.fullName} marquée comme refusée.`, "info");
    renderCurrentModule();
}

function markDirectiveRead(notifId) {
    if (!state.data.employeeNotifications) return;
    const notif = state.data.employeeNotifications.find(n => n.id === notifId);
    if (!notif) return;
    if (!notif.readBy) notif.readBy = [];
    
    const user = state.currentUser || { username: "admin", fullName: "Bertrand Chemta Caleb" };
    if (!notif.readBy.find(r => r.username === user.username)) {
        notif.readBy.push({
            username: user.username,
            fullName: user.fullName,
            readAt: new Date().toISOString().replace("T", " ").substring(0, 16)
        });
        saveData();
        showToast("Directive marquée comme prise en compte.", "success");
        renderCurrentModule();
    }
}

function setProfilFilter(field, value) {
    if (field === "year") state.profilFilterYear = parseInt(value, 10);
    if (field === "month") state.profilFilterMonth = value;
    renderCurrentModule();
}

function downloadWorkerActivityReport(targetUsername) {
    const user = (state.data.users || []).find(u => u.username === targetUsername) || state.currentUser || {
        username: "admin",
        fullName: "Bertrand Chemta Caleb",
        role: "Directeur Général",
        phone: "+237 696 07 56 60 / +237 654 04 67 92",
        email: "bertrandchemtacaleb@gmail.com"
    };

    const emp = (state.data.employees || []).find(e => (e.fullName || '').toLowerCase() === user.fullName.toLowerCase() || (e.fullName || '').toLowerCase() === user.username.toLowerCase()) || {
        hireDate: "2026-01-01",
        role: user.role,
        baseSalary: 75000,
        responsibilities: "Gestion d'exploitation, accueil et prestations bureautiques",
        skills: "Bureautique, caisse, service client"
    };

    const filterYear = state.profilFilterYear || state.currentYear;
    const filterMonth = state.profilFilterMonth || "all";

    const allOps = (state.data.operations || []).filter(o => 
        (o.employeeName || '').trim().toLowerCase() === user.fullName.trim().toLowerCase() ||
        (o.employeeName || '').trim().toLowerCase() === user.username.trim().toLowerCase()
    );

    const ops = allOps.filter(o => {
        if (!o.date.startsWith(filterYear.toString())) return false;
        if (filterMonth !== "all") {
            const m = parseInt(o.date.split("-")[1], 10);
            if (m !== parseInt(filterMonth, 10)) return false;
        }
        return true;
    });

    const totalInc = ops.filter(o => o.status !== "Annulé").reduce((s, o) => s + (o.income || 0), 0);
    const totalExp = ops.filter(o => o.status !== "Annulé").reduce((s, o) => s + (o.expense || 0), 0);
    const soldeNet = totalInc - totalExp;

    const logoHtml = state.data.logo ? `<img src="${state.data.logo}" style="max-height: 70px; object-fit: contain; margin-bottom: 6px;" alt="Logo CBC">` : '';
    const nowStr = new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });

    const printHtml = `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Rapport d'Activité — ${user.fullName}</title>
    <style>
        @page { size: A4; margin: 15mm; }
        * { box-sizing: border-box; }
        body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 11pt; color: #1e293b; margin: 0; padding: 20px; line-height: 1.4; }
        .header-3col { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0052cc; padding-bottom: 12px; margin-bottom: 20px; }
        .col-left { flex: 1; font-size: 10pt; }
        .col-center { flex: 1; text-align: center; }
        .col-right { flex: 1; text-align: right; font-size: 10pt; }
        .corp-title { font-size: 15pt; font-weight: 900; color: #0052cc; margin: 0; }
        .doc-title { text-align: center; font-size: 14pt; font-weight: 900; background: #f0f4f8; padding: 10px; border-radius: 6px; margin-bottom: 20px; text-transform: uppercase; color: #0f172a; border-left: 5px solid #0052cc; }
        .worker-card { background: #fafbfc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px 16px; margin-bottom: 20px; display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 10.5pt; }
        .kpi-row { display: flex; gap: 12px; margin-bottom: 20px; }
        .kpi-box { flex: 1; border: 1px solid #e2e8f0; border-radius: 6px; padding: 10px; text-align: center; background: #fff; }
        .kpi-label { font-size: 8.5pt; text-transform: uppercase; font-weight: 800; color: #64748b; margin-bottom: 4px; }
        .kpi-val { font-size: 13pt; font-weight: 900; color: #0052cc; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 25px; font-size: 9.5pt; }
        th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
        th { background: #f1f5f9; font-weight: 800; text-transform: uppercase; font-size: 8.5pt; }
        .num { text-align: right; font-family: 'Consolas', monospace; }
        .signatures { display: flex; justify-content: space-between; margin-top: 40px; page-break-inside: avoid; }
        .sig-box { width: 45%; border-top: 1px dashed #64748b; padding-top: 8px; text-align: center; font-size: 10pt; }
        @media print {
            body { padding: 0; }
            .no-print { display: none; }
        }
    </style>
</head>
<body>
    <div class="header-3col">
        <div class="col-left">
            <div class="corp-title">ÉTABLISSEMENT CBC</div>
            <div style="font-weight: bold; margin-top: 2px;">Application de Gestion d'Entreprise</div>
            <div>Bélabo, Région de l'Est — Cameroun</div>
            <div>Tél : +237 696 07 56 60 / +237 654 04 67 92</div>
        </div>
        <div class="col-center">
            ${logoHtml}
            <div style="font-size: 9pt; font-weight: 800; color: #64748b;">SERVICE DU PERSONNEL</div>
        </div>
        <div class="col-right">
            <div><strong>Exercice :</strong> ${filterYear}</div>
            <div><strong>Période :</strong> ${filterMonth === 'all' ? 'Année Complète' : 'Mois ' + filterMonth}</div>
            <div><strong>Édité le :</strong> ${nowStr}</div>
        </div>
    </div>

    <div class="doc-title">Rapport Individuel d'Activité & de Rendement</div>

    <div class="worker-card">
        <div><strong>Nom du Collaborateur :</strong> ${user.fullName}</div>
        <div><strong>Poste / Fonction :</strong> ${user.role || emp.role}</div>
        <div><strong>Contact Téléphonique :</strong> ${user.phone || emp.phone || 'Non renseigné'}</div>
        <div><strong>Date d'embauche :</strong> ${emp.hireDate || '01/01/2026'}</div>
        <div><strong>Identifiant Système :</strong> ${user.username}</div>
        <div><strong>Statut de Fonction :</strong> Actif & Habilité</div>
    </div>

    <div class="kpi-row">
        <div class="kpi-box">
            <div class="kpi-label">Écritures Opérées</div>
            <div class="kpi-val">${ops.length}</div>
        </div>
        <div class="kpi-box">
            <div class="kpi-label">Recettes Encaissées</div>
            <div class="kpi-val" style="color: #059669;">${totalInc.toLocaleString()} FCFA</div>
        </div>
        <div class="kpi-box">
            <div class="kpi-label">Dépenses Traitées</div>
            <div class="kpi-val" style="color: #dc2626;">${totalExp.toLocaleString()} FCFA</div>
        </div>
        <div class="kpi-box">
            <div class="kpi-label">Contribution Nette</div>
            <div class="kpi-val" style="color: #0052cc;">${soldeNet.toLocaleString()} FCFA</div>
        </div>
    </div>

    <h4 style="margin: 0 0 10px 0; font-size: 11pt; color: #0f172a; text-transform: uppercase;">Détail des Opérations Prises en Charge</h4>
    <table>
        <thead>
            <tr>
                <th>Date</th>
                <th>Réf</th>
                <th>Désignation</th>
                <th>Catégorie</th>
                <th>Paiement</th>
                <th class="num">Recette</th>
                <th class="num">Dépense</th>
                <th>Statut</th>
            </tr>
        </thead>
        <tbody>
            ${ops.length === 0 ? '<tr><td colspan="8" style="text-align: center; color: #64748b; padding: 14px;">Aucune opération enregistrée pour la période sélectionnée.</td></tr>' : ops.map(o => `
                <tr>
                    <td>${o.date}</td>
                    <td><strong>${o.id}</strong></td>
                    <td>${o.designation}</td>
                    <td>${o.category}</td>
                    <td>${o.paymentMethod || 'Espèces'}</td>
                    <td class="num" style="color: #059669; font-weight: bold;">${o.income > 0 ? o.income.toLocaleString() : '-'}</td>
                    <td class="num" style="color: #dc2626; font-weight: bold;">${o.expense > 0 ? o.expense.toLocaleString() : '-'}</td>
                    <td>${o.status}</td>
                </tr>
            `).join('')}
        </tbody>
    </table>

    <div class="signatures">
        <div class="sig-box">
            <strong>Le Collaborateur</strong><br>
            <span style="font-size: 9pt; color: #64748b;">(Signature et date de réception)</span>
            <div style="height: 50px;"></div>
            <strong>${user.fullName}</strong>
        </div>
        <div class="sig-box">
            <strong>La Direction Générale</strong><br>
            <span style="font-size: 9pt; color: #64748b;">(Visa et Cachet officiel)</span>
            <div style="height: 50px;"></div>
            <strong>Bertrand Chemta Caleb</strong><br>
            <span style="font-size: 8.5pt; color: #64748b;">Propriétaire & Directeur Général</span>
        </div>
    </div>

    <script>
        window.onload = function() {
            setTimeout(function() { window.print(); }, 400);
        };
    </script>
</body>
</html>
    `;

    const printWin = window.open("", "_blank");
    if (printWin) {
        printWin.document.open();
        printWin.document.write(printHtml);
        printWin.document.close();
    } else {
        showToast("Veuillez autoriser les fenêtres contextuelles pour imprimer le rapport.", "error");
    }
}
'''

# Insert methods before renderSuperAdmin if not present
if "function approveRegistrationRequest" not in code:
    code = code.replace("function renderSuperAdmin(container, engine) {", registration_and_report_methods + "\nfunction renderSuperAdmin(container, engine) {")

# -------------------------------------------------------------
# 2. Add 'demandes' tab inside renderSuperAdmin
# -------------------------------------------------------------
old_super_admin_tab_init = "const notifs = state.data.employeeNotifications || [];"
new_super_admin_tab_init = """const notifs = state.data.employeeNotifications || [];
    const regRequests = state.data.registrationRequests || [];"""

if old_super_admin_tab_init in code and "const regRequests = state.data.registrationRequests" not in code:
    code = code.replace(old_super_admin_tab_init, new_super_admin_tab_init)

demandes_tab_markup = """    } else if (tab === "demandes") {
        tabHtml = `
            <div class="card-table-container">
                <div class="card-table-header">
                    <div>
                        <h3 style="font-size: 16px; font-weight: 800; color: var(--navy-900);">
                            Demandes d'Accès Collaborateurs (${regRequests.length})
                        </h3>
                        <p style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">
                            Demandes d'inscription soumises depuis le portail d'accueil en attente d'arbitrage
                        </p>
                    </div>
                </div>
                <div class="table-responsive">
                    <table class="table-saas-modern">
                        <thead>
                            <tr>
                                <th>Date Soumission</th>
                                <th>Demandeur</th>
                                <th>Poste Souhaité</th>
                                <th>Coordonnées (Tél & Email)</th>
                                <th>Identifiant Souhaité</th>
                                <th>Statut</th>
                                <th>Décision Super Admin</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${regRequests.length === 0 ? `
                                <tr>
                                    <td colspan="7" style="text-align: center; color: var(--text-muted); padding: 24px;">
                                        Aucune demande d'inscription en attente.
                                    </td>
                                </tr>
                            ` : regRequests.map(r => `
                                <tr>
                                    <td style="white-space: nowrap; font-size: 11px;">${r.createdAt || r.date || '—'}</td>
                                    <td><strong>${r.fullName || (r.firstName + ' ' + r.lastName)}</strong></td>
                                    <td><span class="badge" style="background: var(--blue-light); color: var(--blue-primary);">${r.requestedRole || 'Opérateur'}</span></td>
                                    <td>
                                        <div><strong>Tél :</strong> ${r.phone || '—'}</div>
                                        <div style="font-size: 11px; color: var(--text-muted);">${r.email || '—'}</div>
                                    </td>
                                    <td><code>@${r.username || '—'}</code></td>
                                    <td>
                                        <span class="badge" style="${r.status === 'Validé' ? 'background: #dcfce7; color: #166534;' : (r.status === 'Refusé' ? 'background: #fee2e2; color: #991b1b;' : 'background: #fef3c7; color: #92400e;')}">
                                            ${r.status || 'En attente'}
                                        </span>
                                    </td>
                                    <td>
                                        ${r.status === 'En attente' ? `
                                            <div style="display: flex; gap: 6px;">
                                                <button class="btn-saas btn-saas-primary btn-saas-sm" style="padding: 4px 8px; font-size: 11px;" onclick="CBCApp.approveRegistrationRequest('${r.id}')">
                                                    Valider l'Accès &check;
                                                </button>
                                                <button class="btn-saas btn-saas-outline btn-saas-sm" style="padding: 4px 8px; font-size: 11px; color: var(--red-expense);" onclick="CBCApp.rejectRegistrationRequest('${r.id}')">
                                                    Refuser &times;
                                                </button>
                                            </div>
                                        ` : `
                                            <span style="font-size: 11px; color: var(--text-muted);">
                                                ${r.status === 'Validé' ? 'Compte actif (' + (r.assignedUsername || 'créé') + ')' : 'Demande rejetée'}
                                            </span>
                                        `}
                                    </td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
"""

if 'else if (tab === "demandes")' not in code:
    code = code.replace('    } else if (tab === "sauvegardes") {', demandes_tab_markup + '    } else if (tab === "sauvegardes") {')

# Add 'Demandes d'accès' button to navigation tabs
old_admin_tabs = """            <div class="super-admin-tabs-nav">
                <button class="super-admin-tab-btn ${tab === 'utilisateurs' ? 'active' : ''}" onclick="CBCApp.setSuperAdminTab('utilisateurs')">
                    ${ICONS.personnel} Utilisateurs & Droits
                </button>"""

new_admin_tabs = """            <div class="super-admin-tabs-nav">
                <button class="super-admin-tab-btn ${tab === 'utilisateurs' ? 'active' : ''}" onclick="CBCApp.setSuperAdminTab('utilisateurs')">
                    ${ICONS.personnel} Utilisateurs & Droits
                </button>
                <button class="super-admin-tab-btn ${tab === 'demandes' ? 'active' : ''}" onclick="CBCApp.setSuperAdminTab('demandes')">
                    ${ICONS.user} Demandes d'Accès ${state.data.registrationRequests?.filter(r => r.status === 'En attente').length ? `<span class="badge" style="background:#ef4444; color:#fff; font-size:10px; margin-left:4px; padding:2px 6px; border-radius:10px;">${state.data.registrationRequests.filter(r => r.status === 'En attente').length}</span>` : ''}
                </button>"""

if old_admin_tabs in code and 'CBCApp.setSuperAdminTab(\'demandes\')' not in code:
    code = code.replace(old_admin_tabs, new_admin_tabs)

# -------------------------------------------------------------
# 3. Update renderProfil with the complete Worker Dashboard
# -------------------------------------------------------------
new_render_profil = '''function renderProfil(container, engine) {
    const user = state.currentUser || (state.data.users || []).find(u => u.username === "admin") || {
        username: "admin",
        fullName: "Bertrand Chemta Caleb",
        role: "Directeur Général / Super Admin",
        phone: "+237 696 07 56 60 / +237 654 04 67 92",
        email: "bertrandchemtacaleb@gmail.com",
        pin: "2026",
        active: true
    };

    const emp = (state.data.employees || []).find(e => 
        (e.fullName || '').trim().toLowerCase() === (user.fullName || '').trim().toLowerCase() ||
        (e.fullName || '').trim().toLowerCase() === (user.username || '').trim().toLowerCase()
    ) || {
        id: "EMP-" + (user.username || "01"),
        fullName: user.fullName,
        role: user.role,
        hireDate: "2026-01-01",
        status: "Actif",
        phone: user.phone || "+237 696075660",
        email: user.email || "",
        baseSalary: 75000,
        responsibilities: "Accueil clientèle, saisie bureautique, photocopies, tirages et tenue du livre de caisse.",
        skills: "Microsoft Office, Infographie, Maintenance bureautique, Service Client"
    };

    let seniorityText = "Nouveau collaborateur";
    try {
        const hire = new Date(emp.hireDate || "2026-01-01");
        const diffMonths = Math.max(0, (new Date().getFullYear() - hire.getFullYear()) * 12 + (new Date().getMonth() - hire.getMonth()));
        if (diffMonths >= 12) {
            const yrs = Math.floor(diffMonths / 12);
            const remM = diffMonths % 12;
            seniorityText = `${yrs} an${yrs > 1 ? 's' : ''}${remM > 0 ? ' et ' + remM + ' mois' : ''}`;
        } else {
            seniorityText = `${Math.max(1, diffMonths)} mois d'ancienneté`;
        }
    } catch(e) {}

    const filterYear = state.profilFilterYear || state.currentYear;
    const filterMonth = state.profilFilterMonth || "all";

    const allUserOps = (state.data.operations || []).filter(o => 
        (o.employeeName || '').trim().toLowerCase() === (user.fullName || '').trim().toLowerCase() ||
        (o.employeeName || '').trim().toLowerCase() === (user.username || '').trim().toLowerCase()
    );

    const curMonthStr = String(new Date().getMonth() + 1).padStart(2, "0");
    const opsThisMonth = allUserOps.filter(o => o.date && o.date.startsWith(`${state.currentYear}-${curMonthStr}`));

    const filteredOps = allUserOps.filter(o => {
        if (!o.date.startsWith(filterYear.toString())) return false;
        if (filterMonth !== "all") {
            const m = parseInt(o.date.split("-")[1], 10);
            if (m !== parseInt(filterMonth, 10)) return false;
        }
        return true;
    });

    const totalInc = filteredOps.filter(o => o.status !== "Annulé").reduce((s, o) => s + (o.income || 0), 0);
    const totalExp = filteredOps.filter(o => o.status !== "Annulé").reduce((s, o) => s + (o.expense || 0), 0);
    const netContrib = totalInc - totalExp;

    const envelopes = engine?.envelopes || [];
    let validatedSalaryTotal = 0;
    let paidSalaryTotal = 0;
    const userSlips = [];

    envelopes.forEach(env => {
        const slip = (env.slips || []).find(s => 
            (s.employeeName || '').trim().toLowerCase() === (user.fullName || '').trim().toLowerCase() ||
            (s.employeeId && emp.id && s.employeeId === emp.id)
        );
        if (slip) {
            userSlips.push({ monthName: env.monthName, ...slip });
            validatedSalaryTotal += (slip.grossSalary || 0);
            paidSalaryTotal += (slip.amountPaid || 0);
        }
    });

    const baseSal = emp.baseSalary || 75000;
    const balanceDue = Math.max(0, validatedSalaryTotal - paidSalaryTotal);

    const allNotifs = state.data.employeeNotifications || [];
    const myNotifs = allNotifs.filter(n => 
        n.recipient === "Tous les collaborateurs" ||
        (n.recipient || '').toLowerCase().includes((user.username || '').toLowerCase()) ||
        (n.recipient || '').toLowerCase().includes((user.fullName || '').toLowerCase())
    );

    const avatarSrc = state.currentUser?.avatar || state.data.profileAvatar || "";
    const initials = (user.fullName || "Utilisateur").split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();

    let html = `
        <div class="user-profile-wrapper">
            <div class="user-profile-hero" style="background: linear-gradient(135deg, var(--navy-950) 0%, var(--navy-800) 100%); color: #ffffff; border-radius: 12px; padding: 24px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 20px;">
                <div style="display: flex; align-items: center; gap: 20px; flex-wrap: wrap;">
                    <div style="position: relative; width: 76px; height: 76px; border-radius: 50%; overflow: hidden; border: 3px solid #3b82f6; display: flex; align-items: center; justify-content: center; background: #1e293b; font-size: 26px; font-weight: 900; color: #ffffff; flex-shrink: 0;">
                        ${avatarSrc ? `<img src="${avatarSrc}" alt="Avatar" style="width: 100%; height: 100%; object-fit: cover;">` : initials}
                    </div>
                    <div>
                        <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
                            <h2 style="font-size: 22px; font-weight: 900; margin: 0; color: #ffffff;">${user.fullName}</h2>
                            <span class="badge" style="background: #0052cc; color: #ffffff; font-weight: 800; padding: 4px 10px; font-size: 11px;">
                                ${user.role}
                            </span>
                        </div>
                        <div style="font-size: 13px; color: #94a3b8; margin-top: 6px;">
                            Identifiant : <strong>@${user.username}</strong> • ÉTABLISSEMENT CBC (Bélabo) • ${seniorityText}
                        </div>
                        <div style="font-size: 12px; color: #cbd5e1; margin-top: 4px;">
                            ${emp.phone ? `Tél : ${emp.phone}` : ''} ${emp.email ? `• Email : ${emp.email}` : ''}
                        </div>
                    </div>
                </div>

                <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                    <button class="btn-saas btn-saas-primary" onclick="CBCApp.downloadWorkerActivityReport('${user.username}')" style="display: inline-flex; align-items: center; gap: 8px; font-weight: 800; font-size: 13px;">
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                        Télécharger mon rapport d'activité
                    </button>
                </div>
            </div>

            <!-- TABLEAU DE BORD DE RENDEMENT INDIVIDUEL (KPIs) -->
            <div style="margin-top: 24px; display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 16px;">
                <div class="kpi-card-enterprise kpi-blue">
                    <div class="kpi-header">
                        <span class="kpi-title">Total Opérations Saisies</span>
                        <span class="kpi-icon-box">${ICONS.register}</span>
                    </div>
                    <div class="kpi-value">${allUserOps.length}</div>
                    <div class="kpi-subtext" style="color: var(--blue-primary); font-weight: 700;">
                        ${opsThisMonth.length} opérations ce mois-ci
                    </div>
                </div>

                <div class="kpi-card-enterprise kpi-green">
                    <div class="kpi-header">
                        <span class="kpi-title">Recettes Encaissées (${filterYear})</span>
                        <span class="kpi-icon-box">${ICONS.trendingUp}</span>
                    </div>
                    <div class="kpi-value" style="color: var(--green-income);">${CBCEngine.formatCurrency(totalInc)}</div>
                    <div class="kpi-subtext" style="color: var(--green-dark);">
                        Volume d'encaissements générés
                    </div>
                </div>

                <div class="kpi-card-enterprise kpi-red">
                    <div class="kpi-header">
                        <span class="kpi-title">Dépenses Traitées (${filterYear})</span>
                        <span class="kpi-icon-box">${ICONS.trendingDown}</span>
                    </div>
                    <div class="kpi-value" style="color: var(--red-expense);">${CBCEngine.formatCurrency(totalExp)}</div>
                    <div class="kpi-subtext" style="color: var(--red-dark);">
                        Charges engagées pour l'exploitation
                    </div>
                </div>

                <div class="kpi-card-enterprise ${netContrib >= 0 ? 'kpi-blue' : 'kpi-yellow'}">
                    <div class="kpi-header">
                        <span class="kpi-title">Contribution Nette Caissier</span>
                        <span class="kpi-icon-box">${ICONS.award}</span>
                    </div>
                    <div class="kpi-value">${CBCEngine.formatCurrency(netContrib)}</div>
                    <div class="kpi-subtext">
                        Recettes moins dépenses opérées
                    </div>
                </div>
            </div>

            <!-- SITUATION SALARIALE & ENVELOPPE 20% -->
            <div class="card" style="margin-top: 24px; background: #ffffff; border: 1px solid var(--border-main); border-radius: 12px; padding: 22px;">
                <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 16px;">
                    <div>
                        <h3 style="font-size: 16px; font-weight: 900; color: var(--navy-900); margin: 0;">
                            Situation Salariale & Suivi de Rémunération (${filterYear})
                        </h3>
                        <p style="font-size: 12px; color: var(--text-muted); margin: 2px 0 0 0;">
                            Suivi du salaire contractuel, des acomptes/avances et de l'enveloppe de redistribution de 20%
                        </p>
                    </div>
                    <div>
                        <span class="badge" style="${balanceDue === 0 ? 'background: #dcfce7; color: #166534;' : 'background: #fef3c7; color: #92400e;'} font-size: 12px; padding: 6px 12px;">
                            ${balanceDue === 0 ? 'Salaires à jour' : 'Solde dû : ' + CBCEngine.formatCurrency(balanceDue)}
                        </span>
                    </div>
                </div>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; margin-bottom: 20px;">
                    <div style="background: var(--surface-bg); border-radius: 8px; padding: 12px; border: 1px solid var(--border-main);">
                        <div style="font-size: 11px; text-transform: uppercase; font-weight: 800; color: var(--text-muted);">Salaire Contractuel Indicatif</div>
                        <div style="font-size: 18px; font-weight: 900; color: var(--navy-900); margin-top: 4px;">
                            ${CBCEngine.formatCurrency(baseSal)}
                        </div>
                        <div style="font-size: 11px; color: var(--text-secondary); margin-top: 2px;">Base mensuelle négociée</div>
                    </div>
                    <div style="background: #eff6ff; border-radius: 8px; padding: 12px; border: 1px solid #bfdbfe;">
                        <div style="font-size: 11px; text-transform: uppercase; font-weight: 800; color: #1e40af;">Cumul Brut Attribué</div>
                        <div style="font-size: 18px; font-weight: 900; color: #1d4ed8; margin-top: 4px;">
                            ${CBCEngine.formatCurrency(validatedSalaryTotal)}
                        </div>
                        <div style="font-size: 11px; color: #3b82f6; margin-top: 2px;">Sur l'ensemble des mois calculés</div>
                    </div>
                    <div style="background: #ecfdf5; border-radius: 8px; padding: 12px; border: 1px solid #a7f3d0;">
                        <div style="font-size: 11px; text-transform: uppercase; font-weight: 800; color: #065f46;">Total Décaissé / Reçu</div>
                        <div style="font-size: 18px; font-weight: 900; color: #059669; margin-top: 4px;">
                            ${CBCEngine.formatCurrency(paidSalaryTotal)}
                        </div>
                        <div style="font-size: 11px; color: #10b981; margin-top: 2px;">Règlements effectifs enregistrés</div>
                    </div>
                    <div style="background: #fff7ed; border-radius: 8px; padding: 12px; border: 1px solid #fed7aa;">
                        <div style="font-size: 11px; text-transform: uppercase; font-weight: 800; color: #9a3412;">Reste à Percevoir</div>
                        <div style="font-size: 18px; font-weight: 900; color: #c2410c; margin-top: 4px;">
                            ${CBCEngine.formatCurrency(balanceDue)}
                        </div>
                        <div style="font-size: 11px; color: #ea580c; margin-top: 2px;">Solde net en attente</div>
                    </div>
                </div>

                ${userSlips.length > 0 ? `
                    <div class="table-responsive">
                        <table class="table-saas-modern" style="font-size: 12px;">
                            <thead>
                                <tr>
                                    <th>Période</th>
                                    <th class="num">Jours Travaillés</th>
                                    <th class="num">Salaire Brut</th>
                                    <th class="num">Retenues / Avances</th>
                                    <th class="num">Salaire Net Dû</th>
                                    <th class="num">Montant Versé</th>
                                    <th>État</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${userSlips.map(s => `
                                    <tr>
                                        <td><strong>${s.monthName}</strong></td>
                                        <td class="num">${s.daysWorked || 30} j</td>
                                        <td class="num font-bold">${CBCEngine.formatCurrency(s.grossSalary || 0)}</td>
                                        <td class="num" style="color: var(--red-expense);">${CBCEngine.formatCurrency(s.advancesDeducted || 0)}</td>
                                        <td class="num font-bold" style="color: var(--blue-primary);">${CBCEngine.formatCurrency(s.netSalary || 0)}</td>
                                        <td class="num font-bold" style="color: var(--green-income);">${CBCEngine.formatCurrency(s.amountPaid || 0)}</td>
                                        <td>
                                            <span class="badge" style="${s.paymentStatus === 'Payé' ? 'background: #dcfce7; color: #166534;' : 'background: #fef3c7; color: #92400e;'}">
                                                ${s.paymentStatus || 'En attente'}
                                            </span>
                                        </td>
                                    </tr>
                                `).join("")}
                            </tbody>
                        </table>
                    </div>
                ` : `
                    <div style="font-size: 12px; color: var(--text-muted); text-align: center; padding: 12px; background: var(--surface-bg); border-radius: 6px;">
                        Aucune clôture de paie officielle enregistrée pour cet exercice pour le moment.
                    </div>
                `}
            </div>

            <!-- EXPÉRIENCE PROFESSIONNELLE & MISSIONS CLÉS -->
            <div style="margin-top: 24px; display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 20px;">
                <div class="card" style="background: #ffffff; border: 1px solid var(--border-main); border-radius: 12px; padding: 22px;">
                    <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 14px;">
                        <span style="color: var(--blue-primary);">${ICONS.award}</span>
                        <h4 style="font-size: 15px; font-weight: 800; color: var(--navy-900); margin: 0;">
                            Missions & Responsabilités Affectées
                        </h4>
                    </div>
                    <p style="font-size: 13px; color: var(--text-secondary); line-height: 1.6; margin-bottom: 16px;">
                        ${emp.responsibilities || "Assurer l'accueil de la clientèle, la réalisation des travaux bureautiques, le tirage des impressions et l'enregistrement strict des entrées/sorties de caisse journalière."}
                    </p>
                    <div style="border-top: 1px solid var(--border-main); padding-top: 14px;">
                        <div style="font-size: 11px; text-transform: uppercase; font-weight: 800; color: var(--text-muted); margin-bottom: 8px;">
                            Compétences & Qualifications
                        </div>
                        <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                            ${(emp.skills || "Bureautique, Photocopies, Tenue de caisse, Service Client").split(",").map(sk => `
                                <span class="badge" style="background: var(--surface-bg); color: var(--navy-900); border: 1px solid var(--border-main); font-weight: 700;">
                                    ${sk.trim()}
                                </span>
                            `).join("")}
                        </div>
                    </div>
                </div>

                <!-- DIRECTIVES ET CONSIGNES INTERNES REÇUES -->
                <div class="card" style="background: #ffffff; border: 1px solid var(--border-main); border-radius: 12px; padding: 22px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <span style="color: #f59e0b;">${ICONS.mail}</span>
                            <h4 style="font-size: 15px; font-weight: 800; color: var(--navy-900); margin: 0;">
                                Directives de la Direction (${myNotifs.length})
                            </h4>
                        </div>
                    </div>

                    ${myNotifs.length === 0 ? `
                        <div style="text-align: center; color: var(--text-muted); font-size: 12px; padding: 20px;">
                            Aucune consigne spécifique reçue pour le moment.
                        </div>
                    ` : `
                        <div style="display: flex; flex-direction: column; gap: 10px; max-height: 240px; overflow-y: auto;">
                            ${myNotifs.map(n => {
                                const isRead = n.readBy && n.readBy.find(r => r.username === user.username);
                                return `
                                    <div style="background: ${isRead ? 'var(--surface-bg)' : '#eff6ff'}; border: 1px solid ${isRead ? 'var(--border-main)' : '#bfdbfe'}; border-radius: 8px; padding: 12px;">
                                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                                            <span class="badge" style="${n.priority === 'Urgente' ? 'background: #fee2e2; color: #991b1b;' : (n.priority === 'Haute' ? 'background: #fef3c7; color: #92400e;' : 'background: #dbeafe; color: #1e40af;')}">
                                                ${n.priority}
                                            </span>
                                            <span style="font-size: 11px; color: var(--text-muted);">${n.date}</span>
                                        </div>
                                        <div style="font-size: 12.5px; color: var(--navy-900); margin-bottom: 8px;">
                                            ${n.message}
                                        </div>
                                        <div style="display: flex; justify-content: space-between; align-items: center;">
                                            <span style="font-size: 10.5px; color: var(--text-muted);">Émetteur : ${n.sender}</span>
                                            ${!isRead ? `
                                                <button class="btn-saas btn-saas-outline btn-saas-sm" style="font-size: 10px; padding: 2px 8px;" onclick="CBCApp.markDirectiveRead('${n.id}')">
                                                    Marquer comme lu &check;
                                                </button>
                                            ` : `
                                                <span style="font-size: 10.5px; color: #059669; font-weight: 700;">&check; Lu</span>
                                            `}
                                        </div>
                                    </div>
                                `;
                            }).join("")}
                        </div>
                    `}
                </div>
            </div>

            <!-- HISTORIQUE DES OPÉRATIONS DU TRAVAILLEUR & FILTRES -->
            <div class="card-table-container" style="margin-top: 24px;">
                <div class="card-table-header" style="flex-wrap: wrap; gap: 12px;">
                    <div>
                        <h3 style="font-size: 16px; font-weight: 800; color: var(--navy-900);">
                            Historique Personnel des Écritures Traitées (${filteredOps.length})
                        </h3>
                        <p style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">
                            Toutes les recettes et dépenses saisies sous votre signature
                        </p>
                    </div>

                    <div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
                        <select class="form-control" style="font-size: 12px; padding: 6px 12px; width: auto;" onchange="CBCApp.setProfilFilter('year', this.value)">
                            <option value="2026" ${filterYear === 2026 ? 'selected' : ''}>Exercice 2026</option>
                            <option value="2027" ${filterYear === 2027 ? 'selected' : ''}>Exercice 2027</option>
                        </select>
                        <select class="form-control" style="font-size: 12px; padding: 6px 12px; width: auto;" onchange="CBCApp.setProfilFilter('month', this.value)">
                            <option value="all" ${filterMonth === 'all' ? 'selected' : ''}>Tous les mois</option>
                            ${CBCEngine.MONTH_NAMES.map((m, idx) => `
                                <option value="${idx + 1}" ${filterMonth == (idx + 1) ? 'selected' : ''}>${m}</option>
                            `).join("")}
                        </select>
                    </div>
                </div>

                <div class="table-responsive">
                    <table class="table-saas-modern" style="font-size: 12px;">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>N° Écriture</th>
                                <th>Nature</th>
                                <th>Catégorie</th>
                                <th>Désignation de l'opération</th>
                                <th>Règlement</th>
                                <th class="num">Montant</th>
                                <th>Statut</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${filteredOps.length === 0 ? `
                                <tr>
                                    <td colspan="8" style="text-align: center; color: var(--text-muted); padding: 24px;">
                                        Aucune écriture trouvée pour ce collaborateur sur la période sélectionnée.
                                    </td>
                                </tr>
                            ` : filteredOps.map(op => `
                                <tr>
                                    <td style="white-space: nowrap;">${op.date}</td>
                                    <td><strong>${op.id}</strong></td>
                                    <td>
                                        <span class="badge" style="${op.nature === 'Recette' ? 'background: var(--green-light); color: var(--green-dark);' : 'background: var(--red-light); color: var(--red-dark);'}">
                                            ${op.nature}
                                        </span>
                                    </td>
                                    <td>${op.category}</td>
                                    <td>${op.designation}</td>
                                    <td>${op.paymentMethod || 'Espèces'}</td>
                                    <td class="num font-bold" style="${op.nature === 'Recette' ? 'color: var(--green-income);' : 'color: var(--red-expense);'}">
                                        ${CBCEngine.formatCurrency(op.income > 0 ? op.income : op.expense)}
                                    </td>
                                    <td>
                                        <span class="badge" style="${op.status === 'Validé' ? 'background: #dcfce7; color: #166534;' : 'background: #fee2e2; color: #991b1b;'}">
                                            ${op.status}
                                        </span>
                                    </td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- MODIFICATION COORDONNÉES & CODE PIN -->
            <div style="margin-top: 24px; display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 20px;">
                <div class="card" style="background: #ffffff; border: 1px solid var(--border-main); border-radius: 12px; padding: 24px;">
                    <h4 style="font-size: 15px; font-weight: 800; color: var(--navy-900); margin-bottom: 16px;">
                        Mettre à jour mes Coordonnées
                    </h4>
                    <form onsubmit="CBCApp.saveUserProfile(event)">
                        <div class="form-group" style="margin-bottom: 12px;">
                            <label class="form-label">Nom Complet</label>
                            <input type="text" id="prof-fullname" class="form-control" value="${user.fullName}" required>
                        </div>
                        <div class="form-group" style="margin-bottom: 12px;">
                            <label class="form-label">Téléphone Personnel / Professionnel</label>
                            <input type="text" id="prof-phone" class="form-control" value="${user.phone || ''}">
                        </div>
                        <div class="form-group" style="margin-bottom: 16px;">
                            <label class="form-label">Adresse Email</label>
                            <input type="email" id="prof-email" class="form-control" value="${user.email || ''}">
                        </div>
                        <button type="submit" class="btn-saas btn-saas-primary btn-saas-sm">
                            Enregistrer mes coordonnées
                        </button>
                    </form>
                </div>

                <div class="card" style="background: #ffffff; border: 1px solid var(--border-main); border-radius: 12px; padding: 24px;">
                    <h4 style="font-size: 15px; font-weight: 800; color: var(--navy-900); margin-bottom: 16px;">
                        Sécurité & Code PIN d'Accès
                    </h4>
                    <form onsubmit="CBCApp.updateUserPIN(event)">
                        <div class="form-group" style="margin-bottom: 12px;">
                            <label class="form-label">Code PIN Actuel</label>
                            <input type="password" id="pin-current" class="form-control" placeholder="Entrez le PIN actuel" required>
                        </div>
                        <div class="form-group" style="margin-bottom: 12px;">
                            <label class="form-label">Nouveau Code PIN (4 chiffres)</label>
                            <input type="password" id="pin-new" class="form-control" placeholder="ex: 2026" required>
                        </div>
                        <div class="form-group" style="margin-bottom: 16px;">
                            <label class="form-label">Confirmer Nouveau PIN</label>
                            <input type="password" id="pin-confirm" class="form-control" placeholder="Confirmez le nouveau PIN" required>
                        </div>
                        <button type="submit" class="btn-saas btn-saas-primary btn-saas-sm">
                            Mettre à jour mon code PIN
                        </button>
                    </form>
                </div>
            </div>
        </div>
    `;

    container.innerHTML = html;
}
'''

# Find existing renderProfil and replace it cleanly
idx_start = code.find("function renderProfil(container, engine) {")
if idx_start != -1:
    idx_end = code.find("function saveUserProfile(event) {", idx_start)
    if idx_end != -1:
        code = code[:idx_start] + new_render_profil + "\n\n" + code[idx_end:]

# -------------------------------------------------------------
# 4. Clean and update the final module return object
# -------------------------------------------------------------
final_return_code = '''    return {
        init,
        toggleSidebar,
        toggleMobileSidebar,
        closeMobileSidebar,
        switchYear,
        navigateTo,
        toggleNotifications,
        markAllNotificationsRead,
        handleNotificationClick,
        openModal,
        closeModal,
        handleOverlayClick,
        openOperationModal,
        openEditOperationModal,
        downloadDailyRegister,
        showOperationDetails,
        handleLogoUpload,
        handleLogoResize,
        deleteLogo,
        toggleEmployeeStatus,
        setOperationNature,
        openInvoiceModal,
        openEmployeeModal,
        submitOperation,
        cancelOperation,
        submitInvoice,
        submitEmployee,
        exportLedgerCSV,
        downloadBackupJSON,
        triggerFinancialReset,
        setLegalTab,
        saveLegalSettings,
        showToast,
        // Paramètres visuels & Ergonomie
        applyVisualSettings,
        setVisualSetting,
        resetVisualSettings,
        // Photo de profil & Avatar
        handleAvatarUpload,
        setAvatarZoom,
        saveProfileAvatar,
        removeProfileAvatar,
        // Super Administrateur & Demandes d'accès
        handleUnlockSubmit,
        unlockSuperAdmin,
        lockSuperAdmin,
        setSuperAdminTab,
        toggleUserStatus,
        resetUserPin,
        changeUserRole,
        approveRegistrationRequest,
        rejectRegistrationRequest,
        markDirectiveRead,
        sendEmployeeNotification,
        restoreBackupJSON,
        saveUserProfile,
        updateUserPIN,
        setProfilFilter,
        downloadWorkerActivityReport,
        // Portail d'authentification & Session
        selectAuthRole,
        showAuthStep,
        handleAuthLogin,
        handleAuthRegister,
        logoutUser,
        installPWA,
        // Facturation Multi-lignes & Impression A4
        addInvoiceItemRow,
        removeInvoiceItemRow,
        updateInvoiceTotals,
        printInvoice,
        viewInvoice,
        // Catégories
        promptAddCategory,
        toggleCategoryStatus
    };
})();

document.addEventListener("DOMContentLoaded", CBCApp.init);
'''

# Replace from the last `return {` to the end of the file
last_return_idx = code.rfind("return {")
if last_return_idx != -1:
    code = code[:last_return_idx] + final_return_code

with open(app_js_path, "w", encoding="utf-8") as f:
    f.write(code)

print("finalize_features.py successfully executed!")
