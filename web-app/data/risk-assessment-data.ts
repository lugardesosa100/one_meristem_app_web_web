export interface RiskAssessmentOption {
  id: string;
  label: string;
}

export interface RiskAssessmentQuestion {
  id: number;
  /** Maps to the API request body field name */
  apiField: string;
  question: string;
  emoji?: string;
  options: RiskAssessmentOption[];
}

export interface InvestorProfile {
  type: string;
  title: string;
  description: string;
  investments: string[];
}

export const RISK_ASSESSMENT_QUESTIONS: RiskAssessmentQuestion[] = [
  {
    id: 1,
    apiField: "primaryGoal",
    question: "What is your primary goal for investing?",
    emoji: "🎯",
    options: [
      { id: "PRESERVE_CAPITAL_AND_EARN_MODEST_INCOME", label: "Preserve capital and earn modest income" },
      { id: "GENERATE_STEADY_INCOME_WITH_SOME_GROWTH", label: "Generate steady income with some growth" },
      { id: "GROW_CAPITAL_OVER_TIME", label: "Grow capital over time" },
      { id: "MAXIMISE_LONG_TERM_CAPITAL_GROWTH_WILLING_TO_TAKE_RISKS", label: "Maximise long-term capital growth, willing to take risks" },
    ],
  },
  {
    id: 2,
    apiField: "ageBracket",
    question: "What is your age bracket?",
    emoji: "🎂",
    options: [
      { id: "AGE_18_TO_25", label: "18 – 25" },
      { id: "AGE_26_TO_35", label: "26 – 35" },
      { id: "AGE_36_TO_50", label: "36 – 50" },
      { id: "AGE_51_TO_60", label: "51 – 60" },
      { id: "ABOVE_60", label: "Above 60" },
    ],
  },
  {
    id: 3,
    apiField: "timeHorizon",
    question: "When do you expect to need most of this money?",
    emoji: "⏳",
    options: [
      { id: "LESS_THAN_1_YEAR", label: "Less than 1 year" },
      { id: "ONE_TO_THREE_YEARS", label: "1 – 3 years" },
      { id: "THREE_TO_FIVE_YEARS", label: "3 – 5 years" },
      { id: "MORE_THAN_5_YEARS", label: "More than 5 years" },
    ],
  },
  {
    id: 4,
    apiField: "lossReaction",
    question: "If your investment fell by 15% quickly, what would you do?",
    emoji: "📉",
    options: [
      { id: "SELL_IMMEDIATELY_TO_AVOID_FURTHER_LOSS", label: "Sell immediately to avoid further loss" },
      { id: "FEEL_UNCOMFORTABLE_BUT_HOLD_ON", label: "Feel uncomfortable but hold on" },
      { id: "HOLD_AND_CONSIDER_BUYING_MORE_AT_LOWER_PRICES", label: "Hold and consider buying more at lower prices" },
      { id: "INVEST_MORE_AGGRESSIVELY_TO_EXPLOIT_THE_DECLINE", label: "Invest more aggressively to exploit the decline" },
    ],
  },
  {
    id: 5,
    apiField: "riskToleranceStatement",
    question: "Which statement best describes you?",
    emoji: "⚖️",
    options: [
      { id: "PREFER_CERTAINTY_EVEN_IF_RETURNS_ARE_LOW", label: "I prefer certainty even if returns are low" },
      { id: "ACCEPT_SOME_FLUCTUATIONS_FOR_BETTER_RETURNS", label: "I accept some fluctuations for better returns" },
      { id: "COMFORTABLE_WITH_VOLATILITY_FOR_HIGHER_RETURNS", label: "I am comfortable with volatility for higher returns" },
    ],
  },
  {
    id: 6,
    apiField: "investmentKnowledge",
    question: "How familiar are you with investment products (e.g. stocks, mutual funds, bonds, trusts, money market)?",
    emoji: "📊",
    options: [
      { id: "NO_PRIOR_EXPERIENCE", label: "No prior experience" },
      { id: "BASIC_UNDERSTANDING", label: "Basic understanding" },
      { id: "EXPERIENCED_INVESTOR", label: "Experienced investor" },
    ],
  },
  {
    id: 7,
    apiField: "incomeStability",
    question: "How stable is your income or cash flow?",
    emoji: "💼",
    options: [
      { id: "UNSTABLE_OR_IRREGULAR", label: "Unstable or irregular" },
      { id: "MOSTLY_STABLE", label: "Mostly stable" },
      { id: "VERY_STABLE_AND_PREDICTABLE", label: "Very stable and predictable" },
    ],
  },
  {
    id: 8,
    apiField: "liquidityNeed",
    question: "What best describes your liquidity needs from this investment?",
    emoji: "💰",
    options: [
      { id: "NEED_REGULAR_INCOME_PAYOUTS", label: "I need regular income payouts (e.g. interest, dividends) for living expenses" },
      { id: "MAY_WITHDRAW_SIGNIFICANT_CAPITAL_WITHIN_12_MONTHS", label: "I may need to withdraw a significant portion of capital within 12 months" },
      { id: "MAY_NEED_OCCASIONAL_INCOME_OR_PARTIAL_WITHDRAWALS", label: "I may need occasional income or partial withdrawals" },
      { id: "NO_IMMEDIATE_INCOME_OR_WITHDRAWAL_NEEDS", label: "I have no immediate income or withdrawal needs – capital can stay invested" },
    ],
  },
  {
    id: 9,
    apiField: "currencyPreference",
    question: "Which currency exposure do you prefer?",
    emoji: "💱",
    options: [
      { id: "NAIRA_ONLY", label: "Naira only" },
      { id: "USD_ONLY", label: "USD only" },
      { id: "MULTI_CURRENCY", label: "Multi-currency (USD, GBP, EUR)" },
    ],
  },
  {
    id: 10,
    apiField: "shariahPreference",
    question: "Do you require your investments to be Shari'ah-compliant (non-interest)?",
    emoji: "🕌",
    options: [
      { id: "SHARIAH_COMPLIANT_ONLY", label: "Yes – all my investments must be Shari'ah-compliant" },
      { id: "SHARIAH_PREFERRED_BUT_NOT_MANDATORY", label: "Preferred but not mandatory – I am open to conventional options" },
      { id: "NO_SHARIAH_PREFERENCE", label: "No preference – conventional investments are acceptable" },
    ],
  },
  {
    id: 11,
    apiField: "esgPreference",
    question: "Do you have a preference for ESG (Environmental, Social & Governance) investing?",
    emoji: "🌱",
    options: [
      { id: "ESG_ONLY", label: "Yes – I want only ESG-screened or sustainable investments" },
      { id: "ESG_PREFERRED_WHERE_AVAILABLE", label: "Preferred where available – but not a strict requirement" },
      { id: "NO_ESG_PREFERENCE", label: "No preference" },
    ],
  },
  {
    id: 12,
    apiField: "retirementObjective",
    question: "Is retirement planning a key objective for this investment?",
    emoji: "🏖️",
    options: [
      { id: "PRIMARILY_FOR_RETIREMENT", label: "Yes – this investment is primarily for my retirement" },
      { id: "RETIREMENT_IS_ONE_OF_SEVERAL_GOALS", label: "Partly – retirement is one of several goals" },
      { id: "NOT_RELATED_TO_RETIREMENT", label: "No – this investment is not related to retirement" },
    ],
  },
];

