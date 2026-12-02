export interface PlanSimple {
  what: string;
  money: string;
  first: string;
}

export interface PlanScore {
  icon: string;
  label: string;
  value: string;
}

export interface PlanHowCheck {
  q: string;
  no: string;
}

export interface PlanHowStep {
  icon: string;
  text: string;
  check?: PlanHowCheck;
}

export interface PlanCustomer {
  icon: string;
  title: string;
  sub: string;
}

export interface PlanProblem {
  icon: string;
  title: string;
  sub: string;
}

export interface PlanBuild {
  include: string[];
  exclude: string[];
}

export interface PlanStepCheck {
  q: string;
  no: string;
}

export interface PlanStep {
  icon: string;
  title: string;
  detail: string;
  when: string;
  check?: PlanStepCheck;
}

export interface PlanCost {
  icon: string;
  label: string;
  min: number;
  max: number;
}

export interface PlanBreakeven {
  label: string;
  count: number;
}

export interface PlanPricing {
  min: number;
  max: number;
  per: string;
  note: string;
  breakeven: PlanBreakeven[];
}

export interface PlanRisk {
  title: string;
  note: string;
  level: "high" | "medium" | "low";
}

export interface StartupPlan {
  idea: string;
  name: string;
  emoji: string;
  tagline: string;
  simple: PlanSimple;
  scores: PlanScore[];
  how: PlanHowStep[];
  customers: PlanCustomer[];
  problems: PlanProblem[];
  build: PlanBuild;
  steps: PlanStep[];
  costs: PlanCost[];
  pricing: PlanPricing;
  risks: PlanRisk[];
  thisWeek: string[];
}
