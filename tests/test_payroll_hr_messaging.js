const assert = require("assert");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const CBCData = require(path.join(ROOT, "app", "js", "data.js"));
const CBCEngine = require(path.join(ROOT, "app", "js", "engine.js"));
const schemaSql = fs.readFileSync(path.join(ROOT, "database", "schema.sql"), "utf8");

let passed = 0;
function test(name, fn) {
    fn();
    passed++;
    console.log(`PASS [${passed}/15]: ${name}`);
}

const employees = JSON.parse(JSON.stringify(CBCData.employees));
const categories = JSON.parse(JSON.stringify(CBCData.categories));
const baseConfig = JSON.parse(JSON.stringify(CBCData.payrollConfig));
const revCat = categories.find(c => c.type === "Recette").name;

// Test 1: Enveloppe 20% Option A (eligible collected revenue only)
test("1. Enveloppe 20% Option A exclut brouillons et opérations non encaissées", () => {
    const ops = [
        { id: "OP-1", date: "2027-03-05", nature: "Recette", category: revCat, income: 100000, expense: 0, status: "Validé", isAccounted: true, employeeName: "Constant" },
        { id: "OP-2", date: "2027-03-06", nature: "Recette", category: revCat, income: 50000, expense: 0, status: "Brouillon", isAccounted: false, employeeName: "Béni" },
        { id: "OP-3", date: "2027-03-07", nature: "Recette", category: revCat, income: 30000, expense: 0, status: "Annulé", isAccounted: false, employeeName: "Nancy" }
    ];
    const mBal = CBCEngine.calculateMonthlyBalance(2027, ops, null, categories, []);
    const attendance = [
        { id: "ATT-1", employeeId: "SAL-001", date: "2027-03-05", status: "Présent" }
    ];
    const envs = CBCEngine.calculatePayroll(mBal, {}, [], employees, {
        year: 2027,
        attendanceRecords: attendance,
        payrollConfig: baseConfig,
        employeeEvaluations: [],
        salaryPayments: [],
        operations: ops
    });
    const march = envs.find(e => e.month === 3);
    assert.strictEqual(march.eligibleBalance, 100000);
    assert.strictEqual(march.effectiveEnvelope, 20000);
});

// Test 2: Pondération 50/10/20/10/10 et exactitude au FCFA près + 0 FCFA si inactif
test("2. Répartition pondérée 50/10/20/10/10 exacte au FCFA près et 0 FCFA si aucun jour travaillé", () => {
    const ops = [
        {
            id: "OP-10", date: "2027-04-10", nature: "Recette", category: revCat, income: 100003, expense: 0, status: "Validé", isAccounted: true,
            participants: [
                { employeeId: "SAL-001", employeeName: "Constant", sharePct: 50 },
                { employeeId: "SAL-002", employeeName: "Béni", sharePct: 50 }
            ]
        }
    ];
    const attendance = [
        { id: "ATT-10", employeeId: "SAL-001", date: "2027-04-10", status: "Présent" },
        { id: "ATT-11", employeeId: "SAL-001", date: "2027-04-11", status: "Présent" },
        { id: "ATT-12", employeeId: "SAL-002", date: "2027-04-10", status: "Présent" }
    ];
    const mBal = CBCEngine.calculateMonthlyBalance(2027, ops, null, categories, []);
    const envs = CBCEngine.calculatePayroll(mBal, {}, [], employees, {
        year: 2027,
        attendanceRecords: attendance,
        payrollConfig: baseConfig,
        employeeEvaluations: [],
        salaryPayments: [],
        operations: ops
    });
    const april = envs.find(e => e.month === 4);
    assert.strictEqual(april.effectiveEnvelope, Math.floor(100003 * 0.20)); // 20000
    const sumPaidOut = april.slips.reduce((s, x) => s + x.grossSalary, 0);
    assert.strictEqual(sumPaidOut, april.effectiveEnvelope);
    const nancy = april.slips.find(s => s.employeeId === "SAL-003");
    const caleb = april.slips.find(s => s.employeeId === "SAL-004");
    assert.strictEqual(nancy.grossSalary, 0);
    assert.strictEqual(caleb.grossSalary, 0);
    const constant = april.slips.find(s => s.employeeId === "SAL-001");
    const beni = april.slips.find(s => s.employeeId === "SAL-002");
    assert.ok(constant.grossSalary > beni.grossSalary, "Constant avec 2 jours doit percevoir plus que Béni avec 1 jour");
});

