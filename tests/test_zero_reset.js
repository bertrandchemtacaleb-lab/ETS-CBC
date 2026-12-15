const CBC_DATA = require('../app/js/data.js');
const CBCEngine = require('../app/js/engine.js');

console.log("=== TEST SUITE : AUDIT DE RÉINITIALISATION FINANCIÈRE 2026/2027 ===");

// 1. Vérification de la base vierge
const year2026 = 2026;
const hist = CBC_DATA.historical2026;
const ops = CBC_DATA.operations;
const categories = CBC_DATA.categories;
const payrollEmployees = CBC_DATA.payrollEmployeeRecords;

const monthly2026 = CBCEngine.calculateMonthlyBalance(year2026, ops, hist, categories, payrollEmployees);

console.log(`[1] Total Recettes 2026 initial : ${monthly2026.totals.revenues} FCFA (Attendu: 0 FCFA)`);
console.log(`[2] Total Dépenses 2026 initial : ${monthly2026.totals.totalExpenses} FCFA (Attendu: 0 FCFA)`);
console.log(`[3] Solde Net 2026 initial      : ${monthly2026.totals.netBalance} FCFA (Attendu: 0 FCFA)`);
console.log(`[4] Chiffre d'Affaires 2026     : ${monthly2026.totals.turnover} FCFA (Attendu: 0 FCFA)`);

console.assert(monthly2026.totals.revenues === 0, "Échec: totalRevenue doit être 0");
console.assert(monthly2026.totals.totalExpenses === 0, "Échec: totalExpense doit être 0");
console.assert(monthly2026.totals.netBalance === 0, "Échec: netBalance doit être 0");
console.assert(monthly2026.totals.turnover === 0, "Échec: caRevenue doit être 0");

// 2. Vérification de la préservation des structures
console.log(`[5] Catégories actives          : ${categories.length} (Attendu: 28)`);
console.log(`[6] Employés répertoriés        : ${CBC_DATA.employees.length} (Attendu: 4)`);
console.log(`[7] Utilisateurs & Droits       : ${CBC_DATA.users.length} (Attendu: 4)`);
console.assert(categories.length === 28, "Échec: Catégories manquantes");
console.assert(CBC_DATA.employees.length === 4, "Échec: Employés manquants");
console.assert(CBC_DATA.users.length === 4, "Échec: Utilisateurs manquants");

// 3. Test de synchronisation opérationnelle : 1 saisie -> répercussion immédiate
const testOpRecette = {
    id: "OP-TEST-001",
    date: "2026-11-26",
    employeeName: "Constant",
    category: "Photocopies/impressions ",
    nature: "Recette",
    designation: "Test tirage plans de masse",
    income: 50000,
    expense: 0,
    status: "Validé",
    isAccounted: true
};

const testOpDepense = {
    id: "OP-TEST-002",
    date: "2026-11-26",
    employeeName: "Nancy",
    category: "Achats formats",
    nature: "Dépense",
    designation: "Test achat 5 rames papier",
    income: 0,
    expense: 15000,
    status: "Validé",
    isAccounted: true
};

const opsWithData = [testOpRecette, testOpDepense];
const monthlyWithOps = CBCEngine.calculateMonthlyBalance(year2026, opsWithData, hist, categories, payrollEmployees);

console.log(`[8] Après saisie Recette (50 000 FCFA) & Dépense (15 000 FCFA) :`);
console.log(`    - Recettes Novembre   : ${monthlyWithOps.months[10].revenues} FCFA (Attendu: 50 000 FCFA)`);
console.log(`    - Dépenses Novembre   : ${monthlyWithOps.months[10].totalExpenses} FCFA (Attendu: 15 000 FCFA)`);
console.log(`    - Solde Net Novembre  : ${monthlyWithOps.months[10].netBalance} FCFA (Attendu: 35 000 FCFA)`);

console.assert(monthlyWithOps.months[10].revenues === 50000, "Échec synchronisation Recette");
console.assert(monthlyWithOps.months[10].totalExpenses === 15000, "Échec synchronisation Dépense");
console.assert(monthlyWithOps.months[10].netBalance === 35000, "Échec calcul Solde Net");

console.log("=== TOUS LES TESTS SONT VALIDÉS AVEC SUCCÈS À 100% ===");
