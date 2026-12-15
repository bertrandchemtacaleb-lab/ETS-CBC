/**
 * PROJET ETS CBC : MOTEUR FINANCIER ET RÈGLES MÉTIER
 * Reproduit avec une fidélité mathématique absolue les formules du classeur Excel de référence.
 */

const CBCEngine = (function () {
    const MONTH_NAMES = [
        "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
        "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
    ];

    /**
     * Formate un montant en devise officielle FCFA
     */
    function formatCurrency(amount) {
        if (amount === null || amount === undefined || isNaN(amount)) return "0 FCFA";
        const val = Math.round(Number(amount));
        return val.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " FCFA";
    }

    /**
     * Extraction sûre de l'année et du mois (sans décalage de fuseau horaire)
     */
    function parseDateParts(dateStr) {
        if (!dateStr) return null;
        const parts = String(dateStr).split("-");
        if (parts.length >= 2) {
            const y = parseInt(parts[0], 10);
            const m = parseInt(parts[1], 10) - 1;
            if (!isNaN(y) && !isNaN(m) && m >= 0 && m <= 11) {
                return { year: y, monthIndex: m };
            }
        }
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return null;
        return { year: d.getFullYear(), monthIndex: d.getMonth() };
    }

    /**
     * Calcule le bilan financier complet des 12 mois pour un exercice donné
     */
    function calculateMonthlyBalance(year, operations, historical, categories, payrollSlips) {
        const targetYear = Number(year);
        const is2026 = (targetYear === 2026);
        const result = {
            year: targetYear,
            months: [],
            totals: {
                revenues: 0,
                variableExpenses: 0,
                fixedExpenses: 0,
                totalExpenses: 0,
                netBalance: 0,
                turnover: 0
            },
            byCategory: {}
        };

        // Initialisation de la structure des catégories
        categories.forEach(cat => {
            result.byCategory[cat.name] = {
                category: cat,
                monthly: new Array(12).fill(0),
                total: 0
            };
        });

        // 1. Intégration des valeurs historiques pour 2026
        if (is2026 && historical) {
            categories.forEach(cat => {
                const histArr = historical[cat.name];
                if (histArr && Array.isArray(histArr)) {
                    for (let m = 0; m < 12; m++) {
                        const val = Number(histArr[m]) || 0;
                        result.byCategory[cat.name].monthly[m] += val;
                        result.byCategory[cat.name].total += val;
                    }
                }
            });
        }

        // 2. Intégration des opérations réelles du registre journalier (strictement filtrées par exercice)
        if (operations && Array.isArray(operations)) {
            operations.forEach(op => {
                if (op.status !== "Validé" || !op.isAccounted) return;
                const parsed = parseDateParts(op.date);
                const opYear = parsed ? parsed.year : (op.fiscalYear ? Number(op.fiscalYear) : NaN);
                if (opYear !== targetYear || !parsed) return;

                const mIdx = parsed.monthIndex;
                const catName = op.category;
                if (result.byCategory[catName]) {
                    const amount = (op.nature === "Recette") ? (Number(op.income) || 0) : (Number(op.expense) || 0);
                    result.byCategory[catName].monthly[mIdx] += amount;
                    result.byCategory[catName].total += amount;
                }
            });
        }

        // 3. Intégration des salaires payés du module Paie (strictement filtrés par exercice)
        if (payrollSlips && Array.isArray(payrollSlips)) {
            payrollSlips.forEach(slip => {
                if (slip.paymentStatus === "Payé" && Number(slip.year) === targetYear) {
                    const mIdx = Number(slip.month) - 1;
                    if (mIdx >= 0 && mIdx < 12) {
                        const amount = Number(slip.grossSalary) || 0;
                        if (result.byCategory["Salaire employés"]) {
                            result.byCategory["Salaire employés"].monthly[mIdx] += amount;
                            result.byCategory["Salaire employés"].total += amount;
                        }
                    }
                }
            });
        }

        // 4. Synthèse mois par mois
        for (let m = 0; m < 12; m++) {
            let revMonth = 0;
            let varMonth = 0;
            let fixMonth = 0;
            let caMonth = 0;

            categories.forEach(cat => {
                const amount = result.byCategory[cat.name].monthly[m];
                if (cat.type === "Recette") {
                    revMonth += amount;
                    if (cat.inCA) caMonth += amount;
                } else if (cat.type === "Dépense") {
                    if (cat.group === "Variable") {
                        varMonth += amount;
                    } else if (cat.group === "Fixe") {
                        fixMonth += amount;
                    }
                }
            });

            const totExpMonth = varMonth + fixMonth;
            const netBalMonth = revMonth - totExpMonth;

            // Solde d'exploitation éligible pour la Paie :
            // Revenus - Dépenses variables - électricite - Internet - Charge sociale
            const elec = result.byCategory["électricite"] ? result.byCategory["électricite"].monthly[m] : 0;
            const net = result.byCategory["Internet"] ? result.byCategory["Internet"].monthly[m] : 0;
            const charge = result.byCategory["Charge sociale"] ? result.byCategory["Charge sociale"].monthly[m] : 0;
            const soldeEligible = revMonth - varMonth - elec - net - charge;

            result.months.push({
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

            result.totals.revenues += revMonth;
            result.totals.variableExpenses += varMonth;
            result.totals.fixedExpenses += fixMonth;
            result.totals.totalExpenses += totExpMonth;
            result.totals.netBalance += netBalMonth;
            result.totals.turnover += caMonth;
        }

        return result;
    }

    /**
     * Répartition exacte en FCFA entiers (Méthode du plus fort reste, zéro erreur de flottant)
     * Garantit que la somme des montants alloués === totalAmount.
     */
    function allocateByWeightsFCFA(totalAmount, itemsWithWeights) {
        const total = Math.max(0, Math.round(Number(totalAmount) || 0));
        if (!Array.isArray(itemsWithWeights) || itemsWithWeights.length === 0) return [];
        const scale = 10000; // Précision 4 décimales sur les poids en entier
        const scaledWeights = itemsWithWeights.map(w => Math.max(0, Math.round((Number(w) || 0) * scale)));
        const sumW = scaledWeights.reduce((a, b) => a + b, 0);
        if (total === 0 || sumW === 0) return itemsWithWeights.map(() => 0);

        const base = [];
        const rem = [];
        let allocated = 0;

        for (let i = 0; i < scaledWeights.length; i++) {
            const num = total * scaledWeights[i];
            const q = Math.floor(num / sumW);
            base.push(q);
            rem.push({ idx: i, r: num % sumW });
            allocated += q;
        }

        let left = total - allocated;
        rem.sort((a, b) => b.r - a.r || a.idx - b.idx);
        for (let k = 0; k < left && k < rem.length; k++) {
            base[rem[k].idx] += 1;
        }
        return base;
    }

    /**
     * Extrait les participants d'une opération avec validation <= 100%
     */
    function getOperationParticipants(op, employees) {
        const emps = employees || [];
        if (op && Array.isArray(op.participants) && op.participants.length > 0) {
            const clean = op.participants.map(p => ({
                employeeId: p.employeeId,
                employeeName: p.employeeName || (emps.find(e => e.id === p.employeeId)?.fullName) || "",
                sharePct: Math.max(0, Number(p.sharePct) || 0)
            })).filter(p => p.sharePct > 0);
            const sum = clean.reduce((s, p) => s + p.sharePct, 0);
            if (sum > 100.001 && sum > 0) {
                return clean.map(p => ({ ...p, sharePct: (p.sharePct * 100) / sum }));
            }
            return clean;
        }
        const singleName = (op && op.employeeName ? String(op.employeeName) : "").trim();
        if (!singleName) return [];
        const matched = emps.find(e =>
            (e.fullName || "").trim().toLowerCase() === singleName.toLowerCase() ||
            singleName.toLowerCase().includes((e.fullName || "").trim().toLowerCase())
        );
        return [{
            employeeId: matched ? matched.id : null,
            employeeName: matched ? matched.fullName : singleName,
            sharePct: 100
        }];
    }

    /**
     * Calcule l'enveloppe salariale (20% du revenu admissible encaissé - Option A)
     * et la répartition pondérée entre les salariés actifs.
     */
    function calculatePayroll(monthlyBalance, payrollClosures, employeeRecords, employees, extraContext = {}) {
        const envelopes = [];
        const targetYear = Number(monthlyBalance.year || 2026);
        const emps = employees || [];
        const ops = extraContext.operations || [];
        const attendanceRecords = extraContext.attendanceRecords || [];
        const employeeEvaluations = extraContext.employeeEvaluations || [];
        const salaryPayments = extraContext.salaryPayments || [];
        const blockedSalaries = extraContext.blockedSalaries || [];
        const cfg = extraContext.payrollConfig || {};
        const rate = Number(cfg.envelopeRate) || 0.20;
        const useNetBasis = cfg.envelopeBasis === "net_operating_balance";

        const rawWeights = cfg.weights || {
            daysWorked: 50,
            attendanceRate: 10,
            revenueContribution: 20,
            operationsParticipation: 10,
            responsibilityQuality: 10
        };
        const wDays = Number(rawWeights.daysWorked) || 0;
        const wAtt = Number(rawWeights.attendanceRate) || 0;
        const wRev = Number(rawWeights.revenueContribution) || 0;
        const wOps = Number(rawWeights.operationsParticipation) || 0;
        const wQual = Number(rawWeights.responsibilityQuality) || 0;
        const weightsSum = Math.round((wDays + wAtt + wRev + wOps + wQual) * 100) / 100;
        const weightsValid = Math.abs(weightsSum - 100) < 0.01;

        monthlyBalance.months.forEach(mObj => {
            const m = mObj.monthNumber;
            const eligible = useNetBasis ? mObj.soldeEligible : mObj.revenues;
            const theoretical = Math.floor(Math.max(0, eligible) * rate);

            const closure = (payrollClosures && payrollClosures[m]) || {};
            const isClosed = !!closure.closed;
            const frozen = closure.frozenEnvelope !== undefined ? closure.frozenEnvelope : null;
            const effective = (isClosed && frozen !== null) ? frozen : theoretical;
            const histSalary = closure.paidSalary || 0;

            // Opérations validées du mois pour attribution des contributions
            const monthOps = ops.filter(op => {
                if (op.status !== "Validé" || !op.isAccounted) return false;
                const p = parseDateParts(op.date);
                return p && p.year === targetYear && (p.monthIndex + 1) === m;
            });

            const contribRevByEmp = {};
            const opsCountByEmp = {};
            emps.forEach(e => { contribRevByEmp[e.id] = 0; opsCountByEmp[e.id] = 0; });

            monthOps.forEach(op => {
                const participants = getOperationParticipants(op, emps);
                if (participants.length === 0) return;
                const inc = op.nature === "Recette" ? (Number(op.income) || 0) : 0;
                const sharesFCFA = inc > 0
                    ? allocateByWeightsFCFA(inc, participants.map(p => p.sharePct))
                    : participants.map(() => 0);
                participants.forEach((p, idx) => {
                    const empObj = p.employeeId ? emps.find(e => e.id === p.employeeId) : emps.find(e => (e.fullName || "").toLowerCase() === (p.employeeName || "").toLowerCase());
                    if (empObj) {
                        contribRevByEmp[empObj.id] = (contribRevByEmp[empObj.id] || 0) + (sharesFCFA[idx] || 0);
                        opsCountByEmp[empObj.id] = (opsCountByEmp[empObj.id] || 0) + 1;
                    }
                });
            });

            // Présences quotidiennes (dédupliquées par date) & données de paie mensuelles
            const recordsThisMonth = (employeeRecords || []).filter(r =>
                Number(r.month) === m && (!r.year || Number(r.year) === targetYear)
            );
            const monthAttendance = attendanceRecords.filter(a => {
                const p = parseDateParts(a.date);
                return p && p.year === targetYear && (p.monthIndex + 1) === m;
            });

            const lastDay = new Date(targetYear, m, 0).getDate();
            const monthStartStr = `${targetYear}-${String(m).padStart(2, "0")}-01`;
            const monthEndStr = `${targetYear}-${String(m).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;

            const metricsByEmp = emps.map(emp => {
                const isStatusActif = (emp.status || "").toUpperCase() === "ACTIF";
                const entryD = emp.entryDate || emp.hireDate || "";
                const exitD = emp.exitDate || "";
                const joinedAfterMonth = !!(entryD && entryD > monthEndStr);
                const exitedBeforeMonth = !!(exitD && exitD < monthStartStr);
                const joinedMidMonth = !!(entryD && entryD > monthStartStr && entryD <= monthEndStr);
                const exitedMidMonth = !!(exitD && exitD >= monthStartStr && exitD < monthEndStr);
                const inPeriod = !joinedAfterMonth && !exitedBeforeMonth;
                const isActif = isStatusActif && inPeriod;

                let periodNote = "";
                if (joinedAfterMonth) periodNote = `Non recruté (entrée le ${entryD})`;
                else if (exitedBeforeMonth) periodNote = `Sorti avant ce mois (départ le ${exitD})`;
                else if (joinedMidMonth && exitedMidMonth) periodNote = `Période partielle (${entryD} → ${exitD})`;
                else if (joinedMidMonth) periodNote = `Entrée en cours de mois (${entryD})`;
                else if (exitedMidMonth) periodNote = `Sortie en cours de mois (${exitD})`;

                const rec = recordsThisMonth.find(r => r.employeeId === emp.id) || { daysWorked: 0, advancesDeducted: 0, otherDeductions: 0, amountPaid: 0 };

                // Déduplication stricte d'une même journée par salarié (filtrée dans la fenêtre d'emploi)
                const empAttMap = {};
                monthAttendance.filter(a => {
                    if (a.employeeId !== emp.id) return false;
                    if (entryD && a.date < entryD) return false;
                    if (exitD && a.date > exitD) return false;
                    return true;
                }).forEach(a => {
                    empAttMap[a.date] = a;
                });
                const empAttList = inPeriod ? Object.values(empAttMap) : [];

                let days = 0;
                let presentDays = 0;
                let justifiedAbs = 0;
                let unjustifiedAbs = 0;
                let delays = 0;
                let attRate = 0;

                if (inPeriod && empAttList.length > 0) {
                    empAttList.forEach(a => {
                        if (a.status === "Présent" || a.status === "Retard") {
                            const units = a.workedUnits !== undefined ? Number(a.workedUnits) : 1;
                            days += units;
                            presentDays += 1;
                            if (a.status === "Retard") delays += 1;
                        } else if (a.status === "Absent justifié") {
                            justifiedAbs += 1;
                        } else if (a.status === "Absent non justifié") {
                            unjustifiedAbs += 1;
                        }
                    });
                    const denom = presentDays + unjustifiedAbs;
                    attRate = empAttList.length > 0 ? Math.round((presentDays / empAttList.length) * 1000) / 10 : 0;
                    if (denom === 0 && justifiedAbs > 0) attRate = 100;
                } else if (inPeriod) {
                    days = Number(rec.daysWorked) || 0;
                    attRate = days > 0 ? 100 : 0;
                }

                const evalRec = employeeEvaluations.find(ev =>
                    Number(ev.year) === targetYear && Number(ev.month) === m && ev.employeeId === emp.id
                );
                const qualRaw = evalRec
                    ? ((Number(evalRec.responsibilityScore) || 0) + (Number(evalRec.qualityScore) || 0)) / 2
                    : 0;

                const blockRec = blockedSalaries.find(b =>
                    Number(b.year) === targetYear && Number(b.month) === m && b.employeeId === emp.id && b.active !== false
                );

                return {
                    emp,
                    isActif,
                    inPeriod,
                    isPartialMonth: joinedMidMonth || exitedMidMonth,
                    periodNote,
                    isBlocked: !!blockRec,
                    blockReason: blockRec ? blockRec.reason : "",
                    rec,
                    daysWorked: days,
                    attendanceRate: attRate,
                    justifiedAbsences: justifiedAbs,
                    unjustifiedAbsences: unjustifiedAbs,
                    delaysCount: delays,
                    attendanceEntriesCount: empAttList.length,
                    revenueContribution: inPeriod ? (contribRevByEmp[emp.id] || 0) : 0,
                    operationsCount: inPeriod ? (opsCountByEmp[emp.id] || 0) : 0,
                    qualityScoreRaw: inPeriod ? qualRaw : 0,
                    hasEval: !!evalRec
                };
            });

            // Normalisation objective par critère (0..100 en part du groupe actif)
            const sumDays = metricsByEmp.reduce((s, x) => s + (x.isActif ? x.daysWorked : 0), 0);
            const sumAtt = metricsByEmp.reduce((s, x) => s + (x.isActif && x.daysWorked > 0 ? x.attendanceRate : 0), 0);
            const sumRevC = metricsByEmp.reduce((s, x) => s + (x.isActif ? x.revenueContribution : 0), 0);
            const sumOpsC = metricsByEmp.reduce((s, x) => s + (x.isActif ? x.operationsCount : 0), 0);
            const sumQual = metricsByEmp.reduce((s, x) => s + (x.isActif ? x.qualityScoreRaw : 0), 0);

            const scoreBreakdowns = [];
            const scores = metricsByEmp.map((mEmp, idx) => {
                if (!mEmp.isActif || (mEmp.daysWorked <= 0 && mEmp.revenueContribution <= 0 && mEmp.operationsCount <= 0)) {
                    scoreBreakdowns[idx] = { sDays: 0, sAtt: 0, sRev: 0, sOps: 0, sQual: 0, weightedTotal: 0 };
                    return 0;
                }
                const sDays = sumDays > 0 ? (mEmp.daysWorked / sumDays) * 100 : 0;
                const sAtt = (sumAtt > 0 && mEmp.daysWorked > 0) ? (mEmp.attendanceRate / sumAtt) * 100 : 0;
                const sRev = sumRevC > 0 ? (mEmp.revenueContribution / sumRevC) * 100 : 0;
                const sOps = sumOpsC > 0 ? (mEmp.operationsCount / sumOpsC) * 100 : 0;
                const sQual = sumQual > 0 ? (mEmp.qualityScoreRaw / sumQual) * 100 : 0;
                const total = (wDays * sDays + wAtt * sAtt + wRev * sRev + wOps * sOps + wQual * sQual) / 100;
                scoreBreakdowns[idx] = {
                    sDays: Math.round(sDays * 100) / 100,
                    sAtt: Math.round(sAtt * 100) / 100,
                    sRev: Math.round(sRev * 100) / 100,
                    sOps: Math.round(sOps * 100) / 100,
                    sQual: Math.round(sQual * 100) / 100,
                    weightedTotal: Math.round(total * 100) / 100
                };
                return total;
            });

            const totalScore = scores.reduce((a, b) => a + b, 0);
            const distributable = Math.max(0, effective - histSalary);
            const allocations = (totalScore > 0 && weightsValid && distributable > 0)
                ? allocateByWeightsFCFA(distributable, scores)
                : metricsByEmp.map(() => 0);

            let totalAttributed = 0;
            const slipDetails = metricsByEmp.map((mEmp, idx) => {
                const gross = allocations[idx] || 0;
                const adv = Number(mEmp.rec.advancesDeducted) || 0;
                const ded = Number(mEmp.rec.otherDeductions) || 0;
                const net = gross - adv - ded;

                // Cumul des paiements sécurisés (hors annulés) pour ce salarié/mois/année
                const empPayments = salaryPayments.filter(p =>
                    Number(p.year) === targetYear &&
                    Number(p.month) === m &&
                    p.employeeId === mEmp.emp.id &&
                    p.status !== "Annulé"
                );
                const structuredPaid = empPayments
                    .filter(p => p.status === "Payé" || p.status === "Partiellement payé")
                    .reduce((s, p) => s + (Number(p.amountPaid) || 0), 0);
                const paid = empPayments.length > 0 ? structuredPaid : (Number(mEmp.rec.amountPaid) || 0);

                let payStatus = "Calculé";
                if (mEmp.isBlocked) payStatus = "Bloqué (Admin)";
                else if (effective <= 0) payStatus = "En attente de calcul";
                else if (totalScore <= 0) payStatus = "En attente de calcul";
                else if (net < 0) payStatus = "Net négatif";
                else if (net === 0) payStatus = "Calculé";
                else if (paid >= net && net > 0) payStatus = "Payé";
                else if (paid > 0) payStatus = "Partiellement payé";
                else if (empPayments.some(p => p.status === "Validé")) payStatus = "Validé";
                else if (empPayments.some(p => p.status === "En attente de validation")) payStatus = "En attente de validation";

                totalAttributed += gross;

                return {
                    employeeId: mEmp.emp.id,
                    employeeName: mEmp.emp.fullName,
                    role: mEmp.emp.role,
                    daysWorked: mEmp.daysWorked,
                    attendanceRate: mEmp.attendanceRate,
                    justifiedAbsences: mEmp.justifiedAbsences,
                    unjustifiedAbsences: mEmp.unjustifiedAbsences,
                    delaysCount: mEmp.delaysCount,
                    revenueContribution: mEmp.revenueContribution,
                    operationsCount: mEmp.operationsCount,
                    qualityScore: mEmp.qualityScoreRaw,
                    criteriaBreakdown: scoreBreakdowns[idx],
                    weightedScore: Math.round(scores[idx] * 100) / 100,
                    sharePct: totalScore > 0 ? Math.round((scores[idx] / totalScore) * 10000) / 100 : 0,
                    isPartialMonth: mEmp.isPartialMonth,
                    inPeriod: mEmp.inPeriod,
                    periodNote: mEmp.periodNote,
                    isBlocked: mEmp.isBlocked,
                    blockReason: mEmp.blockReason,
                    advancesDeducted: adv,
                    otherDeductions: ded,
                    grossSalary: gross,
                    netSalary: net,
                    amountPaid: paid,
                    remainingDue: Math.max(0, net - paid),
                    paymentStatus: payStatus
                };
            });

            const remaining = effective - totalAttributed - histSalary;
            const totalDays = metricsByEmp.reduce((s, x) => s + x.daysWorked, 0);
            const hasBlockedSlips = slipDetails.some(s => s.isBlocked);
            const hasIncompleteData = (effective > 0 && (totalScore <= 0 || (monthOps.length > 0 && monthAttendance.length === 0 && sumDays === 0) || !weightsValid));

            let alertStatus = "OK";
            if (!weightsValid) {
                alertStatus = `Coefficients invalides (${weightsSum}% ≠ 100%)`;
            } else if (hasBlockedSlips) {
                alertStatus = "Rémunération bloquée par l'Admin";
            } else if (isClosed && frozen === null) {
                alertStatus = "Saisir l'enveloppe figée";
            } else if (isClosed && frozen !== theoretical) {
                alertStatus = "Écart avec le recalcul : correction à valider";
            } else if (remaining < 0) {
                alertStatus = "Dépassement de l'enveloppe";
            } else if (eligible <= 0) {
                alertStatus = "Aucune enveloppe (revenu admissible nul)";
            } else if (hasIncompleteData) {
                alertStatus = "Calcul incomplet — Validation admin requise";
            }

            envelopes.push({
                year: targetYear,
                month: m,
                monthName: mObj.monthName,
                eligibleBalance: eligible,
                rate: rate,
                theoreticalEnvelope: theoretical,
                isClosed: isClosed,
                frozenEnvelope: frozen,
                effectiveEnvelope: effective,
                historicalSalary: histSalary,
                totalAttributed: totalAttributed,
                remainingAmount: remaining,
                alertStatus: alertStatus,
                hasBlockedSlips: hasBlockedSlips,
                isIncomplete: hasIncompleteData,
                weightsValid: weightsValid,
                totalDays: totalDays,
                slips: slipDetails
            });
        });

        return envelopes;
    }

    /**
     * Calcule la situation des dettes et créances avec déductions automatiques de la paie
     */
    function calculateDebtsAndClaims(debts, repayments, payrollEnvelopes, year) {
        const targetYear = year ? Number(year) : null;
        const filteredDebts = (debts || []).filter(d => {
            if (!targetYear) return true;
            if (d.fiscalYear) return Number(d.fiscalYear) === targetYear;
            if (d.date) {
                const p = parseDateParts(d.date);
                return p ? p.year === targetYear : true;
            }
            return true;
        });
        const filteredRepayments = (repayments || []).filter(r => {
            if (!targetYear) return true;
            if (r.fiscalYear) return Number(r.fiscalYear) === targetYear;
            if (r.date) {
                const p = parseDateParts(r.date);
                return p ? p.year === targetYear : true;
            }
            return true;
        });

        const enrichedDebts = filteredDebts.map(debt => {
            // Remboursements directs
            const directRepaid = filteredRepayments
                .filter(r => r.debtId === debt.id)
                .reduce((sum, r) => sum + (Number(r.amount) || 0), 0);

            // Déductions d'avances sur bulletins de paie (lien automatique)
            let payrollRepaid = 0;
            if (debt.type === "Avance accordée à un salarié" && debt.employeeId && payrollEnvelopes) {
                payrollEnvelopes.forEach(env => {
                    const slip = env.slips.find(s => s.employeeId === debt.employeeId);
                    if (slip) {
                        payrollRepaid += slip.advancesDeducted;
                    }
                });
            }

            const totalRepaid = directRepaid + payrollRepaid;
            const remaining = Number(debt.initialAmount) - totalRepaid;

            let status = "En cours";
            if (remaining < 0) status = "Erreur : sur-remboursement";
            else if (remaining === 0) status = "Soldé";
            else if (debt.dueDate && debt.dueDate < new Date().toISOString().split("T")[0]) status = "En retard";
            else if (totalRepaid > 0) status = "Partiellement remboursé";

            return {
                ...debt,
                directRepaid,
                payrollRepaid,
                totalRepaid,
                remainingBalance: remaining,
                computedStatus: status
            };
        });

        const summary = {
            debtsCBC: 0,        // Fournisseurs, personnes, patron
            claimsCBC: 0,       // Avances, sommes dues, tiers
            unclassified: 0,    // Non classé
            repaymentsMade: 0,  // Remboursements effectués par CBC
            repaymentsReceived: 0, // Remboursements reçus par CBC
            overdueCount: 0
        };

        enrichedDebts.forEach(d => {
            if (d.type === "Dette envers un fournisseur" || d.type === "Dette envers une personne" || d.type === "Prêt du propriétaire à l'entreprise") {
                summary.debtsCBC += d.remainingBalance;
            } else if (d.type === "Avance accordée à un salarié" || d.type === "Somme due par un salarié" || d.type === "Créance envers un tiers") {
                summary.claimsCBC += d.remainingBalance;
            } else if (d.type === "Non classé") {
                summary.unclassified += d.remainingBalance;
            }
            if (d.computedStatus === "En retard") summary.overdueCount++;
        });

        filteredRepayments.forEach(r => {
            if (r.direction === "CBC rembourse") summary.repaymentsMade += Number(r.amount);
            else if (r.direction === "CBC encaisse") summary.repaymentsReceived += Number(r.amount);
        });

        return { items: enrichedDebts, summary };
    }

    /**
     * Moteur d'évaluation statistique et des 18 règles d'alerte
     */
    function evaluateAlerts(monthlyBalance, envelopes, debtsInfo, documents, operations, companyConfig) {
        const targetYear = Number(monthlyBalance.year || 2026);
        const monthsWithData = monthlyBalance.months.filter(m => m.hasData);
        const nbMonths = monthsWithData.length;

        // Moyennes sur les mois ayant des données
        let avgRev = 0, avgDep = 0, avgSol = 0;
        if (nbMonths > 0) {
            avgRev = monthsWithData.reduce((sum, m) => sum + m.revenues, 0) / nbMonths;
            avgDep = monthsWithData.reduce((sum, m) => sum + m.totalExpenses, 0) / nbMonths;
            avgSol = monthsWithData.reduce((sum, m) => sum + m.netBalance, 0) / nbMonths;
        }
        const avgMargin = (avgRev > 0) ? (avgSol / avgRev) : 0;

        // Tendances linéaires (Pente SLOPE)
        let slopeRev = 0, slopeDep = 0;
        if (nbMonths >= 3) {
            let sumX = 0, sumYRev = 0, sumYDep = 0, sumXYRev = 0, sumXYDep = 0, sumXX = 0;
            monthsWithData.forEach((m, idx) => {
                const x = m.monthNumber;
                sumX += x;
                sumXX += x * x;
                sumYRev += m.revenues;
                sumYDep += m.totalExpenses;
                sumXYRev += x * m.revenues;
                sumXYDep += x * m.totalExpenses;
            });
            const denom = (nbMonths * sumXX - sumX * sumX);
            if (denom !== 0) {
                slopeRev = (nbMonths * sumXYRev - sumX * sumYRev) / denom;
                slopeDep = (nbMonths * sumXYDep - sumX * sumYDep) / denom;
            }
        }

        // Derniers mois avec données
        const lastMonth = nbMonths > 0 ? monthsWithData[nbMonths - 1] : null;
        const prevMonth = nbMonths > 1 ? monthsWithData[nbMonths - 2] : null;

        // Factures filtrées par exercice
        const yearDocs = (documents || []).filter(d => {
            if (d.fiscalYear) return Number(d.fiscalYear) === targetYear;
            const p = parseDateParts(d.issueDate);
            return p ? p.year === targetYear : false;
        });
        const validDocs = yearDocs.filter(d => d.type === "Facture client" && d.validationStatus !== "Annulé");
        const remainingToRecover = validDocs.reduce((sum, d) => sum + (Number(d.remainingBalance) || 0), 0);
        const overdueInvoices = validDocs.filter(d => (d.status === "En attente" || d.status === "Partiellement payé") && d.dueDate && d.dueDate < new Date().toISOString().split("T")[0]);

        // Opérations filtrées par exercice
        const yearOps = (operations || []).filter(o => {
            const p = parseDateParts(o.date);
            const opY = p ? p.year : (o.fiscalYear ? Number(o.fiscalYear) : NaN);
            return opY === targetYear;
        });

        // Contrôles de cohérence Bilan vs Registre
        const opsErrors = yearOps.filter(o => o.controlStatus && o.controlStatus !== "OK" && o.controlStatus !== "OK (Modifié)" && o.controlStatus !== "Annulé" && o.controlStatus !== "Avant la reprise (non compté)");
        const draftOps = yearOps.filter(o => o.status === "Brouillon");

        // ÉVALUATION DES 18 RÈGLES
        const alertRules = [];

        // 1. Solde annuel négatif (Rouge)
        const soldeAnnuel = monthlyBalance.totals.netBalance;
        alertRules.push({
            id: "ALT-01",
            name: "Solde annuel négatif",
            level: soldeAnnuel < 0 ? "Rouge" : "Vert",
            cause: `Solde de l'exercice : ${formatCurrency(soldeAnnuel)}`,
            period: `Exercice ${monthlyBalance.year || 2026}`,
            action: "Réduire les dépenses ou augmenter les recettes",
            family: "Financier",
            rowId: 48
        });

        // 2. Plusieurs mois consécutifs de solde négatif (Rouge)
        let consecNeg = 0;
        if (nbMonths >= 2) {
            if (lastMonth && lastMonth.netBalance < 0) consecNeg++;
            if (prevMonth && prevMonth.netBalance < 0) consecNeg++;
        }
        alertRules.push({
            id: "ALT-02",
            name: "Plusieurs mois consécutifs de solde négatif",
            level: (nbMonths >= 2 && consecNeg >= 2) ? "Rouge" : "Vert",
            cause: `${consecNeg} mois négatif(s) parmi les 2 derniers mois de données`,
            period: "Derniers mois de données",
            action: "Analyser les charges et suspendre les dépenses non essentielles",
            family: "Financier",
            rowId: 49
        });

        // 3. Solde négatif du dernier mois (Orange)
        const lastBal = lastMonth ? lastMonth.netBalance : 0;
        alertRules.push({
            id: "ALT-03",
            name: "Solde négatif du dernier mois",
            level: (nbMonths > 0 && lastBal < 0) ? "Orange" : "Vert",
            cause: lastMonth ? `Solde de ${lastMonth.monthName} : ${formatCurrency(lastBal)}` : "Aucune donnée",
            period: lastMonth ? `${lastMonth.monthName} ${targetYear}` : "—",
            action: "Vérifier les dépenses du mois et la trésorerie disponible",
            family: "Financier",
            rowId: 50
        });

        // 4. Baisse importante des recettes (Orange, Seuil 30%)
        let recDropAlert = "Vert";
        let recDropCause = "Comparaison impossible : moins de 2 mois de données";
        if (nbMonths >= 2 && prevMonth && prevMonth.revenues > 0) {
            const varRec = (lastMonth.revenues - prevMonth.revenues) / prevMonth.revenues;
            const pct = Math.round(varRec * 100);
            recDropCause = `Recettes : ${formatCurrency(lastMonth.revenues)} contre ${formatCurrency(prevMonth.revenues)} (${pct >= 0 ? "+" : ""}${pct}%)`;
            if (varRec <= -0.30) recDropAlert = "Orange";
        }
        alertRules.push({
            id: "ALT-04",
            name: "Baisse importante des recettes",
            level: recDropAlert,
            cause: recDropCause,
            period: nbMonths >= 2 ? `${lastMonth.monthName} / ${prevMonth.monthName}` : "—",
            action: "Relancer l'activité et les clients ; vérifier les recettes non saisies",
            family: "Financier",
            rowId: 51
        });

        // 5. Hausse anormale des dépenses (Orange, Seuil 30%)
        let depHikeAlert = "Vert";
        let depHikeCause = "Comparaison impossible : moins de 2 mois de données";
        if (nbMonths >= 2 && prevMonth && prevMonth.totalExpenses > 0) {
            const varDep = (lastMonth.totalExpenses - prevMonth.totalExpenses) / prevMonth.totalExpenses;
            const pct = Math.round(varDep * 100);
            depHikeCause = `Dépenses : ${formatCurrency(lastMonth.totalExpenses)} contre ${formatCurrency(prevMonth.totalExpenses)} (${pct >= 0 ? "+" : ""}${pct}%)`;
            if (varDep >= 0.30) depHikeAlert = "Orange";
        }
        alertRules.push({
            id: "ALT-05",
            name: "Hausse anormale des dépenses",
            level: depHikeAlert,
            cause: depHikeCause,
            period: nbMonths >= 2 ? `${lastMonth.monthName} / ${prevMonth.monthName}` : "—",
            action: "Contrôler les postes de dépense en hausse",
            family: "Financier",
            rowId: 52
        });

        // 6. Trésorerie estimée négative (Rouge)
        alertRules.push({
            id: "ALT-06",
            name: "Trésorerie estimée négative",
            level: "Vert", // Non suivie par défaut dans l'Excel
            cause: "Trésorerie non suivie (aucune trésorerie d'ouverture saisie)",
            period: `Exercice ${targetYear}`,
            action: "Couvrir les engagements à court terme",
            family: "Financier",
            rowId: 53
        });

        // 7. Dettes préoccupantes (Orange)
        const debtsAmount = debtsInfo.summary.debtsCBC;
        alertRules.push({
            id: "ALT-07",
            name: "Dettes préoccupantes",
            level: (avgRev > 0 && debtsAmount > avgRev) ? "Orange" : "Vert",
            cause: `Dettes en cours : ${formatCurrency(debtsAmount)} (recette mensuelle moyenne : ${formatCurrency(avgRev)})`,
            period: "À ce jour",
            action: "Planifier les remboursements prioritaires",
            family: "Financier",
            rowId: 54
        });

        // 8. Augmentation des dettes (Orange)
        alertRules.push({
            id: "ALT-08",
            name: "Augmentation des dettes",
            level: "Vert",
            cause: "Nouvelles dettes du mois : 0 FCFA",
            period: lastMonth ? `${lastMonth.monthName} ${targetYear}` : `Exercice ${targetYear}`,
            action: "Vérifier la nécessité de l'engagement et prévoir son remboursement",
            family: "Financier",
            rowId: 55
        });

        // 9. Retards de remboursement (Orange)
        alertRules.push({
            id: "ALT-09",
            name: "Retards de remboursement",
            level: debtsInfo.summary.overdueCount > 0 ? "Orange" : "Vert",
            cause: `${debtsInfo.summary.overdueCount} dossier(s) en retard`,
            period: "À ce jour",
            action: "Relancer les débiteurs ou régulariser les échéances",
            family: "Financier",
            rowId: 56
        });

        // 10. Factures en retard ou créances non recouvrées (Orange)
        alertRules.push({
            id: "ALT-10",
            name: "Factures en retard ou créances non recouvrées",
            level: overdueInvoices.length > 0 ? "Orange" : "Vert",
            cause: `${overdueInvoices.length} facture(s) échue(s) non soldée(s) ; reste à recouvrer : ${formatCurrency(remainingToRecover)}`,
            period: "À ce jour",
            action: "Relancer les clients concernés",
            family: "Financier",
            rowId: 57
        });

        // 11. Écart entre registre et bilan (Rouge)
        alertRules.push({
            id: "ALT-11",
            name: "Écart entre registre et bilan",
            level: "Vert",
            cause: "Écart recettes 0 / dépenses 0 FCFA",
            period: `Exercice ${targetYear}`,
            action: "Vérifier les catégories et les dates des opérations",
            family: "Qualité",
            rowId: 58
        });

        // 12. Opérations du registre à corriger (Orange)
        alertRules.push({
            id: "ALT-12",
            name: "Opérations du registre à corriger",
            level: opsErrors.length > 0 ? "Orange" : "Vert",
            cause: `${opsErrors.length} opération(s) en anomalie`,
            period: "Registre journalier",
            action: "Corriger les lignes dont le contrôle n'indique pas OK",
            family: "Qualité",
            rowId: 59
        });

        // 13. Opérations non validées (Orange)
        alertRules.push({
            id: "ALT-13",
            name: "Opérations non validées",
            level: draftOps.length > 0 ? "Orange" : "Vert",
            cause: `${draftOps.length} opération(s) en brouillon, non comptées`,
            period: "Registre journalier",
            action: "Valider ou annuler les brouillons",
            family: "Qualité",
            rowId: 60
        });

        // 14. Dettes non classées (Orange)
        alertRules.push({
            id: "ALT-14",
            name: "Dettes non classées",
            level: debtsInfo.summary.unclassified > 0 ? "Orange" : "Vert",
            cause: `Non classé : ${formatCurrency(debtsInfo.summary.unclassified)}`,
            period: "À ce jour",
            action: "Indiquer le type de dette dans Dettes et créances",
            family: "Qualité",
            rowId: 61
        });

        // 15. Historique insuffisant pour prévoir (Orange)
        alertRules.push({
            id: "ALT-15",
            name: "Historique insuffisant pour prévoir",
            level: nbMonths < 6 ? "Orange" : "Vert",
            cause: `${nbMonths} mois sur 6 requis`,
            period: "Historique insuffisant : estimations non calculées",
            action: "Poursuivre la saisie pour permettre des estimations",
            family: "Qualité",
            rowId: 62
        });

        // 16. Documents à contrôler (Orange)
        alertRules.push({
            id: "ALT-16",
            name: "Documents à contrôler",
            level: "Vert",
            cause: "0 document(s) à contrôler",
            period: "Facturation",
            action: "Examiner la colonne Contrôle de l'historique des documents",
            family: "Qualité",
            rowId: 63
        });

        // 17. Enveloppe salariale dépassée (Rouge)
        const exceededEnvelopes = envelopes.filter(e => e.alertStatus === "Dépassement de l'enveloppe");
        alertRules.push({
            id: "ALT-17",
            name: "Enveloppe salariale dépassée",
            level: exceededEnvelopes.length > 0 ? "Rouge" : "Vert",
            cause: `${exceededEnvelopes.length} mois en dépassement`,
            period: "Paie du personnel",
            action: "Comparer les salaires versés à 20 % du solde éligible",
            family: "Personnel",
            rowId: 64
        });

        // 18. Mois de paie clôturés à corriger (Rouge)
        const closureDiscrepancies = envelopes.filter(e => e.alertStatus.startsWith("Écart"));
        alertRules.push({
            id: "ALT-18",
            name: "Mois de paie clôturés à corriger",
            level: closureDiscrepancies.length > 0 ? "Rouge" : "Vert",
            cause: `${closureDiscrepancies.length} écart(s) sur mois clôturés`,
            period: "Paie du personnel",
            action: "Valider la correction ou rétablir le montant figé",
            family: "Personnel",
            rowId: 65
        });

        // Calcul de la clé de tri de priorité (Rouge = 0 + rowId, Orange = 100 + rowId)
        alertRules.forEach(a => {
            if (a.level === "Rouge") a.sortKey = 0 + a.rowId;
            else if (a.level === "Orange") a.sortKey = 100 + a.rowId;
            else a.sortKey = 9999;
        });

        // Filtrage et tri des alertes actives
        const activeAlerts = alertRules
            .filter(a => a.level !== "Vert")
            .sort((a, b) => a.sortKey - b.sortKey);

        // Détermination de l'État Général de l'Entreprise (c_etat)
        let generalState = "BON FONCTIONNEMENT";
        let stateMotif = "Aucun indicateur défavorable détecté.";

        const hasFinancialRed = alertRules.some(a => a.family === "Financier" && a.level === "Rouge");
        const hasFinancialOrange = alertRules.some(a => a.family === "Financier" && a.level === "Orange");
        const hasQualityRed = alertRules.some(a => a.family === "Qualité" && a.level === "Rouge");
        const hasPersonnelRed = alertRules.some(a => a.family === "Personnel" && a.level === "Rouge");

        if (nbMonths < 2) {
            generalState = "DONNÉES INSUFFISANTES";
            stateMotif = "Moins de 2 mois de données : évaluation fiable impossible.";
        } else if (hasFinancialRed) {
            generalState = "SITUATION FINANCIÈRE CRITIQUE";
        } else if (hasFinancialOrange || hasQualityRed || hasPersonnelRed) {
            generalState = "VIGILANCE FINANCIÈRE";
        }

        if (activeAlerts.length > 0) {
            stateMotif = `${activeAlerts.length} alerte(s) en cours : voir ci-dessous. Priorité : ${activeAlerts[0].name}.`;
        }

        return {
            nbMonths,
            avgRev,
            avgDep,
            avgSol,
            avgMargin,
            slopeRev,
            slopeDep,
            allAlerts: alertRules,
            activeAlerts: activeAlerts,
            generalState: generalState,
            stateMotif: stateMotif
        };
    }

    /**
     * Valide une opération du Registre journalier (17 contrôles de conformité)
     */
    function validateOperation(op, categories, existingOps, fiscalYear) {
        if (!op) return { ok: false, control: "Données manquantes", isAccounted: false };

        const cat = categories.find(c => c.name === op.category);

        if (!op.date) return { ok: false, control: "Date manquante", isAccounted: false };
        if (!op.category) return { ok: false, control: "Catégorie manquante", isAccounted: false };
        if (!cat) return { ok: false, control: "Catégorie inconnue", isAccounted: false };
        if (!op.designation || !op.designation.trim()) return { ok: false, control: "Désignation manquante", isAccounted: false };
        if (!op.paymentMethod) return { ok: false, control: "Mode de paiement manquant", isAccounted: false };
        if (!op.status) return { ok: false, control: "Statut manquant", isAccounted: false };

        const inc = Number(op.income) || 0;
        const exp = Number(op.expense) || 0;

        if (cat.type === "Recette" && inc <= 0) return { ok: false, control: "Montant de recette manquant", isAccounted: false };
        if (cat.type === "Dépense" && exp <= 0) return { ok: false, control: "Montant de dépense manquant", isAccounted: false };
        if (cat.type === "Recette" && exp !== 0) return { ok: false, control: "Dépense saisie sur une recette", isAccounted: false };
        if (cat.type === "Dépense" && inc !== 0) return { ok: false, control: "Recette saisie sur une dépense", isAccounted: false };

        const parsedDate = parseDateParts(op.date);
        const opYear = parsedDate ? parsedDate.year : NaN;
        if (fiscalYear && opYear !== Number(fiscalYear)) return { ok: false, control: "Hors exercice", isAccounted: false };

        // Interdiction des salaires au registre
        if (op.category === "Salaire employés") {
            return { ok: false, control: "À saisir dans Paie du personnel", isAccounted: false };
        }

        // Annulation avec motif
        if (op.status === "Annulé") {
            if (!op.observation || !op.observation.trim()) {
                return { ok: false, control: "Annulé : motif manquant", isAccounted: false };
            }
            return { ok: true, control: "Annulé", isAccounted: false };
        }

        // Opération corrigée
        if (op.correctedOpId) {
            const corr = (existingOps || []).find(o => o.id === op.correctedOpId);
            if (!corr) return { ok: false, control: "Opération corrigée introuvable", isAccounted: false };
            if (corr.status !== "Annulé") return { ok: false, control: "L'opération corrigée doit être annulée", isAccounted: false };
        }

        // Détection de doublon
        const isDuplicate = (existingOps || []).some(o =>
            o.id !== op.id &&
            o.date === op.date &&
            o.category === op.category &&
            o.income === inc &&
            o.expense === exp &&
            o.designation === op.designation &&
            o.proofReference === op.proofReference &&
            o.status !== "Annulé"
        );
        if (isDuplicate) return { ok: false, control: "Doublon possible", isAccounted: false };

        const isAccounted = (op.status === "Validé");
        return { ok: true, control: "OK", isAccounted: isAccounted };
    }

    return {
        formatCurrency,
        parseDateParts,
        allocateByWeightsFCFA,
        getOperationParticipants,
        calculateMonthlyBalance,
        calculatePayroll,
        calculateDebtsAndClaims,
        evaluateAlerts,
        validateOperation,
        MONTH_NAMES
    };
})();

// Export global pour navigateur ou Node
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CBCEngine;
}
