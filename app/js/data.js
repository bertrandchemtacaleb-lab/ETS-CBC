/**
 * PROJET ETS CBC : APPLICATION DE GESTION PROFESSIONNELLE
 * BASE DE DONNÉES INITIALE ET CONSTANTES OFFICIELLES
 * Conforme au classeur de référence officiel : CBC_Gestion_etape4.xlsx
 */

const CBC_DATA = {
    // 1. Informations Officielles de l'Entreprise (Stricte conformité)
    company: {
        officialName: "ETS CBC",
        legalForm: "Entreprise Individuelle / Établissement",
        address: "Bélabo, en face coordination CAMRAIL",
        phones: ["+237 696075660", "+237 654046792"],
        emails: ["bertrandchemtacaleb@gmail.com", "deskc59@gmail.com"],
        rccm: "",
        niu: "",
        currency: "FCFA",
        payrollEnvelopeRate: 0.20, // 20% du solde d'exploitation éligible
        vatRate: 0.00,              // 0% par défaut
        minMonthsForForecast: 6,
        alertThresholds: {
            revenueDrop: 0.30,       // -30%
            expenseHike: 0.30,       // +30%
            consecutiveNegativeMonths: 2,
            debtToAvgRevenueRatio: 1.00
        }
    },

    // 2. Exercices Financiers
    fiscalYears: [
        {
            year: 2026,
            status: "open",
            registerStartDate: "2026-01-01",
            historicalRevenue: 0,
            historicalExpense: 0,
            historicalBalance: 0,
            openingCash: null // Trésorerie non suivie par défaut
        },
        {
            year: 2027,
            status: "open",
            registerStartDate: "2027-01-01",
            historicalRevenue: 0,
            historicalExpense: 0,
            historicalBalance: 0,
            openingCash: null
        }
    ],

    // 3. Catégories d'Exploitation Centralisées (Toutes Catégories Actives)
    categories: [
        // REVENUS HISTORIQUES CERTIFIÉS EXCEL (Comptés dans le CA sauf "Autres revenus")
        { id: "CAT-REC-01", name: "Photocopies/impressions ", type: "Recette", group: null, inCA: true, displayOrder: 1, active: true },
        { id: "CAT-REC-02", name: "Plastifications", type: "Recette", group: null, inCA: true, displayOrder: 2, active: true },
        { id: "CAT-REC-03", name: "Saisies", type: "Recette", group: null, inCA: true, displayOrder: 3, active: true },
        { id: "CAT-REC-04", name: "Ventes fournitures de bureau", type: "Recette", group: null, inCA: true, displayOrder: 4, active: true },
        { id: "CAT-REC-05", name: "Formations", type: "Recette", group: null, inCA: true, displayOrder: 5, active: true },
        { id: "CAT-REC-06", name: "Autres revenus", type: "Recette", group: null, inCA: false, displayOrder: 6, active: true },

        // NOUVEAUX PÔLES D'ACTIVITÉS ET FACTURATION ETS CBC (Section 3 & 4)
        { id: "CAT-REC-07", name: "Prestations de services", type: "Recette", group: null, inCA: true, displayOrder: 7, active: true },
        { id: "CAT-REC-08", name: "Travaux d'impression", type: "Recette", group: null, inCA: true, displayOrder: 8, active: true },
        { id: "CAT-REC-09", name: "Photocopies", type: "Recette", group: null, inCA: true, displayOrder: 9, active: true },
        { id: "CAT-REC-10", name: "Saisie et traitement de documents", type: "Recette", group: null, inCA: true, displayOrder: 10, active: true },
        { id: "CAT-REC-11", name: "Travaux informatiques", type: "Recette", group: null, inCA: true, displayOrder: 11, active: true },
        { id: "CAT-REC-12", name: "Vente de fournitures", type: "Recette", group: null, inCA: true, displayOrder: 12, active: true },
        { id: "CAT-REC-13", name: "Achat et revente de fournitures", type: "Recette", group: null, inCA: true, displayOrder: 13, active: true },
        { id: "CAT-REC-14", name: "Fournitures de bureau", type: "Recette", group: null, inCA: true, displayOrder: 14, active: true },
        { id: "CAT-REC-15", name: "Prestations diverses", type: "Recette", group: null, inCA: true, displayOrder: 15, active: true },
        { id: "CAT-REC-16", name: "Autres services proposés", type: "Recette", group: null, inCA: true, displayOrder: 16, active: true },

        // DÉPENSES VARIABLES
        { id: "CAT-DEP-01", name: "Entretiens machines", type: "Dépense", group: "Variable", inCA: false, displayOrder: 17, active: true },
        { id: "CAT-DEP-02", name: "Achats formats", type: "Dépense", group: "Variable", inCA: false, displayOrder: 18, active: true },
        { id: "CAT-DEP-03", name: "Achats carburants", type: "Dépense", group: "Variable", inCA: false, displayOrder: 19, active: true },
        { id: "CAT-DEP-04", name: "Videnge generateur", type: "Dépense", group: "Variable", inCA: false, displayOrder: 20, active: true },
        { id: "CAT-DEP-05", name: "Achats encres pour imprimantes", type: "Dépense", group: "Variable", inCA: false, displayOrder: 21, active: true },
        { id: "CAT-DEP-06", name: "Impôts", type: "Dépense", group: "Variable", inCA: false, displayOrder: 22, active: true },
        { id: "CAT-DEP-07", name: "Achats accessoirs pour bureau", type: "Dépense", group: "Variable", inCA: false, displayOrder: 23, active: true },
        { id: "CAT-DEP-08", name: "Depenses imprevues", type: "Dépense", group: "Variable", inCA: false, displayOrder: 24, active: true },

        // DÉPENSES FIXES
        { id: "CAT-DEP-09", name: "électricite", type: "Dépense", group: "Fixe", inCA: false, displayOrder: 25, active: true },
        { id: "CAT-DEP-10", name: "Internet", type: "Dépense", group: "Fixe", inCA: false, displayOrder: 26, active: true },
        { id: "CAT-DEP-11", name: "Salaire employés", type: "Dépense", group: "Fixe", inCA: false, displayOrder: 27, active: true },
        { id: "CAT-DEP-12", name: "Charge sociale", type: "Dépense", group: "Fixe", inCA: false, displayOrder: 28, active: true }
    ],

    // 4. Salariés Actifs de l'Entreprise (4 collaborateurs réels ETS CBC)
    employees: [
        { id: "SAL-001", fullName: "Constant", role: "Opérateur principal", responsibilities: "Reprographie, photocopies, tirages et suivi caisse opérationnelle", skills: "Reprographie, Bureautique, Maintenance copieur, Service client", hireDate: "2026-01-01", entryDate: "2026-01-01", exitDate: null, status: "Actif", phone: "+237 600000001", email: "constant@cbc.cm" },
        { id: "SAL-002", fullName: "Béni", role: "Opérateur bureautique", responsibilities: "Traitement de texte, saisie, mises en page et travaux informatiques", skills: "Traitement de texte, Saisie rapide, Infographie, Bureautique", hireDate: "2026-01-01", entryDate: "2026-01-01", exitDate: null, status: "Actif", phone: "+237 600000002", email: "beni@cbc.cm" },
        { id: "SAL-003", fullName: "Nancy", role: "Secrétaire bureautique", responsibilities: "Accueil clientèle, facturation, plastification et suivi administratif", skills: "Secrétariat, Facturation, Accueil client, Classement", hireDate: "2026-01-01", entryDate: "2026-01-01", exitDate: null, status: "Actif", phone: "+237 600000003", email: "nancy@cbc.cm" },
        { id: "SAL-004", fullName: "Caleb", role: "Gérant / Opérateur", responsibilities: "Direction générale, supervision financière, opérations et validation", skills: "Direction, Comptabilité, Gestion d'entreprise, Informatique", hireDate: "2026-01-01", entryDate: "2026-01-01", exitDate: null, status: "Actif", phone: "+237 600000004", email: "bertrandchemtacaleb@gmail.com" }
    ],

    // 5. Historique du Bilan 2026 (Parité stricte avec Bilan financier)
    // Structure : [Mois 1..12] avec valeurs figées pour Jan, Fév, Sep, Oct
    historical2026: {
        // REVENUS (Initialisés à 0 pour tous les 12 mois)
        "Photocopies/impressions ": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        "Plastifications": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        "Saisies": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        "Ventes fournitures de bureau": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        "Formations": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        "Autres revenus": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],

        // DÉPENSES VARIABLES
        "Entretiens machines": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        "Achats formats": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        "Achats carburants": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        "Videnge generateur": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        "Achats encres pour imprimantes": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        "Impôts": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        "Achats accessoirs pour bureau": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        "Depenses imprevues": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],

        // DÉPENSES FIXES
        "électricite": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        "Internet": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        "Salaire employés": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        "Charge sociale": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],

        // Paramètres historiques de Paie
        historicalSalariesPaid: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    },

    // 6. Dettes et Créances Initiales (Vierge)
    debts: [],

    // 7. Remboursements de Dettes
    repayments: [],

    // 8. Documents de Facturation (FAC, FOU, REC, BUL...)
    documents: [],

    // 9. Lignes d'Articles / Prestations des Documents
    documentLines: [],

    // 10. Registre Journalier des Opérations (Saisies réelles)
    operations: [],

    // 11. Clôtures et Enveloppes de Paie (Enregistrements mensuels)
    payrollClosures: {
        2026: {},
        2027: {}
    },

    // 12. Données de Paie détaillée par salarié (Jours travaillés, avances...)
    payrollEmployeeRecords: [],

    // 12b. Suivi Quotidien des Présences, Absences & Retards (sans doublon journalier)
    attendanceRecords: [],

    // 12c. Configuration de Répartition Salariale 20% (Validée par l'Administrateur, Somme = 100%)
    payrollConfig: {
        envelopeRate: 0.20,
        envelopeBasis: "collected_eligible_revenue", // Option A : Revenu admissible encaissé
        weights: {
            daysWorked: 50,               // A. Jours réellement travaillés (50%)
            attendanceRate: 10,           // B. Taux de présence mensuel (10%)
            revenueContribution: 20,      // C + G. Contribution réelle aux revenus encaissés (20%)
            operationsParticipation: 10,  // D. Participation aux opérations (10%)
            responsibilityQuality: 10     // E + F + H. Responsabilités, Qualité & Indicateurs admin (10%)
        },
        weightsValidated: true,
        requireAdminValidationForIncomplete: true,
        allowEmployeePrivateMessages: true
    },

    // 12d. Évaluations & Indicateurs Objectifs Validés par l'Administrateur (par exercice/mois/salarié)
    employeeEvaluations: [],

    // 12e. Historique Structuré & Sécurisé des Paiements Salariaux (anti-double paiement)
    salaryPayments: [],

    // 12e-bis. Blocages Administratifs de Rémunération (anomalies / données incomplètes)
    blockedSalaries: [],

    // 12f. Messagerie Interne Synchronisée (Conversations Individuelles & Discussion Collective)
    teamMessages: [],

    // 13. Utilisateurs, Rôles et Autorisations (Super Admin & Collaborateurs)
    users: [
        {
            id: "USR-01",
            username: "admin",
            fullName: "Bertrand Chemta Caleb",
            role: "Super Administrateur",
            title: "Directeur Général / Propriétaire",
            phone: "+237 696075660",
            phone2: "+237 654046792",
            email: "bertrandchemtacaleb@gmail.com",
            pin: "2026",
            password: "caleb",
            active: true,
            createdAt: "2026-01-01",
            lastLogin: "2026-11-22 15:45",
            canManageUsers: true,
            canExportData: true,
            canEditFinances: true
        },
        {
            id: "USR-02",
            username: "constant",
            fullName: "Constant",
            role: "Opérateur principal",
            title: "Opérateur reprographie & tirages",
            phone: "+237 600000001",
            email: "constant@cbc.cm",
            pin: "1111",
            active: true,
            createdAt: "2026-01-01",
            lastLogin: "2026-11-22 14:10",
            canManageUsers: false,
            canExportData: false,
            canEditFinances: true
        },
        {
            id: "USR-03",
            username: "beni",
            fullName: "Béni",
            role: "Opérateur bureautique",
            title: "Opérateur traitement de texte & saisie",
            phone: "+237 600000002",
            email: "beni@cbc.cm",
            pin: "2222",
            active: true,
            createdAt: "2026-01-01",
            lastLogin: "2026-11-21 17:30",
            canManageUsers: false,
            canExportData: false,
            canEditFinances: true
        },
        {
            id: "USR-04",
            username: "nancy",
            fullName: "Nancy",
            role: "Secrétaire bureautique",
            title: "Secrétariat, facturation & accueil",
            phone: "+237 600000003",
            email: "nancy@cbc.cm",
            pin: "3333",
            active: true,
            createdAt: "2026-01-01",
            lastLogin: "2026-11-22 11:20",
            canManageUsers: false,
            canExportData: false,
            canEditFinances: true
        }
    ],

    // 14. Messagerie & Notifications Internes aux Salariés (Section 5)
    employeeNotifications: [
        {
            id: "NOTIF-0001",
            date: "2026-11-22 08:30",
            sender: "Bertrand Chemta Caleb (DG)",
            recipient: "Tous les collaborateurs",
            subject: "Consignes d'exploitation v2.5.0",
            message: "Rappel : chaque encaissement client sur facture ou comptoir doit être validé avec sa référence exacte.",
            read: true,
            priority: "Normale"
        },
        {
            id: "NOTIF-0002",
            date: "2026-11-22 10:15",
            sender: "Bertrand Chemta Caleb (DG)",
            recipient: "Constant",
            subject: "Contrôle maintenance copieur Canon",
            message: "Prévoir le relevé des compteurs de tirages en fin de journée pour la clôture comptable.",
            read: false,
            priority: "Importante"
        }
    ],

    // 15. Paramètres Personnalisables de l'Application (Section 6)
    settings: {
        theme: "light",
        font: "jakarta",
        accent: "blue",
        tableDensity: "normal",
        invoicePrefix: "FAC-",
        autoComptabiliseInvoiceAcompte: true,
        superAdminPin: "2026"
    },

    // 16. Journal d'Audit Système
    auditLogs: [
        {
            id: "LOG-0001",
            timestamp: "2026-11-18 08:00:00",
            username: "admin",
            action: "INITIALISATION",
            table: "company_settings",
            recordId: "ETS-CBC",
            notes: "Initialisation du socle logiciel ETS CBC à partir du classeur Excel de référence."
        }
    ],
    // 17. Marqueur d'assainissement officiel 2026/2027
    _sanitized_2026_2027_v1: true
};

// Export global pour navigateur ou Node
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CBC_DATA;
}
