/**
 * PROJET ETS CBC : MOTEUR FINANCIER TYPESCRIPT
 */

import { Category, Operation, Employee, PayrollEnvelope, Debt, Document, FinancialAlert } from '../types';

export const MONTH_NAMES = [
    "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
    "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
];

export function formatCurrency(amount: number | null | undefined): string {
    if (amount === null || amount === undefined || isNaN(amount)) return "0 FCFA";
    const val = Math.round(Number(amount));
    return val.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " FCFA";
}

export function calculateMonthlyBalance(
    year: number,
    operations: Operation[],
    historical: Record<string, number[]> | null,
    categories: Category[]
) {
    const is2026 = (Number(year) === 2026);
    const months = [];
    const totals = {
        revenues: 0,
        variableExpenses: 0,
        fixedExpenses: 0,
        totalExpenses: 0,
        netBalance: 0,
        turnover: 0
    };

    const byCategory: Record<string, { category: Category; monthly: number[]; total: number }> = {};
    categories.forEach(cat => {
        byCategory[cat.name] = {
            category: cat,
            monthly: new Array(12).fill(0),
            total: 0
        };
    });

    if (is2026 && historical) {
        categories.forEach(cat => {
            const histArr = historical[cat.name];
            if (histArr && Array.isArray(histArr)) {
                for (let m = 0; m < 12; m++) {
                    const val = Number(histArr[m]) || 0;
                    byCategory[cat.name].monthly[m] += val;
                    byCategory[cat.name].total += val;
                }
            }
        });
    }

    if (operations && Array.isArray(operations)) {
        operations.forEach(op => {
            if (op.status !== 'Validé' || !op.isAccounted) return;
            const opDate = new Date(op.date);
            if (opDate.getFullYear() !== Number(year)) return;

            const mIdx = opDate.getMonth();
            const catName = op.category;
            if (byCategory[catName]) {
                const amount = (op.nature === 'Recette') ? Number(op.income) : Number(op.expense);
                byCategory[catName].monthly[mIdx] += amount;
                byCategory[catName].total += amount;
            }
        });
    }

    for (let m = 0; m < 12; m++) {
        let revMonth = 0;
        let varMonth = 0;
        let fixMonth = 0;
        let caMonth = 0;

        categories.forEach(cat => {
            const amount = byCategory[cat.name].monthly[m];
            if (cat.type === 'Recette') {
                revMonth += amount;
                if (cat.inCA) caMonth += amount;
            } else if (cat.type === 'Dépense') {
                if (cat.group === 'Variable') varMonth += amount;
                else if (cat.group === 'Fixe') fixMonth += amount;
            }
        });

        const totExpMonth = varMonth + fixMonth;
        const netBalMonth = revMonth - totExpMonth;

        const elec = byCategory['électricite'] ? byCategory['électricite'].monthly[m] : 0;
        const net = byCategory['Internet'] ? byCategory['Internet'].monthly[m] : 0;
        const charge = byCategory['Charge sociale'] ? byCategory['Charge sociale'].monthly[m] : 0;
        const soldeEligible = revMonth - varMonth - elec - net - charge;

        months.push({
            monthIndex: m,
            monthNumber: m + 1,
            monthName: MONTH_NAMES[m],
            revenues: revMonth,
            variableExpenses: varMonth,
            fixedExpenses: fixMonth,
            totalExpenses: totExpMonth,
            netBalance: netBalMonth,
            turnover: caMonth,
            soldeEligible: soldeEligible,
            hasData: (revMonth > 0 || totExpMonth > 0)
        });

        totals.revenues += revMonth;
        totals.variableExpenses += varMonth;
        totals.fixedExpenses += fixMonth;
        totals.totalExpenses += totExpMonth;
        totals.netBalance += netBalMonth;
        totals.turnover += caMonth;
    }

    return { year, months, totals, byCategory };
}
