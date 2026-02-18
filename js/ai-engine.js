/* ============================================================
   SmartLoan — AI Eligibility Engine (Simulated)
   ============================================================ */

const CATEGORY_RISK = {
    academic: { risk: 10, maxAmount: 10000, tenures: [30, 60] },
    medical: { risk: 10, maxAmount: 10000, tenures: [30, 60] },
    living: { risk: 6, maxAmount: 5000, tenures: [14, 30] },
    assets: { risk: 9, maxAmount: 10000, tenures: [60] },
    travel: { risk: 6, maxAmount: 3000, tenures: [7, 14] },
};

const HISTORY_SCORES = {
    none: 12,
    excellent: 15,
    good: 10,
    fair: 5,
    poor: 0,
};

const STATUS_BONUS = {
    active: 1.0,
    exam: 1.05,
    internship: 1.0,
    final: 0.95,
    pg: 1.0,
};

function runEligibilityEngine({ trust, status, expenses, income, history, category, amount, eduMods }) {
    const cat = CATEGORY_RISK[category] || CATEGORY_RISK.academic;
    const warnings = [];

    // 1. Trust Score → 30 pts
    const trustScore = Math.round((trust / 100) * 30);

    // 2. Repayment Ability → 25 pts
    const surplus = income - expenses;
    let repayScore;
    if (surplus >= amount * 0.5) repayScore = 25;
    else if (surplus >= amount * 0.3) repayScore = 18;
    else if (surplus >= 0) repayScore = 10;
    else repayScore = 3;
    if (surplus < 0) warnings.push('Your expenses exceed income. Loan repayment may be difficult.');
    if (amount > cat.maxAmount) warnings.push(`Max limit for ${category} category is ₹${cat.maxAmount.toLocaleString('en-IN')}.`);

    // 3. Education Modules → 20 pts
    const eduScore = Math.round((eduMods / 5) * 20);
    if (eduMods < 2) warnings.push('Complete at least 2 education modules to improve your score significantly.');

    // 4. Repayment History → 15 pts
    const histScore = HISTORY_SCORES[history] ?? 12;
    if (history === 'poor') warnings.push('A previous loan default significantly reduces your eligibility.');
    if (history === 'fair') warnings.push('Multiple late payments have reduced your score. Improve repayment habits.');

    // 5. Category Risk → 10 pts
    const riskScore = cat.risk;

    // Total
    const statusMult = STATUS_BONUS[status] || 1.0;
    const rawTotal = trustScore + repayScore + eduScore + histScore + riskScore;
    const totalScore = Math.min(100, Math.round(rawTotal * statusMult));

    const eligible = totalScore >= 55 && trust >= 40 && history !== 'poor';

    // Approved amount calculation
    let approvedAmount = 0;
    let tenure = cat.tenures[0];
    if (eligible) {
        const ratio = totalScore / 100;
        const catMax = Math.min(cat.maxAmount, amount);
        approvedAmount = Math.round((catMax * ratio) / 500) * 500;
        approvedAmount = Math.max(500, Math.min(approvedAmount, catMax));
        if (totalScore >= 80) tenure = cat.tenures[cat.tenures.length - 1];
        else tenure = cat.tenures[0];
        if (approvedAmount < amount) {
            warnings.push(`AI approved ₹${approvedAmount.toLocaleString('en-IN')} (less than requested) based on your repayment capacity.`);
        }
    }

    return {
        eligible,
        totalScore,
        approvedAmount,
        tenure,
        warnings,
        scores: {
            trust: trustScore,
            repay: repayScore,
            edu: eduScore,
            hist: histScore,
            risk: riskScore,
        }
    };
}