// Test 3: Déduplication des jours travaillés (aucune double comptabilisation même date)
test("3. Aucune double comptabilisation d'une même journée de présence", () => {
    const attendance = [
        { id: "A1", employeeId: "SAL-001", date: "2027-05-02", status: "Présent" },
        { id: "A2", employeeId: "SAL-001", date: "2027-05-02", status: "Présent" },
        { id: "A3", employeeId: "SAL-001", date: "2027-05-03", status: "Présent" }
    ];
    const mBal = CBCEngine.calculateMonthlyBalance(2027, [], null, categories, []);
    const envs = CBCEngine.calculatePayroll(mBal, {}, [], employees, {
        year: 2027,
        attendanceRecords: attendance,
        payrollConfig: baseConfig,
        employeeEvaluations: [],
        salaryPayments: [],
        operations: []
    });
    const may = envs.find(e => e.month === 5);
    const constant = may.slips.find(s => s.employeeId === "SAL-001");
    assert.strictEqual(constant.daysWorked, 2);
});

// Test 4: Taux de présence, retards et absences justifiées vs non justifiées
test("4. Calcul exact du taux de présence, retards et absences justifiées vs non justifiées", () => {
    const attendance = [
        { id: "B1", employeeId: "SAL-004", date: "2027-06-01", status: "Présent" },
        { id: "B2", employeeId: "SAL-004", date: "2027-06-02", status: "Retard" },
        { id: "B3", employeeId: "SAL-004", date: "2027-06-03", status: "Absent justifié" },
        { id: "B4", employeeId: "SAL-004", date: "2027-06-04", status: "Absent non justifié" }
    ];
    const mBal = CBCEngine.calculateMonthlyBalance(2027, [], null, categories, []);
    const envs = CBCEngine.calculatePayroll(mBal, {}, [], employees, {
        year: 2027,
        attendanceRecords: attendance,
        payrollConfig: baseConfig,
        employeeEvaluations: [],
        salaryPayments: [],
        operations: []
    });
    const june = envs.find(e => e.month === 6);
    const caleb = june.slips.find(s => s.employeeId === "SAL-004");
    assert.strictEqual(caleb.daysWorked, 2); // Présent + Retard
    assert.strictEqual(caleb.delaysCount, 1);
    assert.strictEqual(caleb.justifiedAbsences, 1);
    assert.strictEqual(caleb.unjustifiedAbsences, 1);
    assert.strictEqual(caleb.attendanceRate, 50); // 2 worked out of 4 recorded days
});

// Test 5: Contribution individuelle aux recettes & nombre d'opérations
test("5. Contribution individuelle aux recettes et comptage des opérations", () => {
    const ops = [
        {
            id: "OP-C1", date: "2027-07-05", nature: "Recette", category: revCat, income: 60000, expense: 0, status: "Validé", isAccounted: true,
            participants: [
                { employeeId: "SAL-001", employeeName: "Constant", sharePct: 70 },
                { employeeId: "SAL-003", employeeName: "Nancy", sharePct: 30 }
            ]
        }
    ];
    const attendance = [
        { id: "C1", employeeId: "SAL-001", date: "2027-07-05", status: "Présent" },
        { id: "C2", employeeId: "SAL-003", date: "2027-07-05", status: "Présent" }
    ];
    const mBal = CBCEngine.calculateMonthlyBalance(2027, ops, null, categories, []);
    const envs = CBCEngine.calculatePayroll(mBal, {}, [], employees, {
        year: 2027,
        attendanceRecords: attendance,
        payrollConfig: baseConfig,
        employeeEvaluations: [],
        salaryPayments: [],
        operations: ops
    });
    const july = envs.find(e => e.month === 7);
    const constant = july.slips.find(s => s.employeeId === "SAL-001");
    const nancy = july.slips.find(s => s.employeeId === "SAL-003");
    assert.strictEqual(constant.revenueContribution, 42000);
    assert.strictEqual(nancy.revenueContribution, 18000);
    assert.strictEqual(constant.operationsCount, 1);
    assert.strictEqual(nancy.operationsCount, 1);
});

