export interface AmortizationRow {
  month: number;
  emi: number;
  principalPaid: number;
  interestPaid: number;
  remainingBalance: number;
}

export interface EmiResult {
  monthlyEmi: number;
  totalInterest: number;
  totalPayment: number;
  principal: number;
  annualRate: number;
  tenureMonths: number;
  schedule: AmortizationRow[];
}

export function formatINR(amount: number): string {
  if (!Number.isFinite(amount)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatCompactINR(amount: number): string {
  if (!Number.isFinite(amount)) return '₹0';
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2).replace(/\.00$/, '')} Cr`;
  }
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(2).replace(/\.00$/, '')} L`;
  }
  return formatINR(amount);
}

/**
 * Standard reducing-balance EMI formula:
 * EMI = [P * r * (1 + r)^n] / [(1 + r)^n - 1]
 */
export function calculateReducingBalanceEmi(
  principal: number,
  annualRatePct: number,
  tenureMonths: number,
): EmiResult {
  const safePrincipal = Math.max(0, principal);
  const safeMonths = Math.max(1, Math.round(tenureMonths));
  const monthlyRate = Math.max(0, annualRatePct) / 12 / 100;

  let monthlyEmi = 0;
  if (monthlyRate === 0) {
    monthlyEmi = safePrincipal / safeMonths;
  } else {
    const factor = Math.pow(1 + monthlyRate, safeMonths);
    monthlyEmi = (safePrincipal * monthlyRate * factor) / (factor - 1);
  }

  let balance = safePrincipal;
  let totalInterest = 0;
  const schedule: AmortizationRow[] = [];

  for (let m = 1; m <= safeMonths; m++) {
    const interestForMonth = balance * monthlyRate;
    const principalForMonth = Math.min(balance, Math.max(0, monthlyEmi - interestForMonth));
    balance = Math.max(0, balance - principalForMonth);
    totalInterest += interestForMonth;
    schedule.push({
      month: m,
      emi: Math.round(monthlyEmi),
      principalPaid: Math.round(principalForMonth),
      interestPaid: Math.round(interestForMonth),
      remainingBalance: Math.round(balance),
    });
  }

  const totalPayment = safePrincipal + totalInterest;

  return {
    monthlyEmi: Math.round(monthlyEmi),
    totalInterest: Math.round(totalInterest),
    totalPayment: Math.round(totalPayment),
    principal: Math.round(safePrincipal),
    annualRate: annualRatePct,
    tenureMonths: safeMonths,
    schedule,
  };
}

/**
 * Reverse EMI formula to find maximum eligible principal from affordable monthly EMI
 */
export function maxPrincipalFromEmi(
  affordableMonthlyEmi: number,
  annualRatePct: number,
  tenureMonths: number,
): number {
  if (affordableMonthlyEmi <= 0 || tenureMonths <= 0) return 0;
  const monthlyRate = Math.max(0, annualRatePct) / 12 / 100;
  if (monthlyRate === 0) return Math.round(affordableMonthlyEmi * tenureMonths);
  const factor = Math.pow(1 + monthlyRate, tenureMonths);
  return Math.round((affordableMonthlyEmi * (factor - 1)) / (monthlyRate * factor));
}

export interface EligibilityInput {
  fullName: string;
  dob?: string;
  employmentType: string;
  monthlyIncome: number;
  existingEmis: number;
  city?: string;
  loanType: string;
  requestedAmount: number;
  preferredTenureMonths: number;
  maxFoirPct?: number;
  minMonthlyIncome?: number;
}

export interface EligibilityOutput {
  eligibleAmount: number;
  estimatedEmi: number;
  indicativeRate: number;
  suggestedCategory: string;
  statusLabel: 'Strong Preliminary Match' | 'Moderate Match' | 'Adjusted Eligibility';
  foirRatioPct: number;
  notes: string;
  isPreliminaryEstimate: true;
}

const LOAN_TYPE_BASE_RATES: Record<string, number> = {
  'personal-loan': 10.75,
  'home-loan': 8.5,
  'car-loan': 8.95,
  'education-loan': 9.25,
  'business-loan': 12.5,
  'two-wheeler-loan': 11.25,
  'loan-against-property': 9.4,
  'gold-loan': 8.85,
};

export function evaluateEligibility(input: EligibilityInput): EligibilityOutput {
  const maxFoirPct = input.maxFoirPct ?? 55;
  const minIncome = input.minMonthlyIncome ?? 18000;
  const baseRate = LOAN_TYPE_BASE_RATES[input.loanType] ?? 10.75;

  // Employment stability adjustment
  const isSalaried = input.employmentType.toLowerCase().includes('salaried');
  const adjustedFoirLimit = isSalaried ? maxFoirPct / 100 : Math.max(0.4, (maxFoirPct - 5) / 100);
  const indicativeRate = isSalaried ? baseRate : Number((baseRate + 0.5).toFixed(2));

  const maxTotalObligation = input.monthlyIncome * adjustedFoirLimit;
  const availableMonthlyCapacity = Math.max(0, maxTotalObligation - input.existingEmis);

  let rawEligibleAmount = maxPrincipalFromEmi(
    availableMonthlyCapacity,
    indicativeRate,
    input.preferredTenureMonths,
  );

  if (input.monthlyIncome < minIncome) {
    rawEligibleAmount = Math.min(rawEligibleAmount, input.monthlyIncome * 4);
  }

  const eligibleAmount = Math.max(0, Math.round(rawEligibleAmount / 5000) * 5000);
  const targetAmount = Math.min(input.requestedAmount, eligibleAmount || input.requestedAmount);
  const emiDetails = calculateReducingBalanceEmi(
    targetAmount,
    indicativeRate,
    input.preferredTenureMonths,
  );

  const foirRatioPct =
    input.monthlyIncome > 0
      ? Math.round(((input.existingEmis + emiDetails.monthlyEmi) / input.monthlyIncome) * 100)
      : 100;

  let statusLabel: EligibilityOutput['statusLabel'] = 'Adjusted Eligibility';
  let notes =
    'Your existing obligations leave limited monthly capacity. Extending tenure or lowering the requested amount may improve indicative fit.';

  if (input.monthlyIncome >= minIncome && eligibleAmount >= input.requestedAmount) {
    statusLabel = 'Strong Preliminary Match';
    notes =
      'Based on your declared income and existing EMIs, your requested amount fits comfortably within standard FOIR guidelines.';
  } else if (input.monthlyIncome >= minIncome && eligibleAmount >= input.requestedAmount * 0.65) {
    statusLabel = 'Moderate Match';
    notes =
      'You qualify for a substantial portion of your target amount. Increasing tenure or adding a co-applicant can bridge the gap.';
  }

  const categoryLabels: Record<string, string> = {
    'personal-loan': 'Personal Loan',
    'home-loan': 'Home Loan',
    'car-loan': 'Car Loan',
    'education-loan': 'Education Loan',
    'business-loan': 'Business Loan',
    'two-wheeler-loan': 'Two-Wheeler Loan',
    'loan-against-property': 'Loan Against Property',
    'gold-loan': 'Gold Loan',
  };

  return {
    eligibleAmount,
    estimatedEmi: emiDetails.monthlyEmi,
    indicativeRate,
    suggestedCategory: categoryLabels[input.loanType] ?? 'Personal Loan',
    statusLabel,
    foirRatioPct: Math.min(100, foirRatioPct),
    notes,
    isPreliminaryEstimate: true,
  };
}
