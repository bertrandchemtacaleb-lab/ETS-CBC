/**
 * PROJET ETS CBC : MODÈLES DE DONNÉES ET TYPES TYPESCRIPT
 */

export type OperationNature = 'Recette' | 'Dépense';
export type OperationStatus = 'Brouillon' | 'Validé' | 'Annulé';
export type PaymentMethod = 'Espèces' | 'Orange Money' | 'Mobile money' | 'Virement bancaire' | 'Chèque' | 'Retenue sur salaire';
export type ExpenseGroup = 'Variable' | 'Fixe' | null;

export interface CompanySettings {
    companyName: string;
    address: string;
    phones: string[];
    emails: string[];
    rccm?: string;
    niu?: string;
    currency: string;
    payrollEnvelopeRate: number;
    vatRate: number;
    minMonthsForForecast: number;
    alertThresholds: {
        revenueDrop: number;
        expenseHike: number;
        consecutiveNegativeMonths: number;
        debtToAvgRevenueRatio: number;
    };
}

export interface FiscalYear {
    id: string;
    year: number;
    status: 'open' | 'closed' | 'archived';
    openingCash: number | null;
    historicalRevenue: number;
    historicalExpense: number;
    registerStartDate: string;
}

export interface Category {
    id: string;
    name: string;
    type: OperationNature;
    group: ExpenseGroup;
    inCA: boolean;
    displayOrder: number;
}

export interface Employee {
    id: string;
    fullName: string;
    role: string;
    responsibilities?: string;
    skills?: string;
    hireDate: string;
    entryDate?: string;
    exitDate?: string | null;
    status: 'Actif' | 'Inactif' | 'ACTIF' | 'NON ACTIF';
    phone?: string;
    email?: string;
}

export interface OperationParticipant {
    employeeId: string;
    employeeName: string;
    sharePct: number;
}

export interface Operation {
    id: string;
    fiscalYearId?: string;
    date: string;
    employeeName?: string;
    employeeId?: string;
    participants?: OperationParticipant[];
    category: string;
    nature: OperationNature;
    designation: string;
    quantity?: number;
    unitPrice?: number;
    income: number;
    expense: number;
    paymentMethod: PaymentMethod;
    proofReference?: string;
    observation?: string;
    status: OperationStatus;
    correctedOpId?: string | null;
    controlStatus: string;
    isAccounted: boolean;
}

export interface AttendanceRecord {
    id: string;
    year: number;
    month: number;
    date: string;
    employeeId: string;
    employeeName: string;
    status: 'Présent' | 'Retard' | 'Absent justifié' | 'Absent non justifié';
    delayMinutes: number;
    justification?: string;
    workedUnits: number;
    updatedBy: string;
    updatedAt: string;
}

export interface PayrollConfig {
    envelopeRate: number;
    envelopeBasis: 'collected_eligible_revenue' | 'net_operating_balance';
    weights: {
        daysWorked: number;
        attendanceRate: number;
        revenueContribution: number;
        operationsParticipation: number;
        responsibilityQuality: number;
    };
    weightsValidated: boolean;
    requireAdminValidationForIncomplete: boolean;
    allowEmployeePrivateMessages?: boolean;
}

export interface EmployeeEvaluation {
    year: number;
    month: number;
    employeeId: string;
    employeeName: string;
    responsibilityScore: number;
    qualityScore: number;
    notes?: string;
    validatedBy: string;
    validatedAt: string;
}

export type SalaryPaymentStatus =
    | 'En attente de calcul'
    | 'Calculé'
    | 'En attente de validation'
    | 'Validé'
    | 'Partiellement payé'
    | 'Payé'
    | 'Annulé'
    | 'Bloqué (Admin)';

export interface SalaryPayment {
    id: string;
    year: number;
    month: number;
    monthName: string;
    employeeId: string;
    employeeName: string;
    calculatedAmount: number;
    amountPaid: number;
    paymentDate: string;
    paymentMethod: PaymentMethod;
    transactionRef?: string;
    status: SalaryPaymentStatus;
    validatedBy?: string;
    validatedAt?: string;
    auditNotes?: string;
}

export interface BlockedSalary {
    id: string;
    year: number;
    month: number;
    employeeId: string;
    employeeName: string;
    reason: string;
    active: boolean;
    blockedBy: string;
    blockedAt: string;
    resolvedBy?: string | null;
    resolvedAt?: string | null;
}

export interface TeamMessage {
    id: string;
    channelType: 'team' | 'direct' | 'directive';
    senderUsername: string;
    senderName: string;
    recipientUsername?: string | null;
    body: string;
    readBy: string[];
    createdAt: string;
}

export interface PayrollEnvelope {
    year: number;
    month: number;
    monthName: string;
    eligibleBalance: number;
    rate: number;
    theoreticalEnvelope: number;
    isClosed: boolean;
    frozenEnvelope: number | null;
    effectiveEnvelope: number;
    historicalSalary: number;
    totalAttributed: number;
    remainingAmount: number;
    alertStatus: string;
    isIncomplete?: boolean;
    weightsValid?: boolean;
    totalDays: number;
    slips: PayrollSlip[];
}

export interface PayrollSlip {
    employeeId: string;
    employeeName: string;
    role?: string;
    daysWorked: number;
    attendanceRate: number;
    justifiedAbsences: number;
    unjustifiedAbsences: number;
    delaysCount: number;
    revenueContribution: number;
    operationsCount: number;
    qualityScore: number;
    criteriaBreakdown?: {
        sDays: number;
        sAtt: number;
        sRev: number;
        sOps: number;
        sQual: number;
        weightedTotal: number;
    };
    weightedScore: number;
    sharePct: number;
    isPartialMonth?: boolean;
    inPeriod?: boolean;
    periodNote?: string;
    isBlocked?: boolean;
    blockReason?: string;
    advancesDeducted: number;
    otherDeductions: number;
    grossSalary: number;
    netSalary: number;
    amountPaid: number;
    remainingDue: number;
    paymentStatus: string;
}

export interface Debt {
    id: string;
    fiscalYear: number;
    date: string;
    type: string;
    thirdParty: string;
    employeeId?: string | null;
    initialAmount: number;
    repaidAmount: number;
    remainingBalance: number;
    dueDate?: string;
    status: string;
    proof?: string;
    observations?: string;
}

export interface DocumentLine {
    designation: string;
    quantity: number;
    unitPrice: number;
    total: number;
}

export interface Document {
    id: string;
    type: string;
    issueDate: string;
    recipientName: string;
    relatedReference?: string;
    totalHt: number;
    vatRate: number;
    vatAmount: number;
    totalTtc: number;
    amountPaid: number;
    remainingBalance: number;
    paymentMethod?: string;
    validationStatus: 'Brouillon' | 'Validé' | 'Annulé';
    status: 'En attente' | 'Partiellement payé' | 'Payé' | 'Annulé';
    dueDate?: string;
    lines: DocumentLine[];
}

export interface FinancialAlert {
    id: string;
    name: string;
    level: 'Rouge' | 'Orange' | 'Vert';
    cause: string;
    period: string;
    action: string;
    family: 'Financier' | 'Qualité' | 'Personnel';
    sortKey: number;
    rowId: number;
}
