import type {
  CalculationOutput,
  CalculatorDefinition,
  CalculatorInputField,
  CatalogCalculator,
  ResultDatum,
} from "@/lib/calculators/types";

const toNumber = (value: string | undefined): number | undefined => {
  if (typeof value !== "string" || value.trim().length === 0) {
    return undefined;
  }

  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    return undefined;
  }

  return parsed;
};

const round = (value: number, digits = 6): number =>
  Number.parseFloat(value.toFixed(Math.max(0, digits)));

const idle = (formula: string, diagramId: string, steps: string[] = []): CalculationOutput => ({
  status: "idle",
  formula,
  primary: undefined,
  secondary: [],
  conversions: [],
  steps,
  notes: ["Live calculation starts as soon as valid values are entered."],
  errors: [],
  diagramId,
});

const error = (formula: string, diagramId: string, errors: string[]): CalculationOutput => ({
  status: "error",
  formula,
  primary: undefined,
  secondary: [],
  conversions: [],
  steps: [],
  notes: [],
  errors,
  diagramId,
});

const ok = (
  formula: string,
  diagramId: string,
  primary: ResultDatum,
  secondary: ResultDatum[],
  conversions: ResultDatum[],
  steps: string[],
  notes: string[] = []
): CalculationOutput => ({
  status: "ok",
  formula,
  primary,
  secondary,
  conversions,
  steps,
  notes,
  errors: [],
  diagramId,
});

const parsePositiveList = (value: string | undefined): number[] => {
  if (!value) {
    return [];
  }

  return value
    .split(/[\s,;]+/)
    .map((item) => Number(item))
    .filter((item) => Number.isFinite(item) && item > 0);
};

const parseIntegerList = (value: string | undefined): number[] => {
  if (!value) {
    return [];
  }

  return value
    .split(/[\s,;]+/)
    .map((item) => Number(item))
    .filter((item) => Number.isInteger(item) && item >= 0);
};

const chooseStandardBreaker = (current: number): number => {
  const standardValues = [
    0.5, 1, 2, 3, 4, 6, 8, 10, 13, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160,
  ];
  return standardValues.find((value) => value >= current) ?? standardValues[standardValues.length - 1];
};

const binaryToGray = (value: number): number => value ^ (value >> 1);

const grayToBinary = (gray: number): number => {
  let value = gray;
  for (let shift = 1; shift < 32; shift <<= 1) {
    value ^= gray >> shift;
  }
  return value;
};

const toBinaryTerm = (value: number, bits: number): string =>
  value.toString(2).padStart(bits, "0");

const combineTerms = (left: string, right: string): string | null => {
  let diffCount = 0;
  let out = "";

  for (let i = 0; i < left.length; i += 1) {
    if (left[i] === right[i]) {
      out += left[i];
      continue;
    }

    if (left[i] !== "-" && right[i] !== "-") {
      diffCount += 1;
      out += "-";
      continue;
    }

    return null;
  }

  return diffCount === 1 ? out : null;
};

const termCoversMinterm = (term: string, minterm: string): boolean => {
  for (let i = 0; i < term.length; i += 1) {
    if (term[i] === "-") {
      continue;
    }
    if (term[i] !== minterm[i]) {
      return false;
    }
  }
  return true;
};

const simplifyBooleanMinterms = (minterms: number[], dontCares: number[], bits: number): string => {
  if (minterms.length === 0) {
    return "0";
  }

  const universe = Array.from(new Set([...minterms, ...dontCares])).sort((a, b) => a - b);
  let groups = new Map<number, Set<string>>();

  for (const value of universe) {
    const term = toBinaryTerm(value, bits);
    const ones = term.split("").filter((bit) => bit === "1").length;
    if (!groups.has(ones)) {
      groups.set(ones, new Set());
    }
    groups.get(ones)?.add(term);
  }

  const primeImplicants = new Set<string>();

  while (groups.size > 0) {
    const nextGroups = new Map<number, Set<string>>();
    const used = new Set<string>();
    const keys = [...groups.keys()].sort((a, b) => a - b);

    for (let i = 0; i < keys.length - 1; i += 1) {
      const left = groups.get(keys[i]);
      const right = groups.get(keys[i + 1]);
      if (!left || !right) {
        continue;
      }

      for (const leftTerm of left) {
        for (const rightTerm of right) {
          const combined = combineTerms(leftTerm, rightTerm);
          if (!combined) {
            continue;
          }

          used.add(leftTerm);
          used.add(rightTerm);

          const ones = combined.split("").filter((bit) => bit === "1").length;
          if (!nextGroups.has(ones)) {
            nextGroups.set(ones, new Set());
          }
          nextGroups.get(ones)?.add(combined);
        }
      }
    }

    for (const groupTerms of groups.values()) {
      for (const term of groupTerms) {
        if (!used.has(term)) {
          primeImplicants.add(term);
        }
      }
    }

    groups = nextGroups;
  }

  const mintermTerms = minterms.map((value) => toBinaryTerm(value, bits));
  const primes = [...primeImplicants].filter((implicant) =>
    mintermTerms.some((mintermTerm) => termCoversMinterm(implicant, mintermTerm))
  );

  const chosen: string[] = [];
  const uncovered = new Set(minterms);

  while (uncovered.size > 0) {
    let bestPrime: string | undefined;
    let bestCoverCount = -1;

    for (const prime of primes) {
      let coverCount = 0;
      for (const minterm of uncovered) {
        if (termCoversMinterm(prime, toBinaryTerm(minterm, bits))) {
          coverCount += 1;
        }
      }
      if (coverCount > bestCoverCount) {
        bestCoverCount = coverCount;
        bestPrime = prime;
      }
    }

    if (!bestPrime || bestCoverCount <= 0) {
      break;
    }

    chosen.push(bestPrime);
    for (const minterm of [...uncovered]) {
      if (termCoversMinterm(bestPrime, toBinaryTerm(minterm, bits))) {
        uncovered.delete(minterm);
      }
    }
  }

  const vars = ["A", "B", "C", "D"];
  if (chosen.length === 0) {
    return "0";
  }

  const terms = chosen.map((implicant) => {
    const literals: string[] = [];
    for (let i = 0; i < implicant.length; i += 1) {
      const bit = implicant[i];
      if (bit === "-") {
        continue;
      }
      literals.push(bit === "1" ? vars[i] : `${vars[i]}'`);
    }
    return literals.length > 0 ? literals.join("") : "1";
  });

  return terms.join(" + ");
};

const createDefinition = (
  calculator: CatalogCalculator,
  formulaLatex: string,
  diagramId: string,
  inputs: CalculatorInputField[],
  compute: (values: Record<string, string>) => CalculationOutput
): CalculatorDefinition => ({
  slug: calculator.slug,
  title: calculator.name,
  categoryLabel: calculator.categoryLabel,
  summary: calculator.summary,
  formulaLatex,
  diagramId,
  inputs,
  compute,
});

const buildFrequencyPeriodDefinition = (calculator: CatalogCalculator): CalculatorDefinition => {
  const formula = "T = 1 / f";
  return createDefinition(
    calculator,
    formula,
    "ac",
    [{ id: "frequencyHz", label: "Frequency", unit: "Hz", placeholder: "1000", required: true }],
    (values) => {
      const frequency = toNumber(values.frequencyHz);
      if (frequency === undefined) {
        return idle(formula, "ac", ["Enter a frequency value to compute period."]);
      }
      if (frequency <= 0) {
        return error(formula, "ac", ["Frequency must be greater than zero."]);
      }

      const period = 1 / frequency;
      return ok(
        formula,
        "ac",
        { label: "Period", value: round(period, 9), unit: "s" },
        [{ label: "Frequency", value: round(frequency, 6), unit: "Hz" }],
        [
          { label: "Period", value: round(period * 1000, 6), unit: "ms" },
          { label: "Period", value: round(period * 1_000_000, 3), unit: "us" },
        ],
        [
          "Use reciprocal relation between frequency and period.",
          "Convert the period into milliseconds and microseconds for timing work.",
        ]
      );
    }
  );
};

const buildDecimalToBinaryDefinition = (calculator: CatalogCalculator): CalculatorDefinition => {
  const formula = "Binary = decimal.toString(2)";
  return createDefinition(
    calculator,
    formula,
    "digital",
    [{ id: "decimal", label: "Decimal", placeholder: "42", required: true }],
    (values) => {
      const decimal = toNumber(values.decimal);
      if (decimal === undefined) {
        return idle(formula, "digital", ["Enter a decimal integer."]);
      }
      if (decimal < 0 || !Number.isInteger(decimal)) {
        return error(formula, "digital", ["Use a non-negative integer value."]);
      }

      const binary = decimal.toString(2);
      return ok(
        formula,
        "digital",
        { label: "Binary", value: binary },
        [
          { label: "Decimal", value: decimal },
          { label: "Hex", value: `0x${decimal.toString(16).toUpperCase()}` },
        ],
        [{ label: "Bits Required", value: Math.max(1, binary.length) }],
        [
          "Normalize decimal input as an integer.",
          "Convert integer to base-2 representation.",
        ]
      );
    }
  );
};

const buildBinaryToDecimalDefinition = (calculator: CatalogCalculator): CalculatorDefinition => {
  const formula = "Decimal = parseInt(binary, 2)";
  return createDefinition(
    calculator,
    formula,
    "digital",
    [{ id: "binary", label: "Binary", placeholder: "101010", required: true, inputType: "text" }],
    (values) => {
      const binary = values.binary?.trim() ?? "";
      if (!binary) {
        return idle(formula, "digital", ["Enter a binary string."]);
      }
      if (!/^[01]+$/.test(binary)) {
        return error(formula, "digital", ["Binary value can only contain 0 and 1."]);
      }

      const decimal = Number.parseInt(binary, 2);
      return ok(
        formula,
        "digital",
        { label: "Decimal", value: decimal },
        [
          { label: "Binary", value: binary },
          { label: "Hex", value: `0x${decimal.toString(16).toUpperCase()}` },
        ],
        [{ label: "Bit Width", value: binary.length }],
        ["Validate binary digits.", "Convert from base-2 to base-10."]
      );
    }
  );
};