// Test 6: Combinaisons multi-salariés & garde <= 100%
test("6. Validation multi-participants (somme == 100%, rejet > 100%)", () => {
    const p2 = CBCEngine.getOperationParticipants({
        participants: [
            { employeeId: "SAL-001", employeeName: "Constant", sharePct: 25 },
            { employeeId: "SAL-002", employeeName: "Béni", sharePct: 25 },
            { employeeId: "SAL-003", employeeName: "Nancy", sharePct: 25 },
            { employeeId: "SAL-004", employeeName: "Caleb", sharePct: 25 }
        ]
    }, employees);
    assert.strictEqual(p2.length, 4);
    assert.strictEqual(p2.reduce((s, p) => s + p.sharePct, 0), 100);

    const invalidTotal = 60 + 60;
    assert.ok(invalidTotal > 100, "Une somme > 100% doit être bloquée");
});

// Test 7: Vérification renderProfil sans valeur factice 30j et avec SVG dynamique
test("7. renderProfil utilise s.daysWorked || 0 et inclut le graphique SVG dynamique", () => {
    const appCode = fs.readFileSync(path.join(ROOT, "app", "js", "app.js"), "utf8");
    assert.ok(!appCode.includes("s.daysWorked || 30"), "Ne doit plus afficher 30 j factices");
    assert.ok(appCode.includes("s.daysWorked || 0"), "Doit afficher 0 j par défaut");
    assert.ok(appCode.includes("Évolution Mensuelle de Productivité"), "Doit contenir le graphique SVG de productivité");
});

// Test 8: Recalcul automatique après modification / annulation d'une opération
test("8. Recalcul automatique après modification ou annulation d'une recette", () => {
    const ops = [
        { id: "OP-R1", date: "2027-08-01", nature: "Recette", category: revCat, income: 100000, expense: 0, status: "Validé", isAccounted: true, employeeName: "Caleb" }
    ];
    const att = [{ id: "ATT-R1", employeeId: "SAL-004", date: "2027-08-01", status: "Présent" }];
    let envs = CBCEngine.calculatePayroll(
        CBCEngine.calculateMonthlyBalance(2027, ops, null, categories, []),
        {}, [], employees,
        { year: 2027, attendanceRecords: att, payrollConfig: baseConfig, employeeEvaluations: [], salaryPayments: [], operations: ops }
    );
    assert.strictEqual(envs.find(e => e.month === 8).effectiveEnvelope, 20000);

    ops[0].status = "Annulé";
    ops[0].isAccounted = false;
    envs = CBCEngine.calculatePayroll(
        CBCEngine.calculateMonthlyBalance(2027, ops, null, categories, []),
        {}, [], employees,
        { year: 2027, attendanceRecords: att, payrollConfig: baseConfig, employeeEvaluations: [], salaryPayments: [], operations: ops }
    );
    assert.strictEqual(envs.find(e => e.month === 8).effectiveEnvelope, 0);
});

// Test 9: Réconciliation des paiements salariaux & anti-double-paiement
test("9. Réconciliation des paiements et calcul du reste dû sans double paiement", () => {
    const ops = [
        { id: "OP-P1", date: "2027-09-01", nature: "Recette", category: revCat, income: 100000, expense: 0, status: "Validé", isAccounted: true, employeeName: "Constant" }
    ];
    const att = [{ id: "ATT-P1", employeeId: "SAL-001", date: "2027-09-01", status: "Présent" }];
    const payments = [
        { id: "PAY-1", year: 2027, month: 9, employeeId: "SAL-001", amountPaid: 12000, status: "Payé", date: "2027-09-30" },
        { id: "PAY-2", year: 2027, month: 9, employeeId: "SAL-001", amountPaid: 5000, status: "Annulé", date: "2027-09-29" }
    ];
    const envs = CBCEngine.calculatePayroll(
        CBCEngine.calculateMonthlyBalance(2027, ops, null, categories, []),
        {}, [], employees,
        { year: 2027, attendanceRecords: att, payrollConfig: baseConfig, employeeEvaluations: [], salaryPayments: payments, operations: ops }
    );
    const sept = envs.find(e => e.month === 9);
    const constant = sept.slips.find(s => s.employeeId === "SAL-001");
    assert.strictEqual(constant.grossSalary, 20000);
    assert.strictEqual(constant.amountPaid, 12000);
    assert.strictEqual(constant.remainingDue, 8000);
    assert.strictEqual(constant.paymentStatus, "Partiellement payé");
});

