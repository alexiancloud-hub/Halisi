export type User = {
  id: string;
  full_name: string;
  first_name: string;
  birth_date: string;
  phone: string;
  address: string;
  verified: boolean;
  created_at: string;
};

export type RiskLevel = 'low' | 'medium' | 'high';

export type Factor = { label: string; impact: 'positive' | 'negative' | 'neutral'; detail: string };

export type Credit = {
  id: string;
  status: string;
  amount: number;
  duration_months: number;
  purpose: string;
  monthly_payment: number;
  total_to_repay: number;
  score: number;
  risk_level: RiskLevel;
  repay_probability: number;
  recommendation: string;
  max_recommended_amount: number;
  factors: Factor[];
  advice: string[];
  created_at: string;
};

export type CreditInput = {
  amount: number;
  duration_months: number;
  purpose: string;
  monthly_income: number;
  monthly_expenses: number;
  existing_debts: number;
  activity_years: number;
};

export type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isAdvice?: boolean;
  error?: boolean;
};

export type RegisterDraft = { full_name: string; birth_date: string; phone: string; address: string };
