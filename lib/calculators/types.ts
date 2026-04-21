export interface CalculatorCategory {
  id: string;
  label: string;
  shortLabel: string;
  description: string;
  calculators: string[];
}

export interface CatalogCalculator {
  id: number;
  slug: string;
  name: string;
  categoryId: string;
  categoryLabel: string;
  summary: string;
  isInteractive: boolean;
  isTrending: boolean;
  isPopular: boolean;
}

export interface CalculatorInputField {
  id: string;
  label: string;
  unit?: string;
  placeholder?: string;
  hint?: string;
  required?: boolean;
  min?: number;
  max?: number;
  step?: number;
  inputType?: "number" | "text";
}

export interface ResultDatum {
  label: string;
  value: number | string;
  unit?: string;
}

export interface CalculationOutput {
  status: "idle" | "ok" | "error";
  formula: string;
  primary?: ResultDatum;
  secondary: ResultDatum[];
  conversions: ResultDatum[];
  steps: string[];
  notes: string[];
  errors: string[];
  diagramId: string;
}

export interface CalculatorDefinition {
  slug: string;
  title: string;
  categoryLabel: string;
  summary: string;
  formulaLatex: string;
  diagramId: string;
  inputs: CalculatorInputField[];
  compute: (values: Record<string, string>) => CalculationOutput;
}