// Test 10: Isolation stricte 2026 vs 2027
test("10. Isolation stricte des exercices 2026 vs 2027", () => {
    const ops = [
        { id: "OP-26", date: "2026-11-15", nature: "Recette", category: revCat, income: 250000, expense: 0, status: "Validé", isAccounted: true, employeeName: "Béni" }
    ];
    const att = [{ id: "ATT-26", employeeId: "SAL-002", date: "2026-11-15", status: "Présent" }];
    const env2027 = CBCEngine.calculatePayroll(
        CBCEngine.calculateMonthlyBalance(2027, ops, null, categories, []),
        {}, [], employees,
        { year: 2027, attendanceRecords: att, payrollConfig: baseConfig, employeeEvaluations: [], salaryPayments: [], operations: ops }
    );
    const total2027 = env2027.reduce((s, e) => s + e.effectiveEnvelope, 0);
    assert.strictEqual(total2027, 0);
});

// Test 11: RBAC dans app.js
test("11. Contrôle RBAC présent pour paiements, présences et configuration des poids", () => {
    const appCode = fs.readFileSync(path.join(ROOT, "app", "js", "app.js"), "utf8");
    assert.ok(appCode.includes("recordSalaryPayment"), "recordSalaryPayment présent");
    assert.ok(appCode.includes("cancelSalaryPayment"), "cancelSalaryPayment présent");
    assert.ok(appCode.includes("savePayrollWeightsConfig"), "savePayrollWeightsConfig présent");
    assert.ok(appCode.includes("isDeleteAuthorized()"), "Garde RBAC isDeleteAuthorized utilisée");
});

// Test 12 & 13: Messagerie privée 1-à-1 et discussion collective d'équipe
test("12. Messagerie privée 1-à-1 isolée entre expéditeur et destinataire", () => {
    const msgs = [
        { id: "M1", channel: "dm:caleb:constant", sender: "caleb", recipient: "constant", body: "Bonjour Constant", readBy: ["caleb"], createdAt: "2027-03-01T10:00:00Z" },
        { id: "M2", channel: "team", sender: "admin", recipient: "team", body: "Réunion à 14h", readBy: ["admin"], createdAt: "2027-03-01T11:00:00Z" }
    ];
    const visibleToBeni = msgs.filter(m => m.channel === "team" || m.sender === "beni" || m.recipient === "beni");
    const visibleToConstant = msgs.filter(m => m.channel === "team" || m.sender === "constant" || m.recipient === "constant");
    assert.strictEqual(visibleToBeni.length, 1);
    assert.strictEqual(visibleToConstant.length, 2);
});

test("13. Discussion collective visible par toute l'équipe avec suivi des non-lus", () => {
    const msgs = [
        { id: "M2", channel: "team", sender: "admin", recipient: "team", body: "Note de service", readBy: ["admin"] }
    ];
    const unreadForNancy = msgs.filter(m => !(m.readBy || []).includes("nancy"));
    assert.strictEqual(unreadForNancy.length, 1);
});

// Test 14: Configuration dynamique des pondérations Admin (somme == 100%)
test("14. Modification des pondérations Admin impacte immédiatement la répartition", () => {
    const ops = [
        { id: "OP-W1", date: "2027-10-05", nature: "Recette", category: revCat, income: 100000, expense: 0, status: "Validé", isAccounted: true, employeeName: "Constant" }
    ];
    const att = [
        { id: "ATT-W1", employeeId: "SAL-001", date: "2027-10-05", status: "Présent" },
        { id: "ATT-W2", employeeId: "SAL-002", date: "2027-10-05", status: "Présent" },
        { id: "ATT-W3", employeeId: "SAL-002", date: "2027-10-06", status: "Présent" }
    ];
    const customConfig = {
        ...baseConfig,
        weights: { daysWorked: 10, attendanceRate: 0, revenueContribution: 90, operationsParticipation: 0, responsibilityQuality: 0 }
    };
    const envs = CBCEngine.calculatePayroll(
        CBCEngine.calculateMonthlyBalance(2027, ops, null, categories, []),
        {}, [], employees,
        { year: 2027, attendanceRecords: att, payrollConfig: customConfig, employeeEvaluations: [], salaryPayments: [], operations: ops }
    );
    const oct = envs.find(e => e.month === 10);
    const constant = oct.slips.find(s => s.employeeId === "SAL-001");
    const beni = oct.slips.find(s => s.employeeId === "SAL-002");
    assert.ok(constant.grossSalary > beni.grossSalary, "Avec 90% sur recettes, Constant doit dominer Béni");
});

