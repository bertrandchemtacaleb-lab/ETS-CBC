import re

app_js_path = r"C:\Users\D0NA COMPUTER\.gemini\antigravity\scratch\ets-cbc-app\app\js\app.js"
with open(app_js_path, "r", encoding="utf-8") as f:
    content = f.read()

# 1. Check if approveRegistrationRequest already exists
if "function approveRegistrationRequest" not in content:
    registration_methods = '''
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
    const finalUsername = prompt(`Identifiant de connexion pour ${req.fullName} :`, baseUsername || "collaborateur");
    if (!finalUsername) return;

    const pin = prompt(`Code PIN provisoire (4 chiffres) :`, "2026");
    if (!pin) return;

    if (!state.data.users) state.data.users = [];
    // Check if user already exists
    const existing = state.data.users.find(u => u.username.toLowerCase() === finalUsername.toLowerCase());
    if (existing) {
        existing.role = assignedRole;
        existing.phone = req.phone || existing.phone;
        existing.email = req.email || existing.email;
        existing.active = true;
        existing.pin = pin;
    } else {
        state.data.users.push({
            username: finalUsername,
            fullName: req.fullName,
            role: assignedRole,
            phone: req.phone || "",
            email: req.email || "",
            pin: pin,
            active: true
        });
    }

    // Add to employees if not present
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
'''
    content = content.replace("function sendEmployeeNotification(event) {", registration_methods + "\nfunction sendEmployeeNotification(event) {")

print("Added registration methods.")
with open(app_js_path, "w", encoding="utf-8") as f:
    f.write(content)
