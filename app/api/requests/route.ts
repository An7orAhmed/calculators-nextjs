import { NextResponse } from "next/server";

import { saveCalculatorRequest, listCalculatorRequests, type CalculatorRequestPayload } from "@/lib/request-store";

const isNonEmptyString = (value: unknown, minLength = 1): value is string =>
  typeof value === "string" && value.trim().length >= minLength;

const validatePayload = (payload: unknown): payload is CalculatorRequestPayload => {
  if (!payload || typeof payload !== "object") {
    return false;
  }

  const data = payload as Partial<CalculatorRequestPayload>;
  return (
    isNonEmptyString(data.fullName, 2) &&
    isNonEmptyString(data.email, 5) &&
    isNonEmptyString(data.calculatorName, 3) &&
    isNonEmptyString(data.category, 2) &&
    isNonEmptyString(data.purpose, 8) &&
    isNonEmptyString(data.message, 12)
  );
};

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as unknown;
    if (!validatePayload(payload)) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed. Please provide all required fields.",
        },
        { status: 400 }
      );
    }

    const record = saveCalculatorRequest(payload);

    return NextResponse.json(
      {
        success: true,
        id: record.id,
        createdAt: record.createdAt,
        message: "Request saved. Replace in-memory store with database/email integration as needed.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Unable to parse request payload.",
      },
      { status: 400 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    success: true,
    count: listCalculatorRequests().length,
  });
}
