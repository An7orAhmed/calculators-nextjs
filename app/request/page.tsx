import type { Metadata } from "next";

import { RequestCalculatorForm } from "@/components/forms/request-calculator-form";

export const metadata: Metadata = {
  title: "Request Calculator",
  description:
    "Submit a new electronics calculator request with your engineering context, category, and expected outputs.",
};

export default function RequestCalculatorPage() {
  return <RequestCalculatorForm />;
}