/**
 * Placeholder investor profiles. The actual profile will be
 * determined by the API based on the user's answers.
 */
export const INVESTOR_PROFILES: Record<string, InvestorProfile> = {
  conservative: {
    type: "conservative",
    title: "Conservative Investor",
    description:
      "You prefer safety over risk and want stable returns with minimal volatility",
    investments: ["Fixed Deposits", "Money Market"],
  },
  moderately_conservative: {
    type: "moderately_conservative",
    title: "Moderately Conservative Investor",
    description:
      "You're comfortable with some risk, but still prioritise stability and steady growth",
    investments: ["Fixed Deposits", "Money Market Fund", "Fixed Income"],
  },
  moderate: {
    type: "moderate",
    title: "Moderate Investor",
    description:
      "You seek a balance between risk and return, comfortable with moderate market movements",
    investments: ["Money Market Fund", "Fixed Income", "Balanced Fund"],
  },
  moderately_aggressive: {
    type: "moderately_aggressive",
    title: "Moderately Aggressive Investor",
    description:
      "You are willing to take on more risk in pursuit of higher returns over the long term",
    investments: ["Equity Fund", "Fixed Income", "Balanced Fund"],
  },
  aggressive: {
    type: "aggressive",
    title: "Aggressive Investor",
    description:
      "You are comfortable with significant risk and seek maximum returns over a long time horizon",
    investments: ["Equity Fund", "Dollar Fund", "Real Estate Fund"],
  },
};
