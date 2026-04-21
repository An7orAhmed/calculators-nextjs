import { randomUUID } from "node:crypto";

export interface CalculatorRequestPayload {
  fullName: string;
  email: string;
  calculatorName: string;
  category: string;
  purpose: string;
  message: string;
}

export interface CalculatorRequestRecord extends CalculatorRequestPayload {
  id: string;
  createdAt: string;
}

const calculatorRequestStore: CalculatorRequestRecord[] = [];

export const saveCalculatorRequest = (
  payload: CalculatorRequestPayload
): CalculatorRequestRecord => {
  const record: CalculatorRequestRecord = {
    ...payload,
    id: randomUUID(),
    createdAt: new Date().toISOString(),
  };

  calculatorRequestStore.unshift(record);
  return record;
};

export const listCalculatorRequests = (): CalculatorRequestRecord[] => [...calculatorRequestStore];