const builders: Record<string, (calculator: CatalogCalculator) => CalculatorDefinition> = {
  "current-divider-calculator": (calculator) => {
    const formula = "I1 = Itotal * R2 / (R1 + R2), I2 = Itotal * R1 / (R1 + R2)";
    return createDefinition(
      calculator,
      formula,
      "divider",
      [
        { id: "totalCurrent", label: "Total Current", unit: "A", placeholder: "2", required: true },
        { id: "r1", label: "R1", unit: "ohm", placeholder: "10", required: true },
        { id: "r2", label: "R2", unit: "ohm", placeholder: "20", required: true },
      ],
      (values) => {
        const totalCurrent = toNumber(values.totalCurrent);
        const r1 = toNumber(values.r1);
        const r2 = toNumber(values.r2);

        if (totalCurrent === undefined || r1 === undefined || r2 === undefined) {
          return idle(formula, "divider", ["Enter total current and both branch resistances."]);
        }
        if (r1 <= 0 || r2 <= 0) {
          return error(formula, "divider", ["Resistances must be greater than zero."]);
        }

        const i1 = totalCurrent * (r2 / (r1 + r2));
        const i2 = totalCurrent * (r1 / (r1 + r2));
        const branchVoltage = i1 * r1;

        return ok(
          formula,
          "divider",
          { label: "Branch Current I1", value: round(i1, 6), unit: "A" },
          [
            { label: "Branch Current I2", value: round(i2, 6), unit: "A" },
            { label: "Branch Voltage", value: round(branchVoltage, 6), unit: "V" },
          ],
          [
            { label: "I1", value: round(i1 * 1000, 3), unit: "mA" },
            { label: "I2", value: round(i2 * 1000, 3), unit: "mA" },
          ],
          [
            "Use current divider ratio with opposite branch resistance.",
            "Verify branch currents sum to total source current.",
          ]
        );
      }
    );
  },

  "wire-resistance-calculator": (calculator) => {
    const formula = "R = rho * L / A";
    return createDefinition(
      calculator,
      formula,
      "pcb",
      [
        { id: "lengthM", label: "Length", unit: "m", placeholder: "5", required: true },
        { id: "areaMm2", label: "Cross-Section Area", unit: "mm^2", placeholder: "1.5", required: true },
        {
          id: "resistivityNano",
          label: "Resistivity",
          unit: "nOhm*m",
          placeholder: "17.24",
          required: true,
          hint: "Copper at 20 C is about 17.24 nOhm*m",
        },
      ],
      (values) => {
        const lengthM = toNumber(values.lengthM);
        const areaMm2 = toNumber(values.areaMm2);
        const resistivityNano = toNumber(values.resistivityNano);

        if (lengthM === undefined || areaMm2 === undefined || resistivityNano === undefined) {
          return idle(formula, "pcb", ["Enter wire length, area, and conductor resistivity."]);
        }
        if (lengthM <= 0 || areaMm2 <= 0 || resistivityNano <= 0) {
          return error(formula, "pcb", ["All values must be greater than zero."]);
        }

        const areaM2 = areaMm2 * 1e-6;
        const resistivity = resistivityNano * 1e-9;
        const resistance = (resistivity * lengthM) / areaM2;

        return ok(
          formula,
          "pcb",
          { label: "Wire Resistance", value: round(resistance, 6), unit: "ohm" },
          [
            { label: "Length", value: round(lengthM, 4), unit: "m" },
            { label: "Area", value: round(areaMm2, 6), unit: "mm^2" },
          ],
          [{ label: "Wire Resistance", value: round(resistance * 1000, 3), unit: "mohm" }],
          ["Convert area from mm^2 to m^2.", "Apply conductor resistance equation using resistivity."]
        );
      }
    );
  },

  "capacitor-charge-discharge-calculator": (calculator) => {
    const formula = "Vcharge = Vs * (1 - e^(-t/RC)), Vdischarge = V0 * e^(-t/RC)";
    return createDefinition(
      calculator,
      formula,
      "capacitor",
      [
        { id: "sourceVoltage", label: "Source Voltage", unit: "V", placeholder: "5", required: true },
        { id: "resistance", label: "Resistance", unit: "ohm", placeholder: "10000", required: true },
        { id: "capacitanceUf", label: "Capacitance", unit: "uF", placeholder: "47", required: true },
        { id: "timeMs", label: "Time", unit: "ms", placeholder: "100", required: true },
      ],
      (values) => {
        const sourceVoltage = toNumber(values.sourceVoltage);
        const resistance = toNumber(values.resistance);
        const capacitanceUf = toNumber(values.capacitanceUf);
        const timeMs = toNumber(values.timeMs);

        if (
          sourceVoltage === undefined ||
          resistance === undefined ||
          capacitanceUf === undefined ||
          timeMs === undefined
        ) {
          return idle(formula, "capacitor", ["Enter source voltage, R, C, and elapsed time."]);
        }
        if (resistance <= 0 || capacitanceUf <= 0 || timeMs < 0) {
          return error(formula, "capacitor", ["R and C must be positive; time cannot be negative."]);
        }

        const c = capacitanceUf * 1e-6;
        const t = timeMs * 1e-3;
        const tau = resistance * c;
        const charging = sourceVoltage * (1 - Math.exp(-t / tau));
        const discharging = sourceVoltage * Math.exp(-t / tau);

        return ok(
          formula,
          "capacitor",
          { label: "Charging Voltage", value: round(charging, 6), unit: "V" },
          [
            { label: "Discharging Voltage", value: round(discharging, 6), unit: "V" },
            { label: "Time Constant", value: round(tau, 6), unit: "s" },
          ],
          [{ label: "Time Constant", value: round(tau * 1000, 4), unit: "ms" }],
          ["Compute tau = R * C.", "Evaluate exponential charging and discharging equations at time t."]
        );
      }
    );
  },

  "capacitors-in-series-calculator": (calculator) => {
    const formula = "1 / Ceq = 1 / C1 + 1 / C2 + ... + 1 / Cn";
    return createDefinition(
      calculator,
      formula,
      "capacitor",
      [
        {
          id: "capacitorsUf",
          label: "Capacitor List",
          unit: "uF",
          placeholder: "10, 22, 47",
          inputType: "text",
          required: true,
        },
      ],
      (values) => {
        const caps = parsePositiveList(values.capacitorsUf);
        if (caps.length < 2) {
          return idle(formula, "capacitor", ["Enter at least two capacitor values."]);
        }

        const reciprocalSum = caps.reduce((sum, cap) => sum + 1 / cap, 0);
        if (reciprocalSum <= 0) {
          return error(formula, "capacitor", ["Invalid capacitor values."]);
        }
        const ceq = 1 / reciprocalSum;

        return ok(
          formula,
          "capacitor",
          { label: "Equivalent Capacitance", value: round(ceq, 6), unit: "uF" },
          [{ label: "Capacitor Count", value: caps.length }],
          [{ label: "Equivalent Capacitance", value: round(ceq * 1000, 3), unit: "nF" }],
          ["Convert each capacitor to reciprocal form.", "Sum reciprocals and invert to get equivalent capacitance."]
        );
      }
    );
  },

  "capacitors-in-parallel-calculator": (calculator) => {
    const formula = "Ceq = C1 + C2 + ... + Cn";
    return createDefinition(
      calculator,
      formula,
      "capacitor",
      [
        {
          id: "capacitorsUf",
          label: "Capacitor List",
          unit: "uF",
          placeholder: "10, 22, 47",
          inputType: "text",
          required: true,
        },
      ],
      (values) => {
        const caps = parsePositiveList(values.capacitorsUf);
        if (caps.length === 0) {
          return idle(formula, "capacitor", ["Enter one or more capacitor values."]);
        }

        const ceq = caps.reduce((sum, cap) => sum + cap, 0);
        return ok(
          formula,
          "capacitor",
          { label: "Equivalent Capacitance", value: round(ceq, 6), unit: "uF" },
          [{ label: "Capacitor Count", value: caps.length }],
          [
            { label: "Equivalent Capacitance", value: round(ceq / 1000, 6), unit: "mF" },
            { label: "Equivalent Capacitance", value: round(ceq * 1000, 3), unit: "nF" },
          ],
          ["Sum all branch capacitances directly for parallel-connected capacitors."]
        );
      }
    );
  },

  "ripple-voltage-calculator": (calculator) => {
    const formula = "Vripple = Iload / (fripple * C)";
    return createDefinition(
      calculator,
      formula,
      "capacitor",
      [
        { id: "loadCurrent", label: "Load Current", unit: "A", placeholder: "0.5", required: true },
        {
          id: "rippleFrequency",
          label: "Ripple Frequency",
          unit: "Hz",
          placeholder: "100",
          required: true,
        },
        { id: "capacitanceUf", label: "Filter Capacitance", unit: "uF", placeholder: "2200", required: true },
      ],
      (values) => {
        const loadCurrent = toNumber(values.loadCurrent);
        const rippleFrequency = toNumber(values.rippleFrequency);
        const capacitanceUf = toNumber(values.capacitanceUf);

        if (loadCurrent === undefined || rippleFrequency === undefined || capacitanceUf === undefined) {
          return idle(formula, "capacitor", ["Enter load current, ripple frequency, and capacitance."]);
        }
        if (loadCurrent <= 0 || rippleFrequency <= 0 || capacitanceUf <= 0) {
          return error(formula, "capacitor", ["All values must be greater than zero."]);
        }

        const c = capacitanceUf * 1e-6;
        const ripple = loadCurrent / (rippleFrequency * c);

        return ok(
          formula,
          "capacitor",
          { label: "Ripple Voltage", value: round(ripple, 6), unit: "Vpp" },
          [
            { label: "Load Current", value: round(loadCurrent, 4), unit: "A" },
            { label: "Ripple Frequency", value: round(rippleFrequency, 3), unit: "Hz" },
          ],
          [{ label: "Ripple Voltage", value: round(ripple * 1000, 3), unit: "mVpp" }],
          ["Convert capacitance to farads.", "Apply capacitor ripple relation for rectifier output filtering."]
        );
      }
    );
  },

  "capacitive-reactance-calculator": (calculator) => {
    const formula = "Xc = 1 / (2 * pi * f * C)";
    return createDefinition(
      calculator,
      formula,
      "capacitor",
      [
        { id: "frequencyHz", label: "Frequency", unit: "Hz", placeholder: "1000", required: true },
        { id: "capacitanceUf", label: "Capacitance", unit: "uF", placeholder: "0.1", required: true },
      ],
      (values) => {
        const frequencyHz = toNumber(values.frequencyHz);
        const capacitanceUf = toNumber(values.capacitanceUf);

        if (frequencyHz === undefined || capacitanceUf === undefined) {
          return idle(formula, "capacitor", ["Enter frequency and capacitance."]);
        }
        if (frequencyHz <= 0 || capacitanceUf <= 0) {
          return error(formula, "capacitor", ["Frequency and capacitance must be positive."]);
        }

        const c = capacitanceUf * 1e-6;
        const xc = 1 / (2 * Math.PI * frequencyHz * c);

        return ok(
          formula,
          "capacitor",
          { label: "Capacitive Reactance", value: round(xc, 6), unit: "ohm" },
          [{ label: "Frequency", value: round(frequencyHz, 4), unit: "Hz" }],
          [{ label: "Capacitive Reactance", value: round(xc / 1000, 6), unit: "kohm" }],
          ["Convert capacitance to farads.", "Apply AC reactance formula for capacitors."]
        );
      }
    );
  },

  "energy-stored-in-capacitor-calculator": (calculator) => {
    const formula = "E = 0.5 * C * V^2";
    return createDefinition(
      calculator,
      formula,
      "capacitor",
      [
        { id: "capacitanceUf", label: "Capacitance", unit: "uF", placeholder: "220", required: true },
        { id: "voltage", label: "Voltage", unit: "V", placeholder: "12", required: true },
      ],
      (values) => {
        const capacitanceUf = toNumber(values.capacitanceUf);
        const voltage = toNumber(values.voltage);

        if (capacitanceUf === undefined || voltage === undefined) {
          return idle(formula, "capacitor", ["Enter capacitance and voltage."]);
        }
        if (capacitanceUf <= 0 || voltage < 0) {
          return error(formula, "capacitor", ["Capacitance must be positive and voltage non-negative."]);
        }

        const c = capacitanceUf * 1e-6;
        const energy = 0.5 * c * voltage * voltage;

        return ok(
          formula,
          "capacitor",
          { label: "Stored Energy", value: round(energy, 8), unit: "J" },
          [
            { label: "Capacitance", value: round(capacitanceUf, 6), unit: "uF" },
            { label: "Voltage", value: round(voltage, 6), unit: "V" },
          ],
          [{ label: "Stored Energy", value: round(energy * 1000, 6), unit: "mJ" }],
          ["Convert capacitance to farads.", "Evaluate energy stored in the electric field."]
        );
      }
    );
  },

  "inductors-in-series-calculator": (calculator) => {
    const formula = "Leq = L1 + L2 + ... + Ln";
    return createDefinition(
      calculator,
      formula,
      "inductor",
      [
        {
          id: "inductorsMh",
          label: "Inductor List",
          unit: "mH",
          placeholder: "1, 2.2, 4.7",
          inputType: "text",
          required: true,
        },
      ],
      (values) => {
        const inductors = parsePositiveList(values.inductorsMh);
        if (inductors.length === 0) {
          return idle(formula, "inductor", ["Enter one or more inductor values."]);
        }

        const leq = inductors.reduce((sum, value) => sum + value, 0);
        return ok(
          formula,
          "inductor",
          { label: "Equivalent Inductance", value: round(leq, 6), unit: "mH" },
          [{ label: "Inductor Count", value: inductors.length }],
          [{ label: "Equivalent Inductance", value: round(leq * 1000, 3), unit: "uH" }],
          ["Sum inductances directly for series-connected inductors."]
        );
      }
    );
  },

  "inductors-in-parallel-calculator": (calculator) => {
    const formula = "1 / Leq = 1 / L1 + 1 / L2 + ... + 1 / Ln";
    return createDefinition(
      calculator,
      formula,
      "inductor",
      [
        {
          id: "inductorsMh",
          label: "Inductor List",
          unit: "mH",
          placeholder: "1, 2.2, 4.7",
          inputType: "text",
          required: true,
        },
      ],
      (values) => {
        const inductors = parsePositiveList(values.inductorsMh);
        if (inductors.length < 2) {
          return idle(formula, "inductor", ["Enter at least two inductor values."]);
        }

        const reciprocal = inductors.reduce((sum, value) => sum + 1 / value, 0);
        if (reciprocal <= 0) {
          return error(formula, "inductor", ["Invalid inductor values."]);
        }
        const leq = 1 / reciprocal;

        return ok(
          formula,
          "inductor",
          { label: "Equivalent Inductance", value: round(leq, 6), unit: "mH" },
          [{ label: "Inductor Count", value: inductors.length }],
          [{ label: "Equivalent Inductance", value: round(leq * 1000, 3), unit: "uH" }],
          ["Sum reciprocal inductances and invert result."]
        );
      }
    );
  },

  "inductive-reactance-calculator": (calculator) => {
    const formula = "Xl = 2 * pi * f * L";
    return createDefinition(
      calculator,
      formula,
      "inductor",
      [
        { id: "frequencyHz", label: "Frequency", unit: "Hz", placeholder: "1000", required: true },
        { id: "inductanceMh", label: "Inductance", unit: "mH", placeholder: "10", required: true },
      ],
      (values) => {
        const frequencyHz = toNumber(values.frequencyHz);
        const inductanceMh = toNumber(values.inductanceMh);

        if (frequencyHz === undefined || inductanceMh === undefined) {
          return idle(formula, "inductor", ["Enter frequency and inductance."]);
        }
        if (frequencyHz <= 0 || inductanceMh <= 0) {
          return error(formula, "inductor", ["Frequency and inductance must be positive."]);
        }

        const inductanceH = inductanceMh * 1e-3;
        const xl = 2 * Math.PI * frequencyHz * inductanceH;

        return ok(
          formula,
          "inductor",
          { label: "Inductive Reactance", value: round(xl, 6), unit: "ohm" },
          [
            { label: "Frequency", value: round(frequencyHz, 4), unit: "Hz" },
            { label: "Inductance", value: round(inductanceMh, 4), unit: "mH" },
          ],
          [{ label: "Inductive Reactance", value: round(xl / 1000, 6), unit: "kohm" }],
          ["Convert mH to H.", "Apply Xl = 2*pi*f*L."]
        );
      }
    );
  },

  "rl-time-constant-calculator": (calculator) => {
    const formula = "tau = L / R";
    return createDefinition(
      calculator,
      formula,
      "inductor",
      [
        { id: "inductanceMh", label: "Inductance", unit: "mH", placeholder: "10", required: true },
        { id: "resistance", label: "Resistance", unit: "ohm", placeholder: "100", required: true },
      ],
      (values) => {
        const inductanceMh = toNumber(values.inductanceMh);
        const resistance = toNumber(values.resistance);

        if (inductanceMh === undefined || resistance === undefined) {
          return idle(formula, "inductor", ["Enter inductance and resistance."]);
        }
        if (inductanceMh <= 0 || resistance <= 0) {
          return error(formula, "inductor", ["Inductance and resistance must be positive."]);
        }

        const l = inductanceMh * 1e-3;
        const tau = l / resistance;

        return ok(
          formula,
          "inductor",
          { label: "RL Time Constant", value: round(tau, 9), unit: "s" },
          [{ label: "Inductance", value: round(inductanceMh, 4), unit: "mH" }],
          [
            { label: "Time Constant", value: round(tau * 1000, 6), unit: "ms" },
            { label: "Time Constant", value: round(tau * 1_000_000, 3), unit: "us" },
          ],
          ["Convert inductance to henry.", "Apply first-order RL response constant tau = L / R."]
        );
      }
    );
  },

  "coil-turns-calculator": (calculator) => {
    const formula = "N = sqrt(L * l / (mu0 * mur * A))";
    return createDefinition(
      calculator,
      formula,
      "inductor",
      [
        {
          id: "inductanceUh",
          label: "Target Inductance",
          unit: "uH",
          placeholder: "100",
          required: true,
        },
        { id: "coreAreaMm2", label: "Core Area", unit: "mm^2", placeholder: "25", required: true },
        { id: "pathLengthMm", label: "Magnetic Path Length", unit: "mm", placeholder: "80", required: true },
        { id: "relativeMu", label: "Relative Permeability", placeholder: "200", required: true },
      ],
      (values) => {
        const inductanceUh = toNumber(values.inductanceUh);
        const coreAreaMm2 = toNumber(values.coreAreaMm2);
        const pathLengthMm = toNumber(values.pathLengthMm);
        const relativeMu = toNumber(values.relativeMu);

        if (
          inductanceUh === undefined ||
          coreAreaMm2 === undefined ||
          pathLengthMm === undefined ||
          relativeMu === undefined
        ) {
          return idle(formula, "inductor", ["Enter target L, core area, path length, and relative permeability."]);
        }
        if (inductanceUh <= 0 || coreAreaMm2 <= 0 || pathLengthMm <= 0 || relativeMu <= 0) {
          return error(formula, "inductor", ["All values must be greater than zero."]);
        }

        const mu0 = 4 * Math.PI * 1e-7;
        const l = inductanceUh * 1e-6;
        const area = coreAreaMm2 * 1e-6;
        const path = pathLengthMm * 1e-3;
        const turns = Math.sqrt((l * path) / (mu0 * relativeMu * area));

        return ok(
          formula,
          "inductor",
          { label: "Estimated Turns", value: round(turns, 3), unit: "turns" },
          [
            { label: "Target Inductance", value: round(inductanceUh, 4), unit: "uH" },
            { label: "Relative Permeability", value: round(relativeMu, 3) },
          ],
          [{ label: "Rounded Turns", value: Math.max(1, Math.round(turns)), unit: "turns" }],
          ["Convert geometry to SI units.", "Rearrange magnetic inductance formula and solve for coil turns."],
          ["Use this as a starting estimate; fringing and gap effects change final turns in real cores."]
        );
      }
    );
  },

  "magnetic-energy-calculator": (calculator) => {
    const formula = "E = 0.5 * L * I^2";
    return createDefinition(
      calculator,
      formula,
      "inductor",
      [
        { id: "inductanceMh", label: "Inductance", unit: "mH", placeholder: "5", required: true },
        { id: "currentA", label: "Current", unit: "A", placeholder: "2", required: true },
      ],
      (values) => {
        const inductanceMh = toNumber(values.inductanceMh);
        const currentA = toNumber(values.currentA);

        if (inductanceMh === undefined || currentA === undefined) {
          return idle(formula, "inductor", ["Enter inductance and inductor current."]);
        }
        if (inductanceMh <= 0 || currentA < 0) {
          return error(formula, "inductor", ["Inductance must be positive and current non-negative."]);
        }

        const l = inductanceMh * 1e-3;
        const energy = 0.5 * l * currentA * currentA;

        return ok(
          formula,
          "inductor",
          { label: "Stored Magnetic Energy", value: round(energy, 9), unit: "J" },
          [
            { label: "Inductance", value: round(inductanceMh, 4), unit: "mH" },
            { label: "Current", value: round(currentA, 6), unit: "A" },
          ],
          [{ label: "Stored Energy", value: round(energy * 1000, 6), unit: "mJ" }],
          ["Convert inductance to henry.", "Apply energy storage relation for inductor magnetic field."]
        );
      }
    );
  },

  "rms-voltage-calculator": (calculator) => {
    const formula = "Vrms = Vpeak / sqrt(2) = Vpp / (2 * sqrt(2))";
    return createDefinition(
      calculator,
      formula,
      "ac",
      [
        { id: "vpeak", label: "Peak Voltage", unit: "V", placeholder: "10" },
        { id: "vpp", label: "Peak-to-Peak Voltage", unit: "V", placeholder: "20" },
      ],
      (values) => {
        const vpeak = toNumber(values.vpeak);
        const vpp = toNumber(values.vpp);

        if (vpeak === undefined && vpp === undefined) {
          return idle(formula, "ac", ["Enter either peak or peak-to-peak voltage."]);
        }

        const resolvedPeak = vpeak ?? (vpp ?? 0) / 2;
        if (resolvedPeak <= 0) {
          return error(formula, "ac", ["Voltage amplitude must be greater than zero."]);
        }

        const vrms = resolvedPeak / Math.sqrt(2);
        return ok(
          formula,
          "ac",
          { label: "RMS Voltage", value: round(vrms, 6), unit: "V" },
          [
            { label: "Peak Voltage", value: round(resolvedPeak, 6), unit: "V" },
            { label: "Peak-to-Peak", value: round(resolvedPeak * 2, 6), unit: "Vpp" },
          ],
          [],
          ["Resolve peak amplitude from provided input.", "Use sine-wave RMS conversion relation."]
        );
      }
    );
  },

  "peak-to-peak-converter": (calculator) => {
    const formula = "Vpeak = Vpp / 2, Vrms = Vpp / (2 * sqrt(2))";
    return createDefinition(
      calculator,
      formula,
      "ac",
      [{ id: "vpp", label: "Peak-to-Peak Voltage", unit: "V", placeholder: "20", required: true }],
      (values) => {
        const vpp = toNumber(values.vpp);
        if (vpp === undefined) {
          return idle(formula, "ac", ["Enter peak-to-peak voltage."]);
        }
        if (vpp <= 0) {
          return error(formula, "ac", ["Peak-to-peak voltage must be greater than zero."]);
        }

        const vpeak = vpp / 2;
        const vrms = vpeak / Math.sqrt(2);

        return ok(
          formula,
          "ac",
          { label: "Peak Voltage", value: round(vpeak, 6), unit: "V" },
          [{ label: "RMS Voltage", value: round(vrms, 6), unit: "V" }],
          [],
          ["Split Vpp into half-cycle amplitude.", "Convert peak to RMS for sine waveform."]
        );
      }
    );
  },

  "frequency-to-period-calculator": buildFrequencyPeriodDefinition,

  "sine-wave-calculator": (calculator) => {
    const formula = "v(t) = A * sin(2 * pi * f * t + phi)";
    return createDefinition(
      calculator,
      formula,
      "ac",
      [
        { id: "amplitude", label: "Amplitude", unit: "V", placeholder: "5", required: true },
        { id: "frequencyHz", label: "Frequency", unit: "Hz", placeholder: "50", required: true },
        { id: "phaseDeg", label: "Phase", unit: "deg", placeholder: "30", required: true },
        { id: "timeMs", label: "Time", unit: "ms", placeholder: "2", required: true },
      ],
      (values) => {
        const amplitude = toNumber(values.amplitude);
        const frequencyHz = toNumber(values.frequencyHz);
        const phaseDeg = toNumber(values.phaseDeg);
        const timeMs = toNumber(values.timeMs);

        if (
          amplitude === undefined ||
          frequencyHz === undefined ||
          phaseDeg === undefined ||
          timeMs === undefined
        ) {
          return idle(formula, "ac", ["Enter amplitude, frequency, phase, and time sample."]);
        }
        if (frequencyHz <= 0 || amplitude < 0) {
          return error(formula, "ac", ["Frequency must be positive and amplitude non-negative."]);
        }

        const omega = 2 * Math.PI * frequencyHz;
        const phaseRad = (phaseDeg * Math.PI) / 180;
        const t = timeMs * 1e-3;
        const instant = amplitude * Math.sin(omega * t + phaseRad);
        const period = 1 / frequencyHz;

        return ok(
          formula,
          "ac",
          { label: "Instantaneous Voltage", value: round(instant, 6), unit: "V" },
          [
            { label: "Angular Frequency", value: round(omega, 6), unit: "rad/s" },
            { label: "Period", value: round(period, 8), unit: "s" },
          ],
          [
            { label: "Period", value: round(period * 1000, 6), unit: "ms" },
            { label: "Instantaneous Voltage", value: round(instant * 1000, 3), unit: "mV" },
          ],
          ["Convert phase to radians.", "Evaluate sinusoid at selected time point."]
        );
      }
    );
  },

  "phase-shift-calculator": (calculator) => {
    const formula = "phase_deg = 360 * f * delta_t";
    return createDefinition(
      calculator,
      formula,
      "ac",
      [
        { id: "frequencyHz", label: "Frequency", unit: "Hz", placeholder: "1000", required: true },
        { id: "timeDelayUs", label: "Time Delay", unit: "us", placeholder: "50", required: true },
      ],
      (values) => {
        const frequencyHz = toNumber(values.frequencyHz);
        const timeDelayUs = toNumber(values.timeDelayUs);

        if (frequencyHz === undefined || timeDelayUs === undefined) {
          return idle(formula, "ac", ["Enter frequency and time delay."]);
        }
        if (frequencyHz <= 0 || timeDelayUs < 0) {
          return error(formula, "ac", ["Frequency must be positive and delay non-negative."]);
        }

        const delayS = timeDelayUs * 1e-6;
        const phase = 360 * frequencyHz * delayS;

        return ok(
          formula,
          "ac",
          { label: "Phase Shift", value: round(phase, 6), unit: "deg" },
          [{ label: "Time Delay", value: round(delayS, 9), unit: "s" }],
          [{ label: "Phase Shift", value: round((phase * Math.PI) / 180, 6), unit: "rad" }],
          ["Convert delay to seconds.", "Compute phase difference from waveform period relation."]
        );
      }
    );
  },

  "impedance-calculator": (calculator) => {
    const formula = "|Z| = sqrt(R^2 + (Xl - Xc)^2)";
    return createDefinition(
      calculator,
      formula,
      "ac",
      [
        { id: "resistance", label: "Resistance", unit: "ohm", placeholder: "10", required: true },
        { id: "inductanceMh", label: "Inductance", unit: "mH", placeholder: "5", required: true },
        { id: "capacitanceUf", label: "Capacitance", unit: "uF", placeholder: "47", required: true },
        { id: "frequencyHz", label: "Frequency", unit: "Hz", placeholder: "1000", required: true },
      ],
      (values) => {
        const resistance = toNumber(values.resistance);
        const inductanceMh = toNumber(values.inductanceMh);
        const capacitanceUf = toNumber(values.capacitanceUf);
        const frequencyHz = toNumber(values.frequencyHz);

        if (
          resistance === undefined ||
          inductanceMh === undefined ||
          capacitanceUf === undefined ||
          frequencyHz === undefined
        ) {
          return idle(formula, "ac", ["Enter R, L, C, and frequency."]);
        }
        if (resistance < 0 || inductanceMh <= 0 || capacitanceUf <= 0 || frequencyHz <= 0) {
          return error(formula, "ac", ["R must be non-negative; L, C, and frequency must be positive."]);
        }

        const l = inductanceMh * 1e-3;
        const c = capacitanceUf * 1e-6;
        const xl = 2 * Math.PI * frequencyHz * l;
        const xc = 1 / (2 * Math.PI * frequencyHz * c);
        const reactance = xl - xc;
        const z = Math.sqrt(resistance * resistance + reactance * reactance);

        return ok(
          formula,
          "ac",
          { label: "Impedance Magnitude", value: round(z, 6), unit: "ohm" },
          [
            { label: "Inductive Reactance", value: round(xl, 6), unit: "ohm" },
            { label: "Capacitive Reactance", value: round(xc, 6), unit: "ohm" },
            { label: "Net Reactance", value: round(reactance, 6), unit: "ohm" },
          ],
          [],
          ["Compute XL and XC at the selected frequency.", "Combine resistance and net reactance to obtain impedance magnitude."]
        );
      }
    );
  },

  "rlc-resonance-calculator": (calculator) => {
    const formula = "fr = 1 / (2 * pi * sqrt(L * C)), Q = (1 / R) * sqrt(L / C)";
    return createDefinition(
      calculator,
      formula,
      "ac",
      [
        { id: "inductanceMh", label: "Inductance", unit: "mH", placeholder: "10", required: true },
        { id: "capacitanceUf", label: "Capacitance", unit: "uF", placeholder: "0.1", required: true },
        { id: "resistance", label: "Series Resistance", unit: "ohm", placeholder: "5", required: true },
      ],
      (values) => {
        const inductanceMh = toNumber(values.inductanceMh);
        const capacitanceUf = toNumber(values.capacitanceUf);
        const resistance = toNumber(values.resistance);

        if (inductanceMh === undefined || capacitanceUf === undefined || resistance === undefined) {
          return idle(formula, "ac", ["Enter L, C, and series resistance."]);
        }
        if (inductanceMh <= 0 || capacitanceUf <= 0 || resistance <= 0) {
          return error(formula, "ac", ["L, C, and R must all be greater than zero."]);
        }

        const l = inductanceMh * 1e-3;
        const c = capacitanceUf * 1e-6;
        const fr = 1 / (2 * Math.PI * Math.sqrt(l * c));
        const q = Math.sqrt(l / c) / resistance;
        const bandwidth = fr / q;

        return ok(
          formula,
          "ac",
          { label: "Resonant Frequency", value: round(fr, 6), unit: "Hz" },
          [
            { label: "Quality Factor", value: round(q, 6) },
            { label: "Bandwidth", value: round(bandwidth, 6), unit: "Hz" },
          ],
          [{ label: "Resonant Frequency", value: round(fr / 1000, 6), unit: "kHz" }],
          ["Convert L and C to SI units.", "Compute resonance and derived quality metrics for a series RLC network."]
        );
      }
    );
  },

  "filter-cutoff-frequency-calculator": (calculator) => {
    const formula = "fc = 1 / (2 * pi * R * C)";
    return createDefinition(
      calculator,
      formula,
      "ac",
      [
        { id: "resistance", label: "Resistance", unit: "ohm", placeholder: "1000", required: true },
        { id: "capacitanceUf", label: "Capacitance", unit: "uF", placeholder: "0.1", required: true },
      ],
      (values) => {
        const resistance = toNumber(values.resistance);
        const capacitanceUf = toNumber(values.capacitanceUf);

        if (resistance === undefined || capacitanceUf === undefined) {
          return idle(formula, "ac", ["Enter resistance and capacitance."]);
        }
        if (resistance <= 0 || capacitanceUf <= 0) {
          return error(formula, "ac", ["Resistance and capacitance must be greater than zero."]);
        }

        const c = capacitanceUf * 1e-6;
        const fc = 1 / (2 * Math.PI * resistance * c);

        return ok(
          formula,
          "ac",
          { label: "Cutoff Frequency", value: round(fc, 6), unit: "Hz" },
          [
            { label: "Resistance", value: round(resistance, 4), unit: "ohm" },
            { label: "Capacitance", value: round(capacitanceUf, 4), unit: "uF" },
          ],
          [{ label: "Cutoff Frequency", value: round(fc / 1000, 6), unit: "kHz" }],
          ["Apply first-order RC cutoff equation."]
        );
      }
    );
  },

  "op-amp-gain-calculator": (calculator) => {
    const formula = "Av = Vout / Vin, Gain_dB = 20 * log10(|Av|)";
    return createDefinition(
      calculator,
      formula,
      "ac",
      [
        { id: "vin", label: "Input Voltage", unit: "V", placeholder: "0.1", required: true },
        { id: "vout", label: "Output Voltage", unit: "V", placeholder: "2", required: true },
      ],
      (values) => {
        const vin = toNumber(values.vin);
        const vout = toNumber(values.vout);

        if (vin === undefined || vout === undefined) {
          return idle(formula, "ac", ["Enter input and output signal voltages."]);
        }
        if (vin === 0) {
          return error(formula, "ac", ["Input voltage cannot be zero when computing gain."]);
        }

        const av = vout / vin;
        const gainDb = 20 * Math.log10(Math.abs(av));

        return ok(
          formula,
          "ac",
          { label: "Voltage Gain", value: round(av, 6), unit: "V/V" },
          [{ label: "Gain", value: round(gainDb, 6), unit: "dB" }],
          [],
          ["Compute linear voltage gain ratio.", "Convert linear gain to logarithmic decibel form."]
        );
      }
    );
  },

  "non-inverting-amplifier-calculator": (calculator) => {
    const formula = "Av = 1 + Rf / Rg";
    return createDefinition(
      calculator,
      formula,
      "ac",
      [
        { id: "rf", label: "Feedback Resistor", unit: "ohm", placeholder: "10000", required: true },
        { id: "rg", label: "Ground Resistor", unit: "ohm", placeholder: "1000", required: true },
        { id: "vin", label: "Input Voltage", unit: "V", placeholder: "0.2", required: true },
      ],
      (values) => {
        const rf = toNumber(values.rf);
        const rg = toNumber(values.rg);
        const vin = toNumber(values.vin);

        if (rf === undefined || rg === undefined || vin === undefined) {
          return idle(formula, "ac", ["Enter Rf, Rg, and input voltage."]);
        }
        if (rf <= 0 || rg <= 0) {
          return error(formula, "ac", ["Rf and Rg must be greater than zero."]);
        }

        const gain = 1 + rf / rg;
        const vout = vin * gain;

        return ok(
          formula,
          "ac",
          { label: "Closed-Loop Gain", value: round(gain, 6), unit: "V/V" },
          [{ label: "Output Voltage", value: round(vout, 6), unit: "V" }],
          [{ label: "Gain", value: round(20 * Math.log10(gain), 6), unit: "dB" }],
          ["Evaluate non-inverting gain equation.", "Multiply gain by input to estimate output level."]
        );
      }
    );
  },

  "inverting-amplifier-calculator": (calculator) => {
    const formula = "Av = -Rf / Rin";
    return createDefinition(
      calculator,
      formula,
      "ac",
      [
        { id: "rf", label: "Feedback Resistor", unit: "ohm", placeholder: "10000", required: true },
        { id: "rin", label: "Input Resistor", unit: "ohm", placeholder: "1000", required: true },
        { id: "vin", label: "Input Voltage", unit: "V", placeholder: "0.2", required: true },
      ],
      (values) => {
        const rf = toNumber(values.rf);
        const rin = toNumber(values.rin);
        const vin = toNumber(values.vin);

        if (rf === undefined || rin === undefined || vin === undefined) {
          return idle(formula, "ac", ["Enter Rf, Rin, and input voltage."]);
        }
        if (rf <= 0 || rin <= 0) {
          return error(formula, "ac", ["Rf and Rin must be greater than zero."]);
        }

        const gain = -rf / rin;
        const vout = vin * gain;

        return ok(
          formula,
          "ac",
          { label: "Closed-Loop Gain", value: round(gain, 6), unit: "V/V" },
          [{ label: "Output Voltage", value: round(vout, 6), unit: "V" }],
          [{ label: "Gain Magnitude", value: round(20 * Math.log10(Math.abs(gain)), 6), unit: "dB" }],
          ["Evaluate inverting gain relation with sign inversion.", "Multiply gain by input for output estimate."]
        );
      }
    );
  },

  "comparator-threshold-calculator": (calculator) => {
    const formula = "Vth = Vcc * R2 / (R1 + R2)";
    return createDefinition(
      calculator,
      formula,
      "divider",
      [
        { id: "vcc", label: "Supply Voltage", unit: "V", placeholder: "5", required: true },
        { id: "r1", label: "Upper Resistor", unit: "ohm", placeholder: "10000", required: true },
        { id: "r2", label: "Lower Resistor", unit: "ohm", placeholder: "10000", required: true },
      ],
      (values) => {
        const vcc = toNumber(values.vcc);
        const r1 = toNumber(values.r1);
        const r2 = toNumber(values.r2);

        if (vcc === undefined || r1 === undefined || r2 === undefined) {
          return idle(formula, "divider", ["Enter supply and both resistor values."]);
        }
        if (vcc <= 0 || r1 <= 0 || r2 <= 0) {
          return error(formula, "divider", ["All values must be greater than zero."]);
        }

        const threshold = vcc * (r2 / (r1 + r2));

        return ok(
          formula,
          "divider",
          { label: "Comparator Threshold", value: round(threshold, 6), unit: "V" },
          [{ label: "Divider Ratio", value: round(r2 / (r1 + r2), 6) }],
          [],
          ["Compute resistor divider ratio.", "Scale supply voltage to obtain trigger threshold."]
        );
      }
    );
  },

  "db-gain-calculator": (calculator) => {
    const formula = "Gain_dB = 20 * log10(Vout / Vin)";
    return createDefinition(
      calculator,
      formula,
      "ac",
      [
        { id: "vin", label: "Input Level", unit: "V", placeholder: "0.1", required: true },
        { id: "vout", label: "Output Level", unit: "V", placeholder: "1", required: true },
      ],
      (values) => {
        const vin = toNumber(values.vin);
        const vout = toNumber(values.vout);

        if (vin === undefined || vout === undefined) {
          return idle(formula, "ac", ["Enter input and output signal levels."]);
        }
        if (vin <= 0 || vout <= 0) {
          return error(formula, "ac", ["Both signal levels must be greater than zero."]);
        }

        const db = 20 * Math.log10(vout / vin);
        const ratio = vout / vin;

        return ok(
          formula,
          "ac",
          { label: "Voltage Gain", value: round(db, 6), unit: "dB" },
          [{ label: "Linear Gain", value: round(ratio, 6), unit: "V/V" }],
          [],
          ["Compute linear ratio.", "Convert to decibels using 20*log10(ratio)."]
        );
      }
    );
  },

  "signal-to-noise-ratio-calculator": (calculator) => {
    const formula = "SNR_dB = 20 * log10(Vsignal / Vnoise)";
    return createDefinition(
      calculator,
      formula,
      "ac",
      [
        { id: "signal", label: "Signal RMS", unit: "V", placeholder: "1", required: true },
        { id: "noise", label: "Noise RMS", unit: "V", placeholder: "0.01", required: true },
      ],
      (values) => {
        const signal = toNumber(values.signal);
        const noise = toNumber(values.noise);

        if (signal === undefined || noise === undefined) {
          return idle(formula, "ac", ["Enter signal and noise RMS values."]);
        }
        if (signal <= 0 || noise <= 0) {
          return error(formula, "ac", ["Signal and noise values must be greater than zero."]);
        }

        const snr = 20 * Math.log10(signal / noise);

        return ok(
          formula,
          "ac",
          { label: "SNR", value: round(snr, 6), unit: "dB" },
          [{ label: "Signal/Noise Ratio", value: round(signal / noise, 6) }],
          [],
          ["Compute RMS amplitude ratio.", "Convert ratio to dB for SNR reporting."]
        );
      }
    );
  },

  "555-timer-monostable-calculator": (calculator) => {
    const formula = "T = 1.1 * R * C";
    return createDefinition(
      calculator,
      formula,
      "timer555",
      [
        { id: "resistance", label: "Resistance", unit: "ohm", placeholder: "10000", required: true },
        { id: "capacitanceUf", label: "Capacitance", unit: "uF", placeholder: "10", required: true },
      ],
      (values) => {
        const resistance = toNumber(values.resistance);
        const capacitanceUf = toNumber(values.capacitanceUf);

        if (resistance === undefined || capacitanceUf === undefined) {
          return idle(formula, "timer555", ["Enter R and C values."]);
        }
        if (resistance <= 0 || capacitanceUf <= 0) {
          return error(formula, "timer555", ["R and C must be greater than zero."]);
        }

        const c = capacitanceUf * 1e-6;
        const pulseWidth = 1.1 * resistance * c;

        return ok(
          formula,
          "timer555",
          { label: "Pulse Width", value: round(pulseWidth, 6), unit: "s" },
          [{ label: "Re-trigger Rate Limit", value: round(1 / pulseWidth, 6), unit: "Hz" }],
          [{ label: "Pulse Width", value: round(pulseWidth * 1000, 4), unit: "ms" }],
          ["Convert capacitance to farads.", "Apply monostable one-shot timing equation."]
        );
      }
    );
  },

  "crystal-frequency-divider-calculator": (calculator) => {
    const formula = "Fout = Fin / N";
    return createDefinition(
      calculator,
      formula,
      "pwm",
      [
        { id: "inputFrequency", label: "Input Frequency", unit: "Hz", placeholder: "8000000", required: true },
        { id: "divider", label: "Divider", placeholder: "8", required: true },
      ],
      (values) => {
        const inputFrequency = toNumber(values.inputFrequency);
        const divider = toNumber(values.divider);

        if (inputFrequency === undefined || divider === undefined) {
          return idle(formula, "pwm", ["Enter crystal frequency and divider value."]);
        }
        if (inputFrequency <= 0 || divider <= 0) {
          return error(formula, "pwm", ["Frequency and divider must be greater than zero."]);
        }

        const outputFrequency = inputFrequency / divider;

        return ok(
          formula,
          "pwm",
          { label: "Output Frequency", value: round(outputFrequency, 6), unit: "Hz" },
          [{ label: "Divider", value: round(divider, 6) }],
          [
            { label: "Output Frequency", value: round(outputFrequency / 1000, 6), unit: "kHz" },
            { label: "Output Frequency", value: round(outputFrequency / 1_000_000, 6), unit: "MHz" },
          ],
          ["Divide source clock by selected integer ratio."]
        );
      }
    );
  },

  "duty-cycle-calculator": (calculator) => {
    const formula = "Duty = Ton / (Ton + Toff) * 100";
    return createDefinition(
      calculator,
      formula,
      "pwm",
      [
        { id: "tonUs", label: "On Time", unit: "us", placeholder: "50", required: true },
        { id: "toffUs", label: "Off Time", unit: "us", placeholder: "50", required: true },
      ],
      (values) => {
        const tonUs = toNumber(values.tonUs);
        const toffUs = toNumber(values.toffUs);

        if (tonUs === undefined || toffUs === undefined) {
          return idle(formula, "pwm", ["Enter on-time and off-time."]);
        }
        if (tonUs < 0 || toffUs < 0 || tonUs + toffUs <= 0) {
          return error(formula, "pwm", ["On/off times must be non-negative and not both zero."]);
        }

        const periodUs = tonUs + toffUs;
        const duty = (tonUs / periodUs) * 100;
        const frequency = 1_000_000 / periodUs;

        return ok(
          formula,
          "pwm",
          { label: "Duty Cycle", value: round(duty, 6), unit: "%" },
          [
            { label: "Period", value: round(periodUs, 6), unit: "us" },
            { label: "Frequency", value: round(frequency, 6), unit: "Hz" },
          ],
          [{ label: "Frequency", value: round(frequency / 1000, 6), unit: "kHz" }],
          ["Compute total period from Ton + Toff.", "Calculate duty ratio and waveform frequency."]
        );
      }
    );
  },

  "oscillator-frequency-calculator": (calculator) => {
    const formula = "f = 1 / (2 * pi * sqrt(L * C))";
    return createDefinition(
      calculator,
      formula,
      "ac",
      [
        { id: "inductanceUh", label: "Inductance", unit: "uH", placeholder: "10", required: true },
        { id: "capacitancePf", label: "Capacitance", unit: "pF", placeholder: "100", required: true },
      ],
      (values) => {
        const inductanceUh = toNumber(values.inductanceUh);
        const capacitancePf = toNumber(values.capacitancePf);

        if (inductanceUh === undefined || capacitancePf === undefined) {
          return idle(formula, "ac", ["Enter tank inductor and capacitor values."]);
        }
        if (inductanceUh <= 0 || capacitancePf <= 0) {
          return error(formula, "ac", ["L and C must be greater than zero."]);
        }

        const l = inductanceUh * 1e-6;
        const c = capacitancePf * 1e-12;
        const frequency = 1 / (2 * Math.PI * Math.sqrt(l * c));

        return ok(
          formula,
          "ac",
          { label: "Oscillation Frequency", value: round(frequency, 6), unit: "Hz" },
          [
            { label: "Inductance", value: round(inductanceUh, 4), unit: "uH" },
            { label: "Capacitance", value: round(capacitancePf, 4), unit: "pF" },
          ],
          [
            { label: "Oscillation Frequency", value: round(frequency / 1000, 6), unit: "kHz" },
            { label: "Oscillation Frequency", value: round(frequency / 1_000_000, 6), unit: "MHz" },
          ],
          ["Convert L and C into SI units.", "Apply LC resonance equation used in oscillator tanks."]
        );
      }
    );
  },

  "clock-divider-calculator": (calculator) => {
    const formula = "Fout = Fin / N";
    return createDefinition(
      calculator,
      formula,
      "pwm",
      [
        { id: "fin", label: "Input Clock", unit: "Hz", placeholder: "16000000", required: true },
        { id: "divider", label: "Divider", placeholder: "64", required: true },
      ],
      (values) => {
        const fin = toNumber(values.fin);
        const divider = toNumber(values.divider);

        if (fin === undefined || divider === undefined) {
          return idle(formula, "pwm", ["Enter input clock and divider."]);
        }
        if (fin <= 0 || divider <= 0) {
          return error(formula, "pwm", ["Input clock and divider must be greater than zero."]);
        }

        const fout = fin / divider;

        return ok(
          formula,
          "pwm",
          { label: "Output Clock", value: round(fout, 6), unit: "Hz" },
          [{ label: "Input Clock", value: round(fin, 3), unit: "Hz" }],
          [
            { label: "Output Clock", value: round(fout / 1000, 6), unit: "kHz" },
            { label: "Output Clock", value: round(fout / 1_000_000, 6), unit: "MHz" },
          ],
          ["Apply digital divider relation Fout = Fin / N."]
        );
      }
    );
  },

  "pll-frequency-calculator": (calculator) => {
    const formula = "Fout = Fin * N / (R * P)";
    return createDefinition(
      calculator,
      formula,
      "pwm",
      [
        { id: "fin", label: "Reference Frequency", unit: "Hz", placeholder: "10000000", required: true },
        { id: "n", label: "Feedback Multiplier N", placeholder: "24", required: true },
        { id: "r", label: "Reference Divider R", placeholder: "1", required: true },
        { id: "p", label: "Output Divider P", placeholder: "2", required: true },
      ],
      (values) => {
        const fin = toNumber(values.fin);
        const n = toNumber(values.n);
        const r = toNumber(values.r);
        const p = toNumber(values.p);

        if (fin === undefined || n === undefined || r === undefined || p === undefined) {
          return idle(formula, "pwm", ["Enter reference frequency and PLL divider/multiplier values."]);
        }
        if (fin <= 0 || n <= 0 || r <= 0 || p <= 0) {
          return error(formula, "pwm", ["All PLL values must be greater than zero."]);
        }

        const fout = (fin * n) / (r * p);
        const vco = (fin * n) / r;

        return ok(
          formula,
          "pwm",
          { label: "PLL Output Frequency", value: round(fout, 6), unit: "Hz" },
          [{ label: "VCO Frequency", value: round(vco, 6), unit: "Hz" }],
          [
            { label: "PLL Output", value: round(fout / 1_000_000, 6), unit: "MHz" },
            { label: "VCO", value: round(vco / 1_000_000, 6), unit: "MHz" },
          ],
          ["Multiply reference by feedback ratio.", "Apply reference and output divider factors."]
        );
      }
    );
  },

  "binary-calculator": (calculator) => {
    const formula = "Result = A op B (base-2)";
    return createDefinition(
      calculator,
      formula,
      "digital",
      [
        { id: "a", label: "Binary A", placeholder: "1010", required: true, inputType: "text" },
        { id: "b", label: "Binary B", placeholder: "0011", required: true, inputType: "text" },
        {
          id: "op",
          label: "Operation (add/sub/and/or/xor)",
          placeholder: "add",
          required: true,
          inputType: "text",
        },
      ],
      (values) => {
        const aRaw = (values.a ?? "").trim();
        const bRaw = (values.b ?? "").trim();
        const op = (values.op ?? "add").trim().toLowerCase();

        if (!aRaw || !bRaw) {
          return idle(formula, "digital", ["Enter both binary operands."]);
        }
        if (!/^[01]+$/.test(aRaw) || !/^[01]+$/.test(bRaw)) {
          return error(formula, "digital", ["Operands must contain only binary digits 0 and 1."]);
        }

        const a = Number.parseInt(aRaw, 2);
        const b = Number.parseInt(bRaw, 2);

        let resultNumber: number;
        if (op === "add") {
          resultNumber = a + b;
        } else if (op === "sub") {
          resultNumber = a - b;
        } else if (op === "and") {
          resultNumber = a & b;
        } else if (op === "or") {
          resultNumber = a | b;
        } else if (op === "xor") {
          resultNumber = a ^ b;
        } else {
          return error(formula, "digital", ["Operation must be one of add/sub/and/or/xor."]);
        }

        const sign = resultNumber < 0 ? "-" : "";
        const absResult = Math.abs(resultNumber);
        const resultBinary = `${sign}${absResult.toString(2)}`;

        return ok(
          formula,
          "digital",
          { label: "Binary Result", value: resultBinary },
          [
            { label: "Decimal Result", value: resultNumber },
            { label: "Hex Result", value: `${sign}0x${absResult.toString(16).toUpperCase()}` },
          ],
          [],
          ["Parse both binary operands.", `Apply ${op.toUpperCase()} operation in integer domain.`, "Convert back to binary/hex forms."]
        );
      }
    );
  },

  "hex-calculator": (calculator) => {
    const formula = "Result = A op B (base-16)";
    return createDefinition(
      calculator,
      formula,
      "digital",
      [
        { id: "a", label: "Hex A", placeholder: "1A", required: true, inputType: "text" },
        { id: "b", label: "Hex B", placeholder: "0F", required: true, inputType: "text" },
        {
          id: "op",
          label: "Operation (add/sub/and/or/xor)",
          placeholder: "add",
          required: true,
          inputType: "text",
        },
      ],
      (values) => {
        const aRaw = (values.a ?? "").trim().replace(/^0x/i, "");
        const bRaw = (values.b ?? "").trim().replace(/^0x/i, "");
        const op = (values.op ?? "add").trim().toLowerCase();

        if (!aRaw || !bRaw) {
          return idle(formula, "digital", ["Enter both hexadecimal operands."]);
        }
        if (!/^[0-9a-fA-F]+$/.test(aRaw) || !/^[0-9a-fA-F]+$/.test(bRaw)) {
          return error(formula, "digital", ["Operands must be valid hexadecimal values."]);
        }

        const a = Number.parseInt(aRaw, 16);
        const b = Number.parseInt(bRaw, 16);
        let resultNumber: number;

        if (op === "add") {
          resultNumber = a + b;
        } else if (op === "sub") {
          resultNumber = a - b;
        } else if (op === "and") {
          resultNumber = a & b;
        } else if (op === "or") {
          resultNumber = a | b;
        } else if (op === "xor") {
          resultNumber = a ^ b;
        } else {
          return error(formula, "digital", ["Operation must be one of add/sub/and/or/xor."]);
        }

        const sign = resultNumber < 0 ? "-" : "";
        const absResult = Math.abs(resultNumber);

        return ok(
          formula,
          "digital",
          { label: "Hex Result", value: `${sign}0x${absResult.toString(16).toUpperCase()}` },
          [
            { label: "Decimal Result", value: resultNumber },
            { label: "Binary Result", value: `${sign}${absResult.toString(2)}` },
          ],
          [],
          ["Parse hexadecimal operands.", `Apply ${op.toUpperCase()} integer operation.`, "Convert result back to hex and binary."]
        );
      }
    );
  },

  "decimal-to-binary-converter": buildDecimalToBinaryDefinition,
  "binary-to-decimal-converter": buildBinaryToDecimalDefinition,

  "bcd-converter": (calculator) => {
    const formula = "BCD packs each decimal digit into 4 bits";
    return createDefinition(
      calculator,
      formula,
      "digital",
      [{ id: "decimal", label: "Decimal Number", placeholder: "259", required: true }],
      (values) => {
        const decimal = toNumber(values.decimal);
        if (decimal === undefined) {
          return idle(formula, "digital", ["Enter a decimal integer."]);
        }
        if (!Number.isInteger(decimal) || decimal < 0) {
          return error(formula, "digital", ["Use a non-negative integer for BCD conversion."]);
        }

        const digits = String(decimal).split("");
        const bcd = digits.map((digit) => Number.parseInt(digit, 10).toString(2).padStart(4, "0")).join(" ");

        return ok(
          formula,
          "digital",
          { label: "Packed BCD", value: bcd },
          [{ label: "Decimal", value: decimal }],
          [{ label: "Binary", value: decimal.toString(2) }],
          ["Split decimal value into individual digits.", "Encode each digit as 4-bit BCD nibble."]
        );
      }
    );
  },

  "gray-code-converter": (calculator) => {
    const formula = "Gray = Binary XOR (Binary >> 1)";
    return createDefinition(
      calculator,
      formula,
      "digital",
      [{ id: "decimal", label: "Decimal Value", placeholder: "10", required: true }],
      (values) => {
        const decimal = toNumber(values.decimal);
        if (decimal === undefined) {
          return idle(formula, "digital", ["Enter a non-negative integer value."]);
        }
        if (!Number.isInteger(decimal) || decimal < 0) {
          return error(formula, "digital", ["Use a non-negative integer."]);
        }

        const gray = binaryToGray(decimal);
        const binary = decimal.toString(2);
        const grayBits = gray.toString(2);
        const backToBinary = grayToBinary(gray);

        return ok(
          formula,
          "digital",
          { label: "Gray Code", value: grayBits },
          [
            { label: "Binary", value: binary },
            { label: "Gray as Decimal", value: gray },
            { label: "Decoded Gray", value: backToBinary },
          ],
          [],
          ["Convert decimal to binary domain.", "Generate Gray code via bitwise XOR transform.", "Decode Gray to verify conversion consistency."]
        );
      }
    );
  },

  "logic-gate-truth-table-generator": (calculator) => {
    const formula = "Gate outputs are evaluated from input bits A and B";
    return createDefinition(
      calculator,
      formula,
      "digital",
      [
        { id: "a", label: "Input A (0 or 1)", placeholder: "1", required: true },
        { id: "b", label: "Input B (0 or 1)", placeholder: "0", required: true },
      ],
      (values) => {
        const a = toNumber(values.a);
        const b = toNumber(values.b);

        if (a === undefined || b === undefined) {
          return idle(formula, "digital", ["Enter logic inputs A and B as 0 or 1."]);
        }
        if (!(a === 0 || a === 1) || !(b === 0 || b === 1)) {
          return error(formula, "digital", ["Inputs must be exactly 0 or 1."]);
        }

        const and = a & b;
        const or = a | b;
        const xor = a ^ b;
        const nand = and ? 0 : 1;
        const nor = or ? 0 : 1;
        const xnor = xor ? 0 : 1;

        return ok(
          formula,
          "digital",
          { label: "AND", value: and },
          [
            { label: "OR", value: or },
            { label: "XOR", value: xor },
            { label: "NAND", value: nand },
            { label: "NOR", value: nor },
            { label: "XNOR", value: xnor },
          ],
          [],
          ["Evaluate basic logic operators using binary inputs."]
        );
      }
    );
  },

  "karnaugh-map-solver": (calculator) => {
    const formula = "SOP simplification using Quine-McCluskey (2-4 variables)";
    return createDefinition(
      calculator,
      formula,
      "digital",
      [
        { id: "variables", label: "Variable Count", placeholder: "3", required: true },
        {
          id: "minterms",
          label: "Minterms",
          placeholder: "1,3,5,7",
          inputType: "text",
          required: true,
        },
        {
          id: "dontCares",
          label: "Dont Cares",
          placeholder: "0,2",
          inputType: "text",
        },
      ],
      (values) => {
        const variables = toNumber(values.variables);
        const minterms = parseIntegerList(values.minterms);
        const dontCares = parseIntegerList(values.dontCares);

        if (variables === undefined) {
          return idle(formula, "digital", ["Enter variable count and minterm list."]);
        }
        if (!Number.isInteger(variables) || variables < 2 || variables > 4) {
          return error(formula, "digital", ["Variable count must be an integer from 2 to 4."]);
        }

        const maxTerm = 2 ** variables - 1;
        const mintermValid = minterms.every((term) => term >= 0 && term <= maxTerm);
        const dontCareValid = dontCares.every((term) => term >= 0 && term <= maxTerm);

        if (!mintermValid || !dontCareValid) {
          return error(formula, "digital", ["Minterms/dont-cares exceed range for selected variable count."]);
        }
        if (minterms.length === 0) {
          return idle(formula, "digital", ["Provide at least one minterm to simplify."]);
        }

        const simplified = simplifyBooleanMinterms(minterms, dontCares, variables);

        return ok(
          formula,
          "digital",
          { label: "Simplified SOP", value: simplified },
          [
            { label: "Variables", value: variables },
            { label: "Minterm Count", value: minterms.length },
          ],
          [],
          [
            "Group and combine implicants by one-bit difference.",
            "Select prime implicants that cover required minterms.",
          ]
        );
      }
    );
  },

  "boolean-algebra-simplifier": (calculator) => {
    const formula = "Canonical SOP from minterms, simplified by implicant reduction";
    return createDefinition(
      calculator,
      formula,
      "digital",
      [
        { id: "variables", label: "Variable Count", placeholder: "3", required: true },
        {
          id: "minterms",
          label: "Minterms",
          placeholder: "1,2,3,5",
          inputType: "text",
          required: true,
        },
      ],
      (values) => {
        const variables = toNumber(values.variables);
        const minterms = parseIntegerList(values.minterms);

        if (variables === undefined) {
          return idle(formula, "digital", ["Enter variable count and minterms."]);
        }
        if (!Number.isInteger(variables) || variables < 2 || variables > 4) {
          return error(formula, "digital", ["Variable count must be an integer between 2 and 4."]);
        }

        const maxTerm = 2 ** variables - 1;
        if (minterms.length === 0) {
          return idle(formula, "digital", ["Provide at least one minterm."]);
        }
        if (minterms.some((term) => term < 0 || term > maxTerm)) {
          return error(formula, "digital", ["Minterms exceed selected variable range."]);
        }

        const uniqueMinterms = [...new Set(minterms)].sort((a, b) => a - b);
        const canonical = uniqueMinterms.map((m) => `m${m}`).join(" + ");
        const simplified = simplifyBooleanMinterms(uniqueMinterms, [], variables);

        return ok(
          formula,
          "digital",
          { label: "Simplified Expression", value: simplified },
          [{ label: "Canonical SOP", value: canonical }],
          [],
          ["Build canonical minterm form.", "Run implicant simplification for reduced SOP expression."]
        );
      }
    );
  },

  "flip-flop-timing-calculator": (calculator) => {
    const formula = "Tclk >= tclk_q + tcomb + tsetup";
    return createDefinition(
      calculator,
      formula,
      "digital",
      [
        { id: "tclkqNs", label: "Clock-to-Q", unit: "ns", placeholder: "1.5", required: true },
        { id: "tcombNs", label: "Combinational Delay", unit: "ns", placeholder: "4", required: true },
        { id: "tsetupNs", label: "Setup Time", unit: "ns", placeholder: "1", required: true },
      ],
      (values) => {
        const tclkqNs = toNumber(values.tclkqNs);
        const tcombNs = toNumber(values.tcombNs);
        const tsetupNs = toNumber(values.tsetupNs);

        if (tclkqNs === undefined || tcombNs === undefined || tsetupNs === undefined) {
          return idle(formula, "digital", ["Enter timing path values for flip-flop analysis."]);
        }
        if (tclkqNs < 0 || tcombNs < 0 || tsetupNs < 0) {
          return error(formula, "digital", ["Timing values cannot be negative."]);
        }

        const minClockNs = tclkqNs + tcombNs + tsetupNs;
        const fmax = minClockNs > 0 ? 1e9 / minClockNs : 0;

        return ok(
          formula,
          "digital",
          { label: "Minimum Clock Period", value: round(minClockNs, 6), unit: "ns" },
          [{ label: "Maximum Clock Frequency", value: round(fmax, 6), unit: "Hz" }],
          [{ label: "Maximum Clock", value: round(fmax / 1_000_000, 6), unit: "MHz" }],
          ["Sum data-path delay and setup requirement.", "Invert required clock period to estimate fmax."]
        );
      }
    );
  },

  "counter-frequency-calculator": (calculator) => {
    const formula = "Fout = Fin / 2^N";
    return createDefinition(
      calculator,
      formula,
      "digital",
      [
        { id: "fin", label: "Input Frequency", unit: "Hz", placeholder: "1000000", required: true },
        { id: "stages", label: "Counter Stages", placeholder: "8", required: true },
      ],
      (values) => {
        const fin = toNumber(values.fin);
        const stages = toNumber(values.stages);

        if (fin === undefined || stages === undefined) {
          return idle(formula, "digital", ["Enter input frequency and number of counter stages."]);
        }
        if (fin <= 0 || !Number.isInteger(stages) || stages < 1) {
          return error(formula, "digital", ["Frequency must be positive and stages must be an integer >= 1."]);
        }

        const divider = 2 ** stages;
        const fout = fin / divider;

        return ok(
          formula,
          "digital",
          { label: "Output Frequency", value: round(fout, 6), unit: "Hz" },
          [{ label: "Divider Ratio", value: divider }],
          [{ label: "Output Frequency", value: round(fout / 1000, 6), unit: "kHz" }],
          ["Determine divide ratio from counter bits.", "Divide source clock by 2^N."]
        );
      }
    );
  },

  "shift-register-bit-calculator": (calculator) => {
    const formula = "TotalBits = stages * width, Latency = stages / Fclk";
    return createDefinition(
      calculator,
      formula,
      "digital",
      [
        { id: "stages", label: "Stages", placeholder: "8", required: true },
        { id: "width", label: "Bits per Stage", placeholder: "1", required: true },
        { id: "clockHz", label: "Clock", unit: "Hz", placeholder: "1000000", required: true },
      ],
      (values) => {
        const stages = toNumber(values.stages);
        const width = toNumber(values.width);
        const clockHz = toNumber(values.clockHz);

        if (stages === undefined || width === undefined || clockHz === undefined) {
          return idle(formula, "digital", ["Enter register stages, width, and shift clock."]);
        }
        if (!Number.isInteger(stages) || !Number.isInteger(width) || stages < 1 || width < 1 || clockHz <= 0) {
          return error(formula, "digital", ["Stages/width must be positive integers; clock must be positive."]);
        }

        const totalBits = stages * width;
        const latency = stages / clockHz;
        const bitRate = width * clockHz;

        return ok(
          formula,
          "digital",
          { label: "Storage Capacity", value: totalBits, unit: "bits" },
          [
            { label: "Shift Latency", value: round(latency, 9), unit: "s" },
            { label: "Bit Throughput", value: round(bitRate, 3), unit: "bps" },
          ],
          [{ label: "Shift Latency", value: round(latency * 1000, 6), unit: "ms" }],
          ["Multiply stage count by per-stage width to get storage.", "Compute propagation latency in clock cycles."]
        );
      }
    );
  },

  "propagation-delay-calculator": (calculator) => {
    const formula = "Ttotal = stages * tpd_stage";
    return createDefinition(
      calculator,
      formula,
      "digital",
      [
        { id: "stages", label: "Logic Stages", placeholder: "5", required: true },
        { id: "delayNs", label: "Per-Stage Delay", unit: "ns", placeholder: "2", required: true },
      ],
      (values) => {
        const stages = toNumber(values.stages);
        const delayNs = toNumber(values.delayNs);

        if (stages === undefined || delayNs === undefined) {
          return idle(formula, "digital", ["Enter stage count and per-stage delay."]);
        }
        if (!Number.isInteger(stages) || stages < 1 || delayNs < 0) {
          return error(formula, "digital", ["Stages must be integer >=1 and delay must be non-negative."]);
        }

        const totalDelayNs = stages * delayNs;
        const fmax = totalDelayNs > 0 ? 1e9 / totalDelayNs : 0;

        return ok(
          formula,
          "digital",
          { label: "Total Propagation Delay", value: round(totalDelayNs, 6), unit: "ns" },
          [{ label: "Maximum Toggle Frequency", value: round(fmax, 6), unit: "Hz" }],
          [{ label: "Maximum Toggle", value: round(fmax / 1_000_000, 6), unit: "MHz" }],
          ["Multiply stage count by per-stage delay.", "Invert total delay to estimate upper switching rate."]
        );
      }
    );
  },

  "cpu-clock-speed-calculator": (calculator) => {
    const formula = "Fcpu = Fosc * M / D";
    return createDefinition(
      calculator,
      formula,
      "mcu",
      [
        { id: "oscHz", label: "Oscillator Frequency", unit: "Hz", placeholder: "8000000", required: true },
        { id: "multiplier", label: "PLL Multiplier", placeholder: "6", required: true },
        { id: "divider", label: "System Divider", placeholder: "2", required: true },
      ],
      (values) => {
        const oscHz = toNumber(values.oscHz);
        const multiplier = toNumber(values.multiplier);
        const divider = toNumber(values.divider);

        if (oscHz === undefined || multiplier === undefined || divider === undefined) {
          return idle(formula, "mcu", ["Enter oscillator frequency, multiplier, and divider."]);
        }
        if (oscHz <= 0 || multiplier <= 0 || divider <= 0) {
          return error(formula, "mcu", ["All values must be greater than zero."]);
        }

        const cpuHz = (oscHz * multiplier) / divider;

        return ok(
          formula,
          "mcu",
          { label: "CPU Clock", value: round(cpuHz, 3), unit: "Hz" },
          [
            { label: "Oscillator", value: round(oscHz, 3), unit: "Hz" },
            { label: "PLL Multiplier", value: round(multiplier, 3) },
          ],
          [
            { label: "CPU Clock", value: round(cpuHz / 1_000_000, 6), unit: "MHz" },
            { label: "CPU Clock", value: round(cpuHz / 1000, 6), unit: "kHz" },
          ],
          ["Apply clock tree scaling from oscillator through PLL and divider."]
        );
      }
    );
  },

  "instruction-cycle-calculator": (calculator) => {
    const formula = "Texec = cycles / Fcpu";
    return createDefinition(
      calculator,
      formula,
      "mcu",
      [
        { id: "cycles", label: "Instruction Cycles", placeholder: "12", required: true },
        { id: "clockHz", label: "CPU Clock", unit: "Hz", placeholder: "48000000", required: true },
      ],
      (values) => {
        const cycles = toNumber(values.cycles);
        const clockHz = toNumber(values.clockHz);

        if (cycles === undefined || clockHz === undefined) {
          return idle(formula, "mcu", ["Enter cycle count and CPU clock frequency."]);
        }
        if (cycles <= 0 || clockHz <= 0) {
          return error(formula, "mcu", ["Cycle count and clock must be greater than zero."]);
        }

        const executionTime = cycles / clockHz;

        return ok(
          formula,
          "mcu",
          { label: "Execution Time", value: round(executionTime, 9), unit: "s" },
          [{ label: "Cycles", value: round(cycles, 3) }],
          [
            { label: "Execution Time", value: round(executionTime * 1_000_000, 6), unit: "us" },
            { label: "Execution Time", value: round(executionTime * 1_000_000_000, 3), unit: "ns" },
          ],
          ["Divide required cycles by CPU clock frequency."]
        );
      }
    );
  },

  "timer-overflow-calculator": (calculator) => {
    const formula = "Toverflow = (CountMax + 1) * Prescaler / Fclk";
    return createDefinition(
      calculator,
      formula,
      "mcu",
      [
        { id: "timerBits", label: "Timer Bits", placeholder: "16", required: true },
        { id: "prescaler", label: "Prescaler", placeholder: "64", required: true },
        { id: "clockHz", label: "Timer Clock", unit: "Hz", placeholder: "16000000", required: true },
      ],
      (values) => {
        const timerBits = toNumber(values.timerBits);
        const prescaler = toNumber(values.prescaler);
        const clockHz = toNumber(values.clockHz);

        if (timerBits === undefined || prescaler === undefined || clockHz === undefined) {
          return idle(formula, "mcu", ["Enter timer width, prescaler, and clock."]);
        }
        if (!Number.isInteger(timerBits) || timerBits < 1 || timerBits > 32 || prescaler <= 0 || clockHz <= 0) {
          return error(formula, "mcu", ["Timer bits must be 1-32 integer; prescaler and clock must be positive."]);
        }

        const maxCount = 2 ** timerBits - 1;
        const overflow = ((maxCount + 1) * prescaler) / clockHz;

        return ok(
          formula,
          "mcu",
          { label: "Overflow Period", value: round(overflow, 9), unit: "s" },
          [
            { label: "Max Count", value: maxCount },
            { label: "Overflow Frequency", value: round(1 / overflow, 6), unit: "Hz" },
          ],
          [{ label: "Overflow Period", value: round(overflow * 1000, 6), unit: "ms" }],
          ["Determine max counter value from timer width.", "Scale timer ticks by prescaler and source clock."]
        );
      }
    );
  },

  "timer-prescaler-calculator": (calculator) => {
    const formula = "Prescaler = Fclk / (Ftarget * (TOP + 1))";
    return createDefinition(
      calculator,
      formula,
      "mcu",
      [
        { id: "clockHz", label: "Timer Clock", unit: "Hz", placeholder: "16000000", required: true },
        { id: "targetHz", label: "Target Frequency", unit: "Hz", placeholder: "1000", required: true },
        { id: "top", label: "TOP Value", placeholder: "255", required: true },
      ],
      (values) => {
        const clockHz = toNumber(values.clockHz);
        const targetHz = toNumber(values.targetHz);
        const top = toNumber(values.top);

        if (clockHz === undefined || targetHz === undefined || top === undefined) {
          return idle(formula, "mcu", ["Enter timer clock, target frequency, and TOP."]);
        }
        if (clockHz <= 0 || targetHz <= 0 || top < 0) {
          return error(formula, "mcu", ["Clock and target frequency must be positive; TOP cannot be negative."]);
        }

        const exact = clockHz / (targetHz * (top + 1));

        return ok(
          formula,
          "mcu",
          { label: "Required Prescaler", value: round(exact, 6) },
          [{ label: "Rounded Prescaler", value: Math.max(1, Math.round(exact)) }],
          [],
          ["Rearrange timer frequency equation and solve for prescaler."]
        );
      }
    );
  },

  "pwm-resolution-calculator": (calculator) => {
    const formula = "ResolutionBits = log2(TOP + 1)";
    return createDefinition(
      calculator,
      formula,
      "mcu",
      [{ id: "top", label: "TOP Value", placeholder: "255", required: true }],
      (values) => {
        const top = toNumber(values.top);
        if (top === undefined) {
          return idle(formula, "mcu", ["Enter PWM TOP value."]);
        }
        if (top < 1) {
          return error(formula, "mcu", ["TOP must be greater than or equal to 1."]);
        }

        const levels = top + 1;
        const bits = Math.log2(levels);
        const dutyStep = 100 / levels;

        return ok(
          formula,
          "mcu",
          { label: "PWM Resolution", value: round(bits, 6), unit: "bits" },
          [
            { label: "Quantization Levels", value: levels },
            { label: "Duty Step", value: round(dutyStep, 6), unit: "%" },
          ],
          [],
          ["Count total duty levels as TOP + 1.", "Take base-2 logarithm to obtain effective PWM resolution."]
        );
      }
    );
  },

  "dac-output-voltage-calculator": (calculator) => {
    const formula = "Vout = Vref * Code / (2^N - 1)";
    return createDefinition(
      calculator,
      formula,
      "mcu",
      [
        { id: "bits", label: "DAC Bits", placeholder: "12", required: true },
        { id: "code", label: "DAC Code", placeholder: "2048", required: true },
        { id: "vref", label: "Reference Voltage", unit: "V", placeholder: "3.3", required: true },
      ],
      (values) => {
        const bits = toNumber(values.bits);
        const code = toNumber(values.code);
        const vref = toNumber(values.vref);

        if (bits === undefined || code === undefined || vref === undefined) {
          return idle(formula, "mcu", ["Enter DAC bit depth, code, and reference voltage."]);
        }
        if (!Number.isInteger(bits) || bits < 1 || bits > 24 || vref <= 0 || code < 0) {
          return error(formula, "mcu", ["Bits must be integer 1-24, code non-negative, Vref positive."]);
        }

        const maxCode = 2 ** bits - 1;
        if (code > maxCode) {
          return error(formula, "mcu", ["DAC code exceeds range for selected bit depth."]);
        }

        const output = (vref * code) / maxCode;

        return ok(
          formula,
          "mcu",
          { label: "DAC Output", value: round(output, 8), unit: "V" },
          [{ label: "Max Code", value: maxCode }],
          [{ label: "DAC Output", value: round(output * 1000, 5), unit: "mV" }],
          ["Compute max code from bit depth.", "Scale reference voltage proportionally by code value."]
        );
      }
    );
  },

  "spi-clock-calculator": (calculator) => {
    const formula = "Fspi = Fperi / Divider";
    return createDefinition(
      calculator,
      formula,
      "mcu",
      [
        { id: "peripheralClock", label: "Peripheral Clock", unit: "Hz", placeholder: "48000000", required: true },
        { id: "divider", label: "SPI Divider", placeholder: "8", required: true },
      ],
      (values) => {
        const peripheralClock = toNumber(values.peripheralClock);
        const divider = toNumber(values.divider);

        if (peripheralClock === undefined || divider === undefined) {
          return idle(formula, "mcu", ["Enter peripheral clock and SPI divider."]);
        }
        if (peripheralClock <= 0 || divider <= 0) {
          return error(formula, "mcu", ["Clock and divider must be greater than zero."]);
        }

        const spiClock = peripheralClock / divider;

        return ok(
          formula,
          "mcu",
          { label: "SPI Clock", value: round(spiClock, 3), unit: "Hz" },
          [{ label: "Divider", value: round(divider, 3) }],
          [{ label: "SPI Clock", value: round(spiClock / 1_000_000, 6), unit: "MHz" }],
          ["Divide peripheral clock by selected SPI prescaler."]
        );
      }
    );
  },

  "i2c-pullup-resistor-calculator": (calculator) => {
    const formula = "Rmax = tr / (0.8473 * Cbus), Rmin = (Vcc - Vol) / Iol";
    return createDefinition(
      calculator,
      formula,
      "mcu",
      [
        { id: "riseNs", label: "Max Rise Time", unit: "ns", placeholder: "300", required: true },
        { id: "busCapPf", label: "Bus Capacitance", unit: "pF", placeholder: "100", required: true },
        { id: "vcc", label: "Bus Voltage", unit: "V", placeholder: "3.3", required: true },
        { id: "vol", label: "Low-Level Output", unit: "V", placeholder: "0.4", required: true },
        { id: "iolMa", label: "Sink Current", unit: "mA", placeholder: "3", required: true },
      ],
      (values) => {
        const riseNs = toNumber(values.riseNs);
        const busCapPf = toNumber(values.busCapPf);
        const vcc = toNumber(values.vcc);
        const vol = toNumber(values.vol);
        const iolMa = toNumber(values.iolMa);

        if (riseNs === undefined || busCapPf === undefined || vcc === undefined || vol === undefined || iolMa === undefined) {
          return idle(formula, "mcu", ["Enter rise-time, bus capacitance, and sink-level parameters."]);
        }
        if (riseNs <= 0 || busCapPf <= 0 || vcc <= 0 || iolMa <= 0 || vol < 0 || vol >= vcc) {
          return error(formula, "mcu", ["Check values: rise/cap/vcc/iol must be positive and Vol < Vcc."]);
        }

        const tr = riseNs * 1e-9;
        const c = busCapPf * 1e-12;
        const iol = iolMa * 1e-3;

        const rMax = tr / (0.8473 * c);
        const rMin = (vcc - vol) / iol;
        const recommended = Math.sqrt(rMin * rMax);

        return ok(
          formula,
          "mcu",
          { label: "Recommended Pull-up", value: round(recommended, 3), unit: "ohm" },
          [
            { label: "Minimum Pull-up", value: round(rMin, 3), unit: "ohm" },
            { label: "Maximum Pull-up", value: round(rMax, 3), unit: "ohm" },
          ],
          [
            { label: "Recommended Pull-up", value: round(recommended / 1000, 6), unit: "kohm" },
            { label: "Range Span", value: round((rMax - rMin) / 1000, 6), unit: "kohm" },
          ],
          ["Compute allowable resistor window from I2C rise/fall constraints.", "Pick geometric mean as balanced starting point."]
        );
      }
    );
  },

  "memory-address-calculator": (calculator) => {
    const formula = "AddressableBytes = 2^AddressBits * (DataBusBits / 8)";
    return createDefinition(
      calculator,
      formula,
      "mcu",
      [
        { id: "addressBits", label: "Address Bus Width", unit: "bits", placeholder: "16", required: true },
        { id: "dataBits", label: "Data Bus Width", unit: "bits", placeholder: "8", required: true },
      ],
      (values) => {
        const addressBits = toNumber(values.addressBits);
        const dataBits = toNumber(values.dataBits);

        if (addressBits === undefined || dataBits === undefined) {
          return idle(formula, "mcu", ["Enter address and data bus widths."]);
        }
        if (!Number.isInteger(addressBits) || addressBits < 1 || !Number.isInteger(dataBits) || dataBits < 1) {
          return error(formula, "mcu", ["Bus widths must be positive integers."]);
        }

        const addresses = 2 ** addressBits;
        const bytes = addresses * (dataBits / 8);

        return ok(
          formula,
          "mcu",
          { label: "Addressable Memory", value: round(bytes, 3), unit: "bytes" },
          [
            { label: "Address Locations", value: addresses },
            { label: "Data Width", value: dataBits, unit: "bits" },
          ],
          [
            { label: "Addressable Memory", value: round(bytes / 1024, 6), unit: "KiB" },
            { label: "Addressable Memory", value: round(bytes / (1024 * 1024), 6), unit: "MiB" },
          ],
          ["Compute number of address locations from bus width.", "Multiply by bytes per addressable word."]
        );
      }
    );
  },

  "interrupt-frequency-calculator": (calculator) => {
    const formula = "Finterrupt = Fevent / EventsPerInterrupt";
    return createDefinition(
      calculator,
      formula,
      "mcu",
      [
        { id: "eventRate", label: "Event Rate", unit: "Hz", placeholder: "10000", required: true },
        { id: "eventsPerInterrupt", label: "Events per Interrupt", placeholder: "100", required: true },
      ],
      (values) => {
        const eventRate = toNumber(values.eventRate);
        const eventsPerInterrupt = toNumber(values.eventsPerInterrupt);

        if (eventRate === undefined || eventsPerInterrupt === undefined) {
          return idle(formula, "mcu", ["Enter event rate and interrupt division ratio."]);
        }
        if (eventRate <= 0 || eventsPerInterrupt <= 0) {
          return error(formula, "mcu", ["Both values must be greater than zero."]);
        }

        const interruptRate = eventRate / eventsPerInterrupt;

        return ok(
          formula,
          "mcu",
          { label: "Interrupt Frequency", value: round(interruptRate, 6), unit: "Hz" },
          [{ label: "Interrupt Period", value: round(1 / interruptRate, 9), unit: "s" }],
          [{ label: "Interrupt Period", value: round((1 / interruptRate) * 1000, 6), unit: "ms" }],
          ["Divide source event stream by interrupt trigger ratio."]
        );
      }
    );
  },

  "watchdog-timeout-calculator": (calculator) => {
    const formula = "Timeout = Prescaler * Counter / WdgClock";
    return createDefinition(
      calculator,
      formula,
      "mcu",
      [
        { id: "prescaler", label: "Watchdog Prescaler", placeholder: "64", required: true },
        { id: "counter", label: "Watchdog Counter", placeholder: "4095", required: true },
        { id: "clockHz", label: "Watchdog Clock", unit: "Hz", placeholder: "32768", required: true },
      ],
      (values) => {
        const prescaler = toNumber(values.prescaler);
        const counter = toNumber(values.counter);
        const clockHz = toNumber(values.clockHz);

        if (prescaler === undefined || counter === undefined || clockHz === undefined) {
          return idle(formula, "mcu", ["Enter watchdog prescaler, counter, and source clock."]);
        }
        if (prescaler <= 0 || counter <= 0 || clockHz <= 0) {
          return error(formula, "mcu", ["All parameters must be greater than zero."]);
        }

        const timeout = (prescaler * counter) / clockHz;

        return ok(
          formula,
          "mcu",
          { label: "Watchdog Timeout", value: round(timeout, 6), unit: "s" },
          [{ label: "Refresh Rate Needed", value: round(1 / timeout, 6), unit: "Hz" }],
          [{ label: "Watchdog Timeout", value: round(timeout * 1000, 4), unit: "ms" }],
          ["Compute available watchdog counts per second.", "Scale by prescaler and reload counter."]
        );
      }
    );
  },

  "flash-size-calculator": (calculator) => {
    const formula = "RequiredFlash = (Code + Const + Boot) * (1 + Margin%)";
    return createDefinition(
      calculator,
      formula,
      "mcu",
      [
        { id: "codeKb", label: "Application Code", unit: "KB", placeholder: "128", required: true },
        { id: "constKb", label: "Const/Data", unit: "KB", placeholder: "24", required: true },
        { id: "bootKb", label: "Bootloader", unit: "KB", placeholder: "16", required: true },
        { id: "marginPercent", label: "Growth Margin", unit: "%", placeholder: "20", required: true },
      ],
      (values) => {
        const codeKb = toNumber(values.codeKb);
        const constKb = toNumber(values.constKb);
        const bootKb = toNumber(values.bootKb);
        const marginPercent = toNumber(values.marginPercent);

        if (codeKb === undefined || constKb === undefined || bootKb === undefined || marginPercent === undefined) {
          return idle(formula, "mcu", ["Enter flash footprint components and growth margin."]);
        }
        if (codeKb < 0 || constKb < 0 || bootKb < 0 || marginPercent < 0) {
          return error(formula, "mcu", ["Values cannot be negative."]);
        }

        const base = codeKb + constKb + bootKb;
        const required = base * (1 + marginPercent / 100);

        return ok(
          formula,
          "mcu",
          { label: "Recommended Flash", value: round(required, 3), unit: "KB" },
          [
            { label: "Base Footprint", value: round(base, 3), unit: "KB" },
            { label: "Margin", value: round(marginPercent, 3), unit: "%" },
          ],
          [{ label: "Recommended Flash", value: round(required / 1024, 6), unit: "MB" }],
          ["Add flash usage components.", "Apply growth margin for future firmware revisions."]
        );
      }
    );
  },

  "ram-usage-calculator": (calculator) => {
    const formula = "Usage% = (Globals + Heap + Stack) / TotalRAM * 100";
    return createDefinition(
      calculator,
      formula,
      "mcu",
      [
        { id: "totalKb", label: "Total RAM", unit: "KB", placeholder: "64", required: true },
        { id: "globalsKb", label: "Globals/Statics", unit: "KB", placeholder: "12", required: true },
        { id: "heapKb", label: "Heap", unit: "KB", placeholder: "10", required: true },
        { id: "stackKb", label: "Stack", unit: "KB", placeholder: "8", required: true },
      ],
      (values) => {
        const totalKb = toNumber(values.totalKb);
        const globalsKb = toNumber(values.globalsKb);
        const heapKb = toNumber(values.heapKb);
        const stackKb = toNumber(values.stackKb);

        if (totalKb === undefined || globalsKb === undefined || heapKb === undefined || stackKb === undefined) {
          return idle(formula, "mcu", ["Enter total RAM and estimated usage components."]);
        }
        if (totalKb <= 0 || globalsKb < 0 || heapKb < 0 || stackKb < 0) {
          return error(formula, "mcu", ["Total RAM must be positive and usage values cannot be negative."]);
        }

        const used = globalsKb + heapKb + stackKb;
        const free = totalKb - used;
        const usage = (used / totalKb) * 100;

        return ok(
          formula,
          "mcu",
          { label: "RAM Usage", value: round(usage, 3), unit: "%" },
          [
            { label: "Used RAM", value: round(used, 3), unit: "KB" },
            { label: "Free RAM", value: round(free, 3), unit: "KB" },
          ],
          [],
          ["Sum all RAM usage contributors.", "Compute utilization ratio against available RAM."]
        );
      }
    );
  },

  "transformer-turns-ratio-calculator": (calculator) => {
    const formula = "Np / Ns = Vp / Vs";
    return createDefinition(
      calculator,
      formula,
      "power",
      [
        { id: "vp", label: "Primary Voltage", unit: "V", placeholder: "230", required: true },
        { id: "vs", label: "Secondary Voltage", unit: "V", placeholder: "12", required: true },
        { id: "np", label: "Primary Turns", placeholder: "920", required: true },
      ],
      (values) => {
        const vp = toNumber(values.vp);
        const vs = toNumber(values.vs);
        const np = toNumber(values.np);

        if (vp === undefined || vs === undefined || np === undefined) {
          return idle(formula, "power", ["Enter primary/secondary voltage and primary turns."]);
        }
        if (vp <= 0 || vs <= 0 || np <= 0) {
          return error(formula, "power", ["All values must be greater than zero."]);
        }

        const ratio = vp / vs;
        const ns = np / ratio;

        return ok(
          formula,
          "power",
          { label: "Turns Ratio", value: round(ratio, 6), unit: ":1" },
          [{ label: "Estimated Secondary Turns", value: round(ns, 3), unit: "turns" }],
          [],
          ["Compute voltage ratio from primary to secondary.", "Apply ideal transformer turns relation."]
        );
      }
    );
  },

  "bridge-rectifier-calculator": (calculator) => {
    const formula = "Vdc ~= 0.9 * Vac_rms - 2 * Vf";
    return createDefinition(
      calculator,
      formula,
      "power",
      [
        { id: "vac", label: "AC RMS Voltage", unit: "V", placeholder: "12", required: true },
        { id: "diodeDrop", label: "Diode Drop", unit: "V", placeholder: "0.7", required: true },
        { id: "lineFreq", label: "Line Frequency", unit: "Hz", placeholder: "50", required: true },
      ],
      (values) => {
        const vac = toNumber(values.vac);
        const diodeDrop = toNumber(values.diodeDrop);
        const lineFreq = toNumber(values.lineFreq);

        if (vac === undefined || diodeDrop === undefined || lineFreq === undefined) {
          return idle(formula, "power", ["Enter AC RMS input, diode drop, and line frequency."]);
        }
        if (vac <= 0 || diodeDrop < 0 || lineFreq <= 0) {
          return error(formula, "power", ["Vac and line frequency must be positive; diode drop cannot be negative."]);
        }

        const vdc = Math.max(0, 0.9 * vac - 2 * diodeDrop);
        const rippleFreq = 2 * lineFreq;

        return ok(
          formula,
          "power",
          { label: "Estimated DC Output", value: round(vdc, 6), unit: "V" },
          [{ label: "Ripple Frequency", value: round(rippleFreq, 6), unit: "Hz" }],
          [],
          ["Approximate bridge-rectified average output from AC RMS input.", "Double line frequency for full-wave ripple component."]
        );
      }
    );
  },

  "buck-converter-calculator": (calculator) => {
    const formula = "Vout = D * Vin, DeltaI = (Vin - Vout) * D / (L * Fs)";
    return createDefinition(
      calculator,
      formula,
      "power",
      [
        { id: "vin", label: "Input Voltage", unit: "V", placeholder: "24", required: true },
        { id: "vout", label: "Output Voltage", unit: "V", placeholder: "12", required: true },
        { id: "inductanceUh", label: "Inductor", unit: "uH", placeholder: "47", required: true },
        { id: "switchFreqKhz", label: "Switch Frequency", unit: "kHz", placeholder: "200", required: true },
      ],
      (values) => {
        const vin = toNumber(values.vin);
        const vout = toNumber(values.vout);
        const inductanceUh = toNumber(values.inductanceUh);
        const switchFreqKhz = toNumber(values.switchFreqKhz);

        if (vin === undefined || vout === undefined || inductanceUh === undefined || switchFreqKhz === undefined) {
          return idle(formula, "power", ["Enter converter voltages, inductance, and switching frequency."]);
        }
        if (vin <= 0 || vout <= 0 || vout >= vin || inductanceUh <= 0 || switchFreqKhz <= 0) {
          return error(formula, "power", ["Require Vin > Vout > 0 and positive L/Fsw."]);
        }

        const duty = vout / vin;
        const l = inductanceUh * 1e-6;
        const fs = switchFreqKhz * 1e3;
        const deltaI = ((vin - vout) * duty) / (l * fs);

        return ok(
          formula,
          "power",
          { label: "Duty Cycle", value: round(duty * 100, 6), unit: "%" },
          [
            { label: "Inductor Ripple Current", value: round(deltaI, 6), unit: "A" },
            { label: "Switch On-Time", value: round((duty / fs) * 1e6, 6), unit: "us" },
          ],
          [],
          ["Compute ideal buck duty ratio Vout/Vin.", "Estimate inductor ripple with volt-second balance."]
        );
      }
    );
  },

  "boost-converter-calculator": (calculator) => {
    const formula = "Vout = Vin / (1 - D), D = 1 - Vin/Vout";
    return createDefinition(
      calculator,
      formula,
      "power",
      [
        { id: "vin", label: "Input Voltage", unit: "V", placeholder: "5", required: true },
        { id: "vout", label: "Output Voltage", unit: "V", placeholder: "12", required: true },
        { id: "inductanceUh", label: "Inductor", unit: "uH", placeholder: "22", required: true },
        { id: "switchFreqKhz", label: "Switch Frequency", unit: "kHz", placeholder: "400", required: true },
      ],
      (values) => {
        const vin = toNumber(values.vin);
        const vout = toNumber(values.vout);
        const inductanceUh = toNumber(values.inductanceUh);
        const switchFreqKhz = toNumber(values.switchFreqKhz);

        if (vin === undefined || vout === undefined || inductanceUh === undefined || switchFreqKhz === undefined) {
          return idle(formula, "power", ["Enter converter voltages, inductance, and switching frequency."]);
        }
        if (vin <= 0 || vout <= vin || inductanceUh <= 0 || switchFreqKhz <= 0) {
          return error(formula, "power", ["Require Vout > Vin > 0 and positive L/Fsw."]);
        }

        const duty = 1 - vin / vout;
        const l = inductanceUh * 1e-6;
        const fs = switchFreqKhz * 1e3;
        const deltaI = (vin * duty) / (l * fs);

        return ok(
          formula,
          "power",
          { label: "Duty Cycle", value: round(duty * 100, 6), unit: "%" },
          [
            { label: "Inductor Ripple Current", value: round(deltaI, 6), unit: "A" },
            { label: "Switch On-Time", value: round((duty / fs) * 1e6, 6), unit: "us" },
          ],
          [],
          ["Derive duty from ideal boost conversion ratio.", "Estimate inductor ripple during MOSFET on-time."]
        );
      }
    );
  },

  "flyback-transformer-calculator": (calculator) => {
    const formula = "Vout = Vin * (Ns/Np) * D / (1 - D)";
    return createDefinition(
      calculator,
      formula,
      "power",
      [
        { id: "vin", label: "Input Voltage", unit: "V", placeholder: "24", required: true },
        { id: "duty", label: "Duty Cycle", unit: "%", placeholder: "40", required: true },
        { id: "np", label: "Primary Turns", placeholder: "40", required: true },
        { id: "ns", label: "Secondary Turns", placeholder: "16", required: true },
      ],
      (values) => {
        const vin = toNumber(values.vin);
        const dutyPercent = toNumber(values.duty);
        const np = toNumber(values.np);
        const ns = toNumber(values.ns);

        if (vin === undefined || dutyPercent === undefined || np === undefined || ns === undefined) {
          return idle(formula, "power", ["Enter Vin, duty cycle, and transformer turns."]);
        }
        if (vin <= 0 || dutyPercent <= 0 || dutyPercent >= 100 || np <= 0 || ns <= 0) {
          return error(formula, "power", ["Use valid positive values with duty between 0 and 100%."]);
        }

        const duty = dutyPercent / 100;
        const ratio = ns / np;
        const vout = vin * ratio * (duty / (1 - duty));

        return ok(
          formula,
          "power",
          { label: "Estimated Output Voltage", value: round(vout, 6), unit: "V" },
          [
            { label: "Turns Ratio Ns/Np", value: round(ratio, 6) },
            { label: "Duty", value: round(dutyPercent, 6), unit: "%" },
          ],
          [],
          ["Compute effective turns ratio.", "Apply ideal CCM flyback transfer relation."]
        );
      }
    );
  },

  "mosfet-power-loss-calculator": (calculator) => {
    const formula = "Ptotal = I^2*Rds*D + 0.5*V*I*(tr+tf)*Fs";
    return createDefinition(
      calculator,
      formula,
      "power",
      [
        { id: "current", label: "Load Current", unit: "A", placeholder: "10", required: true },
        { id: "rdsOnMilli", label: "Rds(on)", unit: "mohm", placeholder: "8", required: true },
        { id: "duty", label: "Duty Cycle", unit: "%", placeholder: "50", required: true },
        { id: "voltage", label: "Switch Voltage", unit: "V", placeholder: "24", required: true },
        { id: "trNs", label: "Rise Time", unit: "ns", placeholder: "25", required: true },
        { id: "tfNs", label: "Fall Time", unit: "ns", placeholder: "25", required: true },
        { id: "fsKhz", label: "Switch Frequency", unit: "kHz", placeholder: "100", required: true },
      ],
      (values) => {
        const current = toNumber(values.current);
        const rdsOnMilli = toNumber(values.rdsOnMilli);
        const dutyPercent = toNumber(values.duty);
        const voltage = toNumber(values.voltage);
        const trNs = toNumber(values.trNs);
        const tfNs = toNumber(values.tfNs);
        const fsKhz = toNumber(values.fsKhz);

        if (
          current === undefined ||
          rdsOnMilli === undefined ||
          dutyPercent === undefined ||
          voltage === undefined ||
          trNs === undefined ||
          tfNs === undefined ||
          fsKhz === undefined
        ) {
          return idle(formula, "power", ["Enter conduction and switching parameters."]);
        }
        if (
          current < 0 ||
          rdsOnMilli <= 0 ||
          dutyPercent < 0 ||
          dutyPercent > 100 ||
          voltage < 0 ||
          trNs < 0 ||
          tfNs < 0 ||
          fsKhz <= 0
        ) {
          return error(formula, "power", ["Check parameter ranges; values must be physically valid."]);
        }

        const rds = rdsOnMilli * 1e-3;
        const duty = dutyPercent / 100;
        const fs = fsKhz * 1e3;
        const switching = 0.5 * voltage * current * (trNs + tfNs) * 1e-9 * fs;
        const conduction = current * current * rds * duty;
        const total = conduction + switching;

        return ok(
          formula,
          "power",
          { label: "Total MOSFET Loss", value: round(total, 6), unit: "W" },
          [
            { label: "Conduction Loss", value: round(conduction, 6), unit: "W" },
            { label: "Switching Loss", value: round(switching, 6), unit: "W" },
          ],
          [],
          ["Compute conduction loss from RMS current and Rds(on).", "Compute switching overlap loss from transition times and frequency."]
        );
      }
    );
  },

  "heat-sink-calculator": (calculator) => {
    const formula = "Rth_sa = (Tjmax - Ta) / P - Rth_jc - Rth_cs";
    return createDefinition(
      calculator,
      formula,
      "power",
      [
        { id: "tjMax", label: "Max Junction Temp", unit: "C", placeholder: "125", required: true },
        { id: "ta", label: "Ambient Temp", unit: "C", placeholder: "40", required: true },
        { id: "power", label: "Power Dissipation", unit: "W", placeholder: "15", required: true },
        { id: "rthJc", label: "Rth JC", unit: "C/W", placeholder: "1.2", required: true },
        { id: "rthCs", label: "Rth CS", unit: "C/W", placeholder: "0.5", required: true },
      ],
      (values) => {
        const tjMax = toNumber(values.tjMax);
        const ta = toNumber(values.ta);
        const power = toNumber(values.power);
        const rthJc = toNumber(values.rthJc);
        const rthCs = toNumber(values.rthCs);

        if (tjMax === undefined || ta === undefined || power === undefined || rthJc === undefined || rthCs === undefined) {
          return idle(formula, "power", ["Enter thermal and power parameters."]);
        }
        if (power <= 0 || tjMax <= ta || rthJc < 0 || rthCs < 0) {
          return error(formula, "power", ["Need positive power, TjMax > Ta, and non-negative thermal resistances."]);
        }

        const totalBudget = (tjMax - ta) / power;
        const rthSa = totalBudget - rthJc - rthCs;
        if (rthSa <= 0) {
          return error(formula, "power", ["No thermal budget left for sink-to-ambient path. Reduce power or improve interface."]);
        }

        return ok(
          formula,
          "power",
          { label: "Required Heat Sink Rth SA", value: round(rthSa, 6), unit: "C/W" },
          [{ label: "Total Thermal Budget", value: round(totalBudget, 6), unit: "C/W" }],
          [],
          ["Compute allowable total thermal resistance from temperature rise and power.", "Subtract package and interface thermal resistances."]
        );
      }
    );
  },

  "battery-charging-calculator": (calculator) => {
    const formula = "ChargeTime = CapacityAh / Icharge * EfficiencyFactor";
    return createDefinition(
      calculator,
      formula,
      "power",
      [
        { id: "capacityAh", label: "Battery Capacity", unit: "Ah", placeholder: "2.5", required: true },
        { id: "chargeCurrent", label: "Charge Current", unit: "A", placeholder: "0.5", required: true },
        {
          id: "efficiency",
          label: "Charge Efficiency",
          unit: "%",
          placeholder: "85",
          required: true,
        },
      ],
      (values) => {
        const capacityAh = toNumber(values.capacityAh);
        const chargeCurrent = toNumber(values.chargeCurrent);
        const efficiency = toNumber(values.efficiency);

        if (capacityAh === undefined || chargeCurrent === undefined || efficiency === undefined) {
          return idle(formula, "power", ["Enter battery capacity, charge current, and efficiency."]);
        }
        if (capacityAh <= 0 || chargeCurrent <= 0 || efficiency <= 0 || efficiency > 100) {
          return error(formula, "power", ["Capacity/current must be positive and efficiency in (0,100]."]);
        }

        const hours = capacityAh / chargeCurrent / (efficiency / 100);

        return ok(
          formula,
          "power",
          { label: "Estimated Charge Time", value: round(hours, 6), unit: "hours" },
          [{ label: "Charge Time", value: round(hours / 24, 6), unit: "days" }],
          [{ label: "Estimated Charge Time", value: round(hours * 60, 3), unit: "minutes" }],
          ["Compute ideal charge time from Ah and current.", "Adjust by practical charging efficiency."]
        );
      }
    );
  },

  "ups-runtime-calculator": (calculator) => {
    const formula = "Runtime = (V * Ah * eta * DoD) / Pload";
    return createDefinition(
      calculator,
      formula,
      "power",
      [
        { id: "batteryVoltage", label: "Battery Voltage", unit: "V", placeholder: "12", required: true },
        { id: "capacityAh", label: "Battery Capacity", unit: "Ah", placeholder: "7", required: true },
        { id: "efficiency", label: "Inverter Efficiency", unit: "%", placeholder: "88", required: true },
        { id: "dod", label: "Usable DoD", unit: "%", placeholder: "80", required: true },
        { id: "loadW", label: "Load Power", unit: "W", placeholder: "120", required: true },
      ],
      (values) => {
        const batteryVoltage = toNumber(values.batteryVoltage);
        const capacityAh = toNumber(values.capacityAh);
        const efficiency = toNumber(values.efficiency);
        const dod = toNumber(values.dod);
        const loadW = toNumber(values.loadW);

        if (
          batteryVoltage === undefined ||
          capacityAh === undefined ||
          efficiency === undefined ||
          dod === undefined ||
          loadW === undefined
        ) {
          return idle(formula, "power", ["Enter battery, efficiency, and load parameters."]);
        }
        if (
          batteryVoltage <= 0 ||
          capacityAh <= 0 ||
          efficiency <= 0 ||
          efficiency > 100 ||
          dod <= 0 ||
          dod > 100 ||
          loadW <= 0
        ) {
          return error(formula, "power", ["All values must be positive; efficiency/DoD must be within 0-100%."]);
        }

        const usableWh = batteryVoltage * capacityAh * (efficiency / 100) * (dod / 100);
        const runtimeHours = usableWh / loadW;

        return ok(
          formula,
          "power",
          { label: "Estimated Runtime", value: round(runtimeHours, 6), unit: "hours" },
          [
            { label: "Usable Energy", value: round(usableWh, 6), unit: "Wh" },
            { label: "Runtime", value: round(runtimeHours * 60, 3), unit: "minutes" },
          ],
          [],
          ["Compute effective available battery energy.", "Divide by load power to estimate runtime."]
        );
      }
    );
  },

  "solar-panel-load-calculator": (calculator) => {
    const formula = "Iavailable = Ppanel * eta / Vsystem";
    return createDefinition(
      calculator,
      formula,
      "power",
      [
        { id: "panelPower", label: "Panel Power", unit: "W", placeholder: "200", required: true },
        { id: "efficiency", label: "System Efficiency", unit: "%", placeholder: "85", required: true },
        { id: "systemVoltage", label: "System Voltage", unit: "V", placeholder: "12", required: true },
        { id: "loadCurrent", label: "Load Current", unit: "A", placeholder: "10", required: true },
      ],
      (values) => {
        const panelPower = toNumber(values.panelPower);
        const efficiency = toNumber(values.efficiency);
        const systemVoltage = toNumber(values.systemVoltage);
        const loadCurrent = toNumber(values.loadCurrent);

        if (panelPower === undefined || efficiency === undefined || systemVoltage === undefined || loadCurrent === undefined) {
          return idle(formula, "power", ["Enter panel power, efficiency, system voltage, and load current."]);
        }
        if (panelPower <= 0 || efficiency <= 0 || efficiency > 100 || systemVoltage <= 0 || loadCurrent < 0) {
          return error(formula, "power", ["Check ranges: positive power/voltage and efficiency within 0-100%."]);
        }

        const availableCurrent = (panelPower * (efficiency / 100)) / systemVoltage;
        const coverage = loadCurrent > 0 ? (availableCurrent / loadCurrent) * 100 : 0;

        return ok(
          formula,
          "power",
          { label: "Available Current", value: round(availableCurrent, 6), unit: "A" },
          [
            { label: "Load Coverage", value: round(coverage, 6), unit: "%" },
            { label: "Net Current Margin", value: round(availableCurrent - loadCurrent, 6), unit: "A" },
          ],
          [],
          ["Convert panel power to usable output considering system efficiency.", "Compare available current with demanded load current."]
        );
      }
    );
  },

  "breaker-size-calculator": (calculator) => {
    const formula = "Ibreaker >= Iload * 1.25";
    return createDefinition(
      calculator,
      formula,
      "protection",
      [{ id: "loadCurrent", label: "Continuous Load", unit: "A", placeholder: "18", required: true }],
      (values) => {
        const loadCurrent = toNumber(values.loadCurrent);
        if (loadCurrent === undefined) {
          return idle(formula, "protection", ["Enter continuous load current."]);
        }
        if (loadCurrent <= 0) {
          return error(formula, "protection", ["Load current must be greater than zero."]);
        }

        const required = loadCurrent * 1.25;
        const breaker = chooseStandardBreaker(required);

        return ok(
          formula,
          "protection",
          { label: "Recommended Breaker", value: breaker, unit: "A" },
          [
            { label: "Calculated Requirement", value: round(required, 6), unit: "A" },
            { label: "Headroom", value: round(((breaker - loadCurrent) / loadCurrent) * 100, 3), unit: "%" },
          ],
          [],
          ["Apply 125% continuous-load sizing convention.", "Select next standard breaker rating above requirement."]
        );
      }
    );
  },

  "surge-current-calculator": (calculator) => {
    const formula = "Isurge = Vsurge / Zsource";
    return createDefinition(
      calculator,
      formula,
      "protection",
      [
        { id: "surgeVoltage", label: "Surge Voltage", unit: "V", placeholder: "1000", required: true },
        { id: "sourceImpedance", label: "Source Impedance", unit: "ohm", placeholder: "2", required: true },
      ],
      (values) => {
        const surgeVoltage = toNumber(values.surgeVoltage);
        const sourceImpedance = toNumber(values.sourceImpedance);

        if (surgeVoltage === undefined || sourceImpedance === undefined) {
          return idle(formula, "protection", ["Enter surge voltage and source impedance."]);
        }
        if (surgeVoltage <= 0 || sourceImpedance <= 0) {
          return error(formula, "protection", ["Both values must be greater than zero."]);
        }

        const surgeCurrent = surgeVoltage / sourceImpedance;

        return ok(
          formula,
          "protection",
          { label: "Surge Current", value: round(surgeCurrent, 6), unit: "A" },
          [
            { label: "Surge Voltage", value: round(surgeVoltage, 3), unit: "V" },
            { label: "Source Impedance", value: round(sourceImpedance, 6), unit: "ohm" },
          ],
          [{ label: "Surge Current", value: round(surgeCurrent / 1000, 6), unit: "kA" }],
          ["Use Thevenin source model for surge event estimation."]
        );
      }
    );
  },

  "inrush-current-calculator": (calculator) => {
    const formula = "Iinrush = V / RinrushPath";
    return createDefinition(
      calculator,
      formula,
      "protection",
      [
        { id: "inputVoltage", label: "Input Voltage", unit: "V", placeholder: "230", required: true },
        { id: "pathResistance", label: "Inrush Path Resistance", unit: "ohm", placeholder: "5", required: true },
      ],
      (values) => {
        const inputVoltage = toNumber(values.inputVoltage);
        const pathResistance = toNumber(values.pathResistance);

        if (inputVoltage === undefined || pathResistance === undefined) {
          return idle(formula, "protection", ["Enter source voltage and startup path resistance."]);
        }
        if (inputVoltage <= 0 || pathResistance <= 0) {
          return error(formula, "protection", ["Voltage and resistance must be greater than zero."]);
        }

        const inrush = inputVoltage / pathResistance;

        return ok(
          formula,
          "protection",
          { label: "Estimated Inrush Current", value: round(inrush, 6), unit: "A" },
          [{ label: "Current Limit Needed", value: round(inrush * 0.5, 6), unit: "A" }],
          [{ label: "Inrush", value: round(inrush / 1000, 6), unit: "kA" }],
          ["Model startup as source voltage applied across cold/effective series resistance."]
        );
      }
    );
  },

  "tvs-diode-selection-calculator": (calculator) => {
    const formula = "Select Vwm > Vwork, estimate Vclamp ~= Vbr + Ipp * Rdyn";
    return createDefinition(
      calculator,
      formula,
      "protection",
      [
        { id: "workingVoltage", label: "Max Working Voltage", unit: "V", placeholder: "12", required: true },
        { id: "peakCurrent", label: "Peak Surge Current", unit: "A", placeholder: "20", required: true },
        { id: "dynamicResistance", label: "Dynamic Resistance", unit: "ohm", placeholder: "0.2", required: true },
        { id: "breakdownVoltage", label: "Breakdown Voltage", unit: "V", placeholder: "13.3", required: true },
      ],
      (values) => {
        const workingVoltage = toNumber(values.workingVoltage);
        const peakCurrent = toNumber(values.peakCurrent);
        const dynamicResistance = toNumber(values.dynamicResistance);
        const breakdownVoltage = toNumber(values.breakdownVoltage);

        if (
          workingVoltage === undefined ||
          peakCurrent === undefined ||
          dynamicResistance === undefined ||
          breakdownVoltage === undefined
        ) {
          return idle(formula, "protection", ["Enter line voltage and surge parameters."]);
        }
        if (workingVoltage <= 0 || peakCurrent <= 0 || dynamicResistance < 0 || breakdownVoltage <= workingVoltage) {
          return error(formula, "protection", ["Ensure positive values and Vbreakdown above working voltage."]);
        }

        const clampVoltage = breakdownVoltage + peakCurrent * dynamicResistance;
        const pulsePower = clampVoltage * peakCurrent;

        return ok(
          formula,
          "protection",
          { label: "Estimated Clamp Voltage", value: round(clampVoltage, 6), unit: "V" },
          [
            { label: "Required Stand-off (min)", value: round(workingVoltage * 1.1, 6), unit: "V" },
            { label: "Peak Pulse Power", value: round(pulsePower, 6), unit: "W" },
          ],
          [],
          ["Estimate dynamic clamping from breakdown and surge current slope term.", "Use pulse power for TVS package selection."]
        );
      }
    );
  },

  "ground-wire-size-calculator": (calculator) => {
    const formula = "Area = I / J";
    return createDefinition(
      calculator,
      formula,
      "protection",
      [
        { id: "faultCurrent", label: "Fault Current", unit: "A", placeholder: "80", required: true },
        { id: "currentDensity", label: "Current Density", unit: "A/mm^2", placeholder: "6", required: true },
      ],
      (values) => {
        const faultCurrent = toNumber(values.faultCurrent);
        const currentDensity = toNumber(values.currentDensity);

        if (faultCurrent === undefined || currentDensity === undefined) {
          return idle(formula, "protection", ["Enter expected fault current and allowable current density."]);
        }
        if (faultCurrent <= 0 || currentDensity <= 0) {
          return error(formula, "protection", ["Both values must be greater than zero."]);
        }

        const area = faultCurrent / currentDensity;
        const diameter = Math.sqrt((4 * area) / Math.PI);

        return ok(
          formula,
          "protection",
          { label: "Minimum Conductor Area", value: round(area, 6), unit: "mm^2" },
          [{ label: "Equivalent Round Diameter", value: round(diameter, 6), unit: "mm" }],
          [],
          ["Derive conductor area from current-density limit.", "Convert area to equivalent round wire diameter."]
        );
      }
    );
  },

  "short-circuit-current-calculator": (calculator) => {
    const formula = "Isc = Vsource / Zloop";
    return createDefinition(
      calculator,
      formula,
      "protection",
      [
        { id: "sourceVoltage", label: "Source Voltage", unit: "V", placeholder: "230", required: true },
        { id: "loopImpedance", label: "Loop Impedance", unit: "ohm", placeholder: "0.35", required: true },
      ],
      (values) => {
        const sourceVoltage = toNumber(values.sourceVoltage);
        const loopImpedance = toNumber(values.loopImpedance);

        if (sourceVoltage === undefined || loopImpedance === undefined) {
          return idle(formula, "protection", ["Enter source voltage and fault loop impedance."]);
        }
        if (sourceVoltage <= 0 || loopImpedance <= 0) {
          return error(formula, "protection", ["Voltage and loop impedance must be greater than zero."]);
        }

        const shortCurrent = sourceVoltage / loopImpedance;

        return ok(
          formula,
          "protection",
          { label: "Prospective Short-Circuit Current", value: round(shortCurrent, 6), unit: "A" },
          [{ label: "Loop Impedance", value: round(loopImpedance, 6), unit: "ohm" }],
          [{ label: "Short-Circuit Current", value: round(shortCurrent / 1000, 6), unit: "kA" }],
          ["Apply Thevenin equivalent model at fault location."]
        );
      }
    );
  },

  "wavelength-calculator": (calculator) => {
    const formula = "lambda = c / f";
    return createDefinition(
      calculator,
      formula,
      "rf",
      [{ id: "frequencyMhz", label: "Frequency", unit: "MHz", placeholder: "100", required: true }],
      (values) => {
        const frequencyMhz = toNumber(values.frequencyMhz);
        if (frequencyMhz === undefined) {
          return idle(formula, "rf", ["Enter RF frequency in MHz."]);
        }
        if (frequencyMhz <= 0) {
          return error(formula, "rf", ["Frequency must be greater than zero."]);
        }

        const frequencyHz = frequencyMhz * 1e6;
        const c = 299_792_458;
        const wavelength = c / frequencyHz;

        return ok(
          formula,
          "rf",
          { label: "Wavelength", value: round(wavelength, 6), unit: "m" },
          [{ label: "Frequency", value: round(frequencyMhz, 6), unit: "MHz" }],
          [
            { label: "Wavelength", value: round(wavelength * 100, 6), unit: "cm" },
            { label: "Wavelength", value: round(wavelength * 1000, 3), unit: "mm" },
          ],
          ["Convert MHz to Hz and divide speed of light by frequency."]
        );
      }
    );
  },

  "antenna-length-calculator": (calculator) => {
    const formula = "Lquarter = (c / (4 * f)) * velocityFactor";
    return createDefinition(
      calculator,
      formula,
      "rf",
      [
        { id: "frequencyMhz", label: "Frequency", unit: "MHz", placeholder: "433", required: true },
        { id: "velocityFactor", label: "Velocity Factor", placeholder: "0.95", required: true },
      ],
      (values) => {
        const frequencyMhz = toNumber(values.frequencyMhz);
        const velocityFactor = toNumber(values.velocityFactor);

        if (frequencyMhz === undefined || velocityFactor === undefined) {
          return idle(formula, "rf", ["Enter frequency and velocity factor."]);
        }
        if (frequencyMhz <= 0 || velocityFactor <= 0 || velocityFactor > 1.1) {
          return error(formula, "rf", ["Frequency must be positive and velocity factor should be in a physical range."]);
        }

        const c = 299_792_458;
        const f = frequencyMhz * 1e6;
        const quarter = (c / (4 * f)) * velocityFactor;
        const half = 2 * quarter;

        return ok(
          formula,
          "rf",
          { label: "Quarter-Wave Length", value: round(quarter, 6), unit: "m" },
          [{ label: "Half-Wave Length", value: round(half, 6), unit: "m" }],
          [
            { label: "Quarter-Wave", value: round(quarter * 100, 4), unit: "cm" },
            { label: "Half-Wave", value: round(half * 100, 4), unit: "cm" },
          ],
          ["Compute free-space quarter wavelength and scale by velocity factor."]
        );
      }
    );
  },

  "free-space-path-loss-calculator": (calculator) => {
    const formula = "FSPL(dB) = 32.44 + 20log10(f_MHz) + 20log10(d_km)";
    return createDefinition(
      calculator,
      formula,
      "rf",
      [
        { id: "frequencyMhz", label: "Frequency", unit: "MHz", placeholder: "2400", required: true },
        { id: "distanceKm", label: "Distance", unit: "km", placeholder: "1", required: true },
      ],
      (values) => {
        const frequencyMhz = toNumber(values.frequencyMhz);
        const distanceKm = toNumber(values.distanceKm);

        if (frequencyMhz === undefined || distanceKm === undefined) {
          return idle(formula, "rf", ["Enter frequency and link distance."]);
        }
        if (frequencyMhz <= 0 || distanceKm <= 0) {
          return error(formula, "rf", ["Frequency and distance must be greater than zero."]);
        }

        const fspl = 32.44 + 20 * Math.log10(frequencyMhz) + 20 * Math.log10(distanceKm);

        return ok(
          formula,
          "rf",
          { label: "Free-Space Path Loss", value: round(fspl, 6), unit: "dB" },
          [
            { label: "Frequency", value: round(frequencyMhz, 6), unit: "MHz" },
            { label: "Distance", value: round(distanceKm, 6), unit: "km" },
          ],
          [],
          ["Apply standard FSPL equation in MHz and km units."]
        );
      }
    );
  },

  "transmission-line-impedance-calculator": (calculator) => {
    const formula = "Z0 ~= (87/sqrt(er + 1.41)) * ln(5.98h/(0.8w + t))";
    return createDefinition(
      calculator,
      formula,
      "rf",
      [
        { id: "er", label: "Dielectric Constant", placeholder: "4.2", required: true },
        { id: "heightMm", label: "Substrate Height", unit: "mm", placeholder: "1.6", required: true },
        { id: "widthMm", label: "Trace Width", unit: "mm", placeholder: "3", required: true },
        { id: "thicknessMm", label: "Copper Thickness", unit: "mm", placeholder: "0.035", required: true },
      ],
      (values) => {
        const er = toNumber(values.er);
        const heightMm = toNumber(values.heightMm);
        const widthMm = toNumber(values.widthMm);
        const thicknessMm = toNumber(values.thicknessMm);

        if (er === undefined || heightMm === undefined || widthMm === undefined || thicknessMm === undefined) {
          return idle(formula, "rf", ["Enter dielectric constant and microstrip dimensions."]);
        }
        if (er <= 1 || heightMm <= 0 || widthMm <= 0 || thicknessMm < 0) {
          return error(formula, "rf", ["Check dimensions and dielectric value (er > 1)."]);
        }

        const denominator = 0.8 * widthMm + thicknessMm;
        const ratio = (5.98 * heightMm) / denominator;
        if (ratio <= 0) {
          return error(formula, "rf", ["Geometry produced invalid logarithm input."]);
        }

        const z0 = (87 / Math.sqrt(er + 1.41)) * Math.log(ratio);

        return ok(
          formula,
          "rf",
          { label: "Characteristic Impedance", value: round(z0, 6), unit: "ohm" },
          [{ label: "Geometry Ratio", value: round(ratio, 6) }],
          [],
          ["Apply common microstrip closed-form approximation.", "Use output as first-pass target before field-solver refinement."]
        );
      }
    );
  },

  "vswr-calculator": (calculator) => {
    const formula = "Gamma = sqrt(Pr/Pf), VSWR = (1 + |Gamma|)/(1 - |Gamma|)";
    return createDefinition(
      calculator,
      formula,
      "rf",
      [
        { id: "forwardPower", label: "Forward Power", unit: "W", placeholder: "100", required: true },
        { id: "reflectedPower", label: "Reflected Power", unit: "W", placeholder: "4", required: true },
      ],
      (values) => {
        const forwardPower = toNumber(values.forwardPower);
        const reflectedPower = toNumber(values.reflectedPower);

        if (forwardPower === undefined || reflectedPower === undefined) {
          return idle(formula, "rf", ["Enter forward and reflected power."]);
        }
        if (forwardPower <= 0 || reflectedPower < 0 || reflectedPower >= forwardPower) {
          return error(formula, "rf", ["Use forward power > 0 and reflected power in [0, forward power)."]);
        }

        const gamma = Math.sqrt(reflectedPower / forwardPower);
        const vswr = (1 + gamma) / (1 - gamma);
        const returnLoss = -20 * Math.log10(gamma);

        return ok(
          formula,
          "rf",
          { label: "VSWR", value: round(vswr, 6) },
          [
            { label: "Reflection Coefficient", value: round(gamma, 6) },
            { label: "Return Loss", value: round(returnLoss, 6), unit: "dB" },
          ],
          [],
          ["Derive reflection coefficient from reflected/forward power ratio.", "Convert to VSWR and return-loss metrics."]
        );
      }
    );
  },

  "modulation-index-calculator": (calculator) => {
    const formula = "m = Vmod / Vcarrier";
    return createDefinition(
      calculator,
      formula,
      "rf",
      [
        { id: "modulating", label: "Modulating Amplitude", unit: "V", placeholder: "1", required: true },
        { id: "carrier", label: "Carrier Amplitude", unit: "V", placeholder: "2", required: true },
      ],
      (values) => {
        const modulating = toNumber(values.modulating);
        const carrier = toNumber(values.carrier);

        if (modulating === undefined || carrier === undefined) {
          return idle(formula, "rf", ["Enter modulating and carrier amplitudes."]);
        }
        if (carrier <= 0 || modulating < 0) {
          return error(formula, "rf", ["Carrier must be positive and modulating amplitude non-negative."]);
        }

        const index = modulating / carrier;
        const overModulated = index > 1;

        return ok(
          formula,
          "rf",
          { label: "Modulation Index", value: round(index, 6) },
          [
            { label: "Modulation Depth", value: round(index * 100, 6), unit: "%" },
            { label: "Status", value: overModulated ? "Over-modulated" : "Within linear AM range" },
          ],
          [],
          ["Divide modulating envelope amplitude by carrier amplitude.", "Flag modulation index above 1 as over-modulation."]
        );
      }
    );
  },

  "copper-current-capacity-calculator": (calculator) => {
    const formula = "I = k * (DeltaT^0.44) * (A^0.725)";
    return createDefinition(
      calculator,
      formula,
      "pcb",
      [
        { id: "widthMm", label: "Trace Width", unit: "mm", placeholder: "1", required: true },
        { id: "copperOz", label: "Copper Weight", unit: "oz", placeholder: "1", required: true },
        { id: "tempRise", label: "Allowed Temp Rise", unit: "C", placeholder: "20", required: true },
      ],
      (values) => {
        const widthMm = toNumber(values.widthMm);
        const copperOz = toNumber(values.copperOz);
        const tempRise = toNumber(values.tempRise);

        if (widthMm === undefined || copperOz === undefined || tempRise === undefined) {
          return idle(formula, "pcb", ["Enter trace width, copper weight, and temperature rise limit."]);
        }
        if (widthMm <= 0 || copperOz <= 0 || tempRise <= 0) {
          return error(formula, "pcb", ["All inputs must be greater than zero."]);
        }

        const k = 0.048;
        const thicknessMil = copperOz * 1.378;
        const widthMil = widthMm / 0.0254;
        const areaMil2 = widthMil * thicknessMil;
        const current = k * Math.pow(tempRise, 0.44) * Math.pow(areaMil2, 0.725);

        return ok(
          formula,
          "pcb",
          { label: "Current Capacity", value: round(current, 6), unit: "A" },
          [
            { label: "Trace Cross-Section", value: round(areaMil2, 6), unit: "mil^2" },
            { label: "Copper Thickness", value: round(thicknessMil, 6), unit: "mil" },
          ],
          [],
          ["Convert geometry to IPC-2221 cross-sectional area.", "Apply empirical current-density relation."]
        );
      }
    );
  },

  "via-current-calculator": (calculator) => {
    const formula = "Imax ~= J * pi * d * t";
    return createDefinition(
      calculator,
      formula,
      "pcb",
      [
        { id: "holeMm", label: "Finished Hole Diameter", unit: "mm", placeholder: "0.3", required: true },
        { id: "platingUm", label: "Plating Thickness", unit: "um", placeholder: "25", required: true },
        { id: "currentDensity", label: "Current Density", unit: "A/mm^2", placeholder: "35", required: true },
      ],
      (values) => {
        const holeMm = toNumber(values.holeMm);
        const platingUm = toNumber(values.platingUm);
        const currentDensity = toNumber(values.currentDensity);

        if (holeMm === undefined || platingUm === undefined || currentDensity === undefined) {
          return idle(formula, "pcb", ["Enter via geometry and allowable current density."]);
        }
        if (holeMm <= 0 || platingUm <= 0 || currentDensity <= 0) {
          return error(formula, "pcb", ["All values must be greater than zero."]);
        }

        const platingMm = platingUm * 1e-3;
        const wallArea = Math.PI * holeMm * platingMm;
        const current = wallArea * currentDensity;

        return ok(
          formula,
          "pcb",
          { label: "Estimated Via Current", value: round(current, 6), unit: "A" },
          [{ label: "Copper Wall Area", value: round(wallArea, 6), unit: "mm^2" }],
          [],
          ["Compute via barrel copper cross-sectional area.", "Multiply by allowable current density."]
        );
      }
    );
  },

  "track-resistance-calculator": (calculator) => {
    const formula = "R = rho * L / (W * t)";
    return createDefinition(
      calculator,
      formula,
      "pcb",
      [
        { id: "lengthMm", label: "Trace Length", unit: "mm", placeholder: "100", required: true },
        { id: "widthMm", label: "Trace Width", unit: "mm", placeholder: "0.5", required: true },
        { id: "thicknessUm", label: "Copper Thickness", unit: "um", placeholder: "35", required: true },
      ],
      (values) => {
        const lengthMm = toNumber(values.lengthMm);
        const widthMm = toNumber(values.widthMm);
        const thicknessUm = toNumber(values.thicknessUm);

        if (lengthMm === undefined || widthMm === undefined || thicknessUm === undefined) {
          return idle(formula, "pcb", ["Enter trace length, width, and copper thickness."]);
        }
        if (lengthMm <= 0 || widthMm <= 0 || thicknessUm <= 0) {
          return error(formula, "pcb", ["All values must be greater than zero."]);
        }

        const rho = 1.724e-8;
        const l = lengthMm * 1e-3;
        const area = (widthMm * 1e-3) * (thicknessUm * 1e-6);
        const resistance = (rho * l) / area;

        return ok(
          formula,
          "pcb",
          { label: "Track Resistance", value: round(resistance, 6), unit: "ohm" },
          [{ label: "Track Resistance", value: round(resistance * 1000, 3), unit: "mohm" }],
          [],
          ["Convert all geometry values to SI units.", "Apply conductor resistance equation for copper traces."]
        );
      }
    );
  },

  "solder-paste-volume-calculator": (calculator) => {
    const formula = "Volume = apertureLength * apertureWidth * stencilThickness";
    return createDefinition(
      calculator,
      formula,
      "pcb",
      [
        { id: "lengthMm", label: "Aperture Length", unit: "mm", placeholder: "1.2", required: true },
        { id: "widthMm", label: "Aperture Width", unit: "mm", placeholder: "0.6", required: true },
        { id: "thicknessMm", label: "Stencil Thickness", unit: "mm", placeholder: "0.12", required: true },
      ],
      (values) => {
        const lengthMm = toNumber(values.lengthMm);
        const widthMm = toNumber(values.widthMm);
        const thicknessMm = toNumber(values.thicknessMm);

        if (lengthMm === undefined || widthMm === undefined || thicknessMm === undefined) {
          return idle(formula, "pcb", ["Enter stencil aperture dimensions and thickness."]);
        }
        if (lengthMm <= 0 || widthMm <= 0 || thicknessMm <= 0) {
          return error(formula, "pcb", ["All values must be greater than zero."]);
        }

        const volumeMm3 = lengthMm * widthMm * thicknessMm;

        return ok(
          formula,
          "pcb",
          { label: "Paste Volume", value: round(volumeMm3, 6), unit: "mm^3" },
          [{ label: "Aperture Area", value: round(lengthMm * widthMm, 6), unit: "mm^2" }],
          [{ label: "Paste Volume", value: round(volumeMm3 * 1000, 6), unit: "uL" }],
          ["Multiply aperture area by stencil thickness to estimate deposited paste volume."]
        );
      }
    );
  },

  "battery-internal-resistance-calculator": (calculator) => {
    const formula = "Rinternal = (Voc - Vload) / Iload";
    return createDefinition(
      calculator,
      formula,
      "repair",
      [
        { id: "voc", label: "Open-Circuit Voltage", unit: "V", placeholder: "12.7", required: true },
        { id: "vload", label: "Loaded Voltage", unit: "V", placeholder: "12.1", required: true },
        { id: "loadCurrent", label: "Load Current", unit: "A", placeholder: "20", required: true },
      ],
      (values) => {
        const voc = toNumber(values.voc);
        const vload = toNumber(values.vload);
        const loadCurrent = toNumber(values.loadCurrent);

        if (voc === undefined || vload === undefined || loadCurrent === undefined) {
          return idle(formula, "repair", ["Enter open-circuit/load voltage and test current."]);
        }
        if (loadCurrent <= 0 || voc < vload) {
          return error(formula, "repair", ["Load current must be positive and Voc should be >= Vload."]);
        }

        const rInternal = (voc - vload) / loadCurrent;

        return ok(
          formula,
          "repair",
          { label: "Internal Resistance", value: round(rInternal, 6), unit: "ohm" },
          [{ label: "Voltage Drop Under Load", value: round(voc - vload, 6), unit: "V" }],
          [{ label: "Internal Resistance", value: round(rInternal * 1000, 3), unit: "mohm" }],
          ["Measure voltage sag under known current load.", "Apply equivalent series resistance extraction."]
        );
      }
    );
  },

  "continuity-voltage-drop-calculator": (calculator) => {
    const formula = "Vdrop = I * Rpath";
    return createDefinition(
      calculator,
      formula,
      "repair",
      [
        { id: "current", label: "Test Current", unit: "A", placeholder: "0.5", required: true },
        { id: "pathResistance", label: "Path Resistance", unit: "ohm", placeholder: "0.2", required: true },
      ],
      (values) => {
        const current = toNumber(values.current);
        const pathResistance = toNumber(values.pathResistance);

        if (current === undefined || pathResistance === undefined) {
          return idle(formula, "repair", ["Enter test current and path resistance."]);
        }
        if (current < 0 || pathResistance < 0) {
          return error(formula, "repair", ["Current and resistance cannot be negative."]);
        }

        const drop = current * pathResistance;

        return ok(
          formula,
          "repair",
          { label: "Voltage Drop", value: round(drop, 6), unit: "V" },
          [{ label: "Path Resistance", value: round(pathResistance, 6), unit: "ohm" }],
          [{ label: "Voltage Drop", value: round(drop * 1000, 3), unit: "mV" }],
          ["Use Ohm's law to estimate continuity voltage drop."]
        );
      }
    );
  },

  "esr-calculator": (calculator) => {
    const formula = "ESR = Vripple / Iripple";
    return createDefinition(
      calculator,
      formula,
      "repair",
      [
        { id: "rippleVoltage", label: "Ripple Voltage", unit: "V", placeholder: "0.05", required: true },
        { id: "rippleCurrent", label: "Ripple Current", unit: "A", placeholder: "0.5", required: true },
      ],
      (values) => {
        const rippleVoltage = toNumber(values.rippleVoltage);
        const rippleCurrent = toNumber(values.rippleCurrent);

        if (rippleVoltage === undefined || rippleCurrent === undefined) {
          return idle(formula, "repair", ["Enter ripple voltage and ripple current."]);
        }
        if (rippleVoltage < 0 || rippleCurrent <= 0) {
          return error(formula, "repair", ["Ripple voltage must be non-negative and ripple current positive."]);
        }

        const esr = rippleVoltage / rippleCurrent;

        return ok(
          formula,
          "repair",
          { label: "Equivalent Series Resistance", value: round(esr, 6), unit: "ohm" },
          [{ label: "Ripple Current", value: round(rippleCurrent, 6), unit: "A" }],
          [{ label: "ESR", value: round(esr * 1000, 3), unit: "mohm" }],
          ["Divide AC ripple voltage by ripple current to estimate ESR."]
        );
      }
    );
  },

  "power-supply-ripple-calculator": (calculator) => {
    const formula = "Ripple% = Vripple_pp / Vdc * 100";
    return createDefinition(
      calculator,
      formula,
      "repair",
      [
        { id: "vdc", label: "DC Output", unit: "V", placeholder: "12", required: true },
        { id: "rippleVpp", label: "Ripple", unit: "Vpp", placeholder: "0.12", required: true },
      ],
      (values) => {
        const vdc = toNumber(values.vdc);
        const rippleVpp = toNumber(values.rippleVpp);

        if (vdc === undefined || rippleVpp === undefined) {
          return idle(formula, "repair", ["Enter DC output voltage and measured ripple."]);
        }
        if (vdc <= 0 || rippleVpp < 0) {
          return error(formula, "repair", ["DC voltage must be positive and ripple cannot be negative."]);
        }

        const ripplePercent = (rippleVpp / vdc) * 100;

        return ok(
          formula,
          "repair",
          { label: "Ripple Percentage", value: round(ripplePercent, 6), unit: "%" },
          [{ label: "Ripple Voltage", value: round(rippleVpp, 6), unit: "Vpp" }],
          [{ label: "Ripple Voltage", value: round(rippleVpp * 1000, 3), unit: "mVpp" }],
          ["Normalize ripple amplitude against nominal DC output."]
        );
      }
    );
  },

  "load-test-calculator": (calculator) => {
    const formula = "Regulation% = (VnoLoad - VfullLoad) / VfullLoad * 100";
    return createDefinition(
      calculator,
      formula,
      "repair",
      [
        { id: "noLoad", label: "No-Load Voltage", unit: "V", placeholder: "12.2", required: true },
        { id: "fullLoad", label: "Full-Load Voltage", unit: "V", placeholder: "11.7", required: true },
        { id: "loadCurrent", label: "Load Current", unit: "A", placeholder: "8", required: true },
      ],
      (values) => {
        const noLoad = toNumber(values.noLoad);
        const fullLoad = toNumber(values.fullLoad);
        const loadCurrent = toNumber(values.loadCurrent);

        if (noLoad === undefined || fullLoad === undefined || loadCurrent === undefined) {
          return idle(formula, "repair", ["Enter no-load/full-load voltages and applied load current."]);
        }
        if (fullLoad <= 0 || loadCurrent < 0) {
          return error(formula, "repair", ["Full-load voltage must be positive and load current non-negative."]);
        }

        const regulation = ((noLoad - fullLoad) / fullLoad) * 100;
        const outputResistance = loadCurrent > 0 ? (noLoad - fullLoad) / loadCurrent : 0;

        return ok(
          formula,
          "repair",
          { label: "Load Regulation", value: round(regulation, 6), unit: "%" },
          [{ label: "Effective Output Resistance", value: round(outputResistance, 6), unit: "ohm" }],
          [{ label: "Voltage Drop", value: round(noLoad - fullLoad, 6), unit: "V" }],
          ["Compute regulation as percent voltage drop from no-load to full-load.", "Derive equivalent output resistance from load test points."]
        );
      }
    );
  },
};

export const buildRealDefinition = (
  calculator: CatalogCalculator
): CalculatorDefinition | undefined => {
  const builder = builders[calculator.slug];
  return builder ? builder(calculator) : undefined;
};