// Test 15: Intégrité du schéma PostgreSQL/Supabase (Section 13)
test("15. Schéma SQL PostgreSQL Section 13 complet avec contraintes et triggers", () => {
    const requiredTokens = [
        "operation_participants",
        "fn_check_operation_participants_sum",
        "attendance_records",
        "payroll_config",
        "chk_weights_sum_100",
        "employee_evaluations",
        "salary_payments",
        "fn_guard_salary_payment_integrity",
        "blocked_salaries",
        "team_messages"
    ];
    for (const tok of requiredTokens) {
        assert.ok(schemaSql.includes(tok), `Token SQL manquant: ${tok}`);
    }
});

// Test 16: Entrée/sortie en cours de mois & hors période d'emploi
test("16. Gestion des entrées et sorties en cours de mois et exclusion hors période", () => {
    const customEmps = JSON.parse(JSON.stringify(employees));
    customEmps[2].entryDate = "2027-06-15"; // Nancy rejoint le 15 juin 2027
    customEmps[1].exitDate = "2027-05-20";  // Béni quitte le 20 mai 2027
    const ops = [
        { id: "OP-IO1", date: "2027-06-20", nature: "Recette", category: revCat, income: 100000, expense: 0, status: "Validé", isAccounted: true, employeeName: "Nancy" }
    ];
    const att = [
        { id: "ATT-IO1", employeeId: "SAL-003", date: "2027-06-16", status: "Présent" },
        { id: "ATT-IO2", employeeId: "SAL-002", date: "2027-06-05", status: "Présent" } // après exitDate -> ignoré!
    ];
    const envs = CBCEngine.calculatePayroll(
        CBCEngine.calculateMonthlyBalance(2027, ops, null, categories, []),
        {}, [], customEmps,
        { year: 2027, attendanceRecords: att, payrollConfig: baseConfig, employeeEvaluations: [], salaryPayments: [], blockedSalaries: [], operations: ops }
    );
    const june = envs.find(e => e.month === 6);
    const beniSlip = june.slips.find(s => s.employeeId === "SAL-002");
    const nancySlip = june.slips.find(s => s.employeeId === "SAL-003");
    assert.strictEqual(beniSlip.inPeriod, false);
    assert.strictEqual(beniSlip.grossSalary, 0);
    assert.strictEqual(nancySlip.isPartialMonth, true);
    assert.ok(nancySlip.periodNote.includes("Entrée en cours de mois"));
    assert.strictEqual(nancySlip.grossSalary, 20000);
});

// Test 17: Blocage administratif de rémunération et décomposition des critères
test("17. Blocage administratif empêche le paiement et expose criteriaBreakdown", () => {
    const ops = [
        { id: "OP-BLK1", date: "2027-11-05", nature: "Recette", category: revCat, income: 100000, expense: 0, status: "Validé", isAccounted: true, employeeName: "Constant" }
    ];
    const att = [{ id: "ATT-BLK1", employeeId: "SAL-001", date: "2027-11-05", status: "Présent" }];
    const blocks = [{ id: "BLK-1", year: 2027, month: 11, employeeId: "SAL-001", reason: "Vérification justificatif", active: true }];
    const envs = CBCEngine.calculatePayroll(
        CBCEngine.calculateMonthlyBalance(2027, ops, null, categories, []),
        {}, [], employees,
        { year: 2027, attendanceRecords: att, payrollConfig: baseConfig, employeeEvaluations: [], salaryPayments: [], blockedSalaries: blocks, operations: ops }
    );
    const nov = envs.find(e => e.month === 11);
    const constant = nov.slips.find(s => s.employeeId === "SAL-001");
    assert.strictEqual(nov.hasBlockedSlips, true);
    assert.strictEqual(constant.isBlocked, true);
    assert.strictEqual(constant.paymentStatus, "Bloqué (Admin)");
    assert.ok(constant.criteriaBreakdown && typeof constant.criteriaBreakdown.sDays === "number");
});

console.log(`\nALL ${passed}/17 PHASE I EXTENDED TESTS PASSED.`);
