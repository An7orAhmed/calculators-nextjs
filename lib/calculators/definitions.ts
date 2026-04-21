import { getCalculatorBySlug } from "@/lib/calculators/catalog";
import { buildRealDefinition } from "@/lib/calculators/real-definitions";
import type {
  CalculationOutput,
  CalculatorDefinition,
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

const parseResistorList = (value: string | undefined): number[] => {
  if (!value) {
    return [];
  }

  return value
    .split(/[\s,;]+/)
    .map((item) => Number(item))
    .filter((item) => Number.isFinite(item) && item > 0);
};

const chooseStandardFuse = (current: number): number => {
  const standardValues = [
    0.5, 1, 2, 3, 4, 5, 6.3, 8, 10, 12, 15, 20, 25, 30, 32, 40, 50, 63, 80, 100,
  ];
  return standardValues.find((value) => value >= current) ?? standardValues[standardValues.length - 1];
};

const generatedDefinitions: Record<string, CalculatorDefinition> = {};

const definitions: Record<string, CalculatorDefinition> = {
  "ohms-law-calculator": {
    slug: "ohms-law-calculator",
    title: "Ohm's Law Calculator",
    categoryLabel: "Core Basic Calculators",
    summary: "Solve voltage, current, resistance, and power from any two known values.",
    formulaLatex: "V = I * R, P = V * I",
    diagramId: "ohm",
    inputs: [
      { id: "voltage", label: "Voltage", unit: "V", placeholder: "12" },
      { id: "current", label: "Current", unit: "A", placeholder: "0.2" },
      { id: "resistance", label: "Resistance", unit: "ohm", placeholder: "60" },
    ],
    compute: (values) => {
      const formula = "V = I * R, I = V / R, R = V / I, P = V * I";
      const voltage = toNumber(values.voltage);
      const current = toNumber(values.current);
      const resistance = toNumber(values.resistance);
      const knownCount = [voltage, current, resistance].filter((value) => value !== undefined).length;

      if (knownCount < 2) {
        return idle(formula, "ohm", [
          "Enter any two values among voltage, current, and resistance.",
          "The remaining value and power are solved automatically.",
        ]);
      }

      let solvedVoltage = voltage;
      let solvedCurrent = current;
      let solvedResistance = resistance;

      if (solvedVoltage === undefined && solvedCurrent !== undefined && solvedResistance !== undefined) {
        solvedVoltage = solvedCurrent * solvedResistance;
      }
      if (solvedCurrent === undefined && solvedVoltage !== undefined && solvedResistance !== undefined) {
        if (solvedResistance === 0) {
          return error(formula, "ohm", ["Resistance cannot be zero when solving current."]);
        }
        solvedCurrent = solvedVoltage / solvedResistance;
      }
      if (solvedResistance === undefined && solvedVoltage !== undefined && solvedCurrent !== undefined) {
        if (solvedCurrent === 0) {
          return error(formula, "ohm", ["Current cannot be zero when solving resistance."]);
        }
        solvedResistance = solvedVoltage / solvedCurrent;
      }

      if (
        solvedVoltage === undefined ||
        solvedCurrent === undefined ||
        solvedResistance === undefined
      ) {
        return error(formula, "ohm", ["Unable to solve values. Check the entered numbers."]);
      }

      if (solvedResistance <= 0) {
        return error(formula, "ohm", ["Resistance must be greater than zero."]);
      }

      const power = solvedVoltage * solvedCurrent;

      return ok(
        formula,
        "ohm",
        { label: "Power", value: round(power, 4), unit: "W" },
        [
          { label: "Voltage", value: round(solvedVoltage, 4), unit: "V" },
          { label: "Current", value: round(solvedCurrent, 6), unit: "A" },
          { label: "Resistance", value: round(solvedResistance, 4), unit: "ohm" },
        ],
        [
          { label: "Current", value: round(solvedCurrent * 1000, 3), unit: "mA" },
          { label: "Resistance", value: round(solvedResistance / 1000, 6), unit: "kohm" },
          { label: "Power", value: round(power * 1000, 3), unit: "mW" },
        ],
        [
          "Identify two known variables from V, I, and R.",
          "Use Ohm's law to solve the missing electrical quantity.",
          "Compute power using P = V * I for final verification.",
        ],
        [
          "Use resistor wattage with at least 2x safety margin in practical designs.",
          "For AC analysis, use RMS values unless otherwise specified.",
        ]
      );
    },
  },
  "power-calculator": {
    slug: "power-calculator",
    title: "Power Calculator",
    categoryLabel: "Core Basic Calculators",
    summary: "Compute electrical power using VI, I^2R, or V^2/R relationships.",
    formulaLatex: "P = V * I, P = I^2 * R, P = V^2 / R",
    diagramId: "power",
    inputs: [
      { id: "voltage", label: "Voltage", unit: "V", placeholder: "24" },
      { id: "current", label: "Current", unit: "A", placeholder: "1.5" },
      { id: "resistance", label: "Resistance", unit: "ohm", placeholder: "16" },
    ],
    compute: (values) => {
      const formula = "P = V * I, P = I^2 * R, P = V^2 / R";
      const voltage = toNumber(values.voltage);
      const current = toNumber(values.current);
      const resistance = toNumber(values.resistance);

      let solvedVoltage = voltage;
      let solvedCurrent = current;
      let solvedResistance = resistance;
      let power: number | undefined;
      let branch = "";

      if (voltage !== undefined && current !== undefined) {
        power = voltage * current;
        if (resistance === undefined && current !== 0) {
          solvedResistance = voltage / current;
        }
        branch = "P = V * I";
      } else if (current !== undefined && resistance !== undefined) {
        power = current * current * resistance;
        solvedVoltage = current * resistance;
        branch = "P = I^2 * R";
      } else if (voltage !== undefined && resistance !== undefined) {
        if (resistance === 0) {
          return error(formula, "power", ["Resistance cannot be zero."]);
        }
        power = (voltage * voltage) / resistance;
        solvedCurrent = voltage / resistance;
        branch = "P = V^2 / R";
      } else {
        return idle(formula, "power", [
          "Enter voltage and current, or current and resistance, or voltage and resistance.",
        ]);
      }

      if (power === undefined) {
        return error(formula, "power", ["Failed to compute power from the provided values."]);
      }

      return ok(
        formula,
        "power",
        { label: "Power", value: round(power, 4), unit: "W" },
        [
          { label: "Voltage", value: round(solvedVoltage ?? 0, 4), unit: "V" },
          { label: "Current", value: round(solvedCurrent ?? 0, 6), unit: "A" },
          { label: "Resistance", value: round(solvedResistance ?? 0, 4), unit: "ohm" },
        ],
        [
          { label: "Power", value: round(power / 1000, 6), unit: "kW" },
          { label: "Power", value: round(power * 1000, 3), unit: "mW" },
        ],
        [
          `Selected branch: ${branch}`,
          "Compute missing values to keep equations physically consistent.",
          "Use converted outputs for system-level power budgeting.",
        ]
      );
    },
  },
  "series-resistor-calculator": {
    slug: "series-resistor-calculator",
    title: "Series Resistor Calculator",
    categoryLabel: "Core Basic Calculators",
    summary: "Sum resistor values in series and estimate equivalent resistance quickly.",
    formulaLatex: "R_eq = R1 + R2 + ... + Rn",
    diagramId: "resistor-series",
    inputs: [
      {
        id: "resistors",
        label: "Resistor List",
        unit: "ohm",
        placeholder: "100, 220, 330",
        hint: "Separate values with commas or spaces.",
        inputType: "text",
      },
    ],
    compute: (values) => {
      const formula = "R_eq = R1 + R2 + ... + Rn";
      const resistors = parseResistorList(values.resistors);
      if (resistors.length === 0) {
        return idle(formula, "resistor-series", ["Enter one or more positive resistor values."]);
      }

      const total = resistors.reduce((sum, resistor) => sum + resistor, 0);
      const average = total / resistors.length;

      return ok(
        formula,
        "resistor-series",
        { label: "Equivalent Resistance", value: round(total, 4), unit: "ohm" },
        [
          { label: "Resistor Count", value: resistors.length },
          { label: "Average Value", value: round(average, 4), unit: "ohm" },
        ],
        [{ label: "Equivalent Resistance", value: round(total / 1000, 6), unit: "kohm" }],
        [
          "Series components carry identical current through each element.",
          "Equivalent resistance is the arithmetic sum of all branch resistances.",
        ]
      );
    },
  },
  "parallel-resistor-calculator": {
    slug: "parallel-resistor-calculator",
    title: "Parallel Resistor Calculator",
    categoryLabel: "Core Basic Calculators",
    summary: "Compute parallel resistor equivalent and branch conductance quickly.",
    formulaLatex: "1 / R_eq = 1 / R1 + 1 / R2 + ... + 1 / Rn",
    diagramId: "resistor-parallel",
    inputs: [
      {
        id: "resistors",
        label: "Resistor List",
        unit: "ohm",
        placeholder: "1000, 2200, 4700",
        hint: "Separate values with commas or spaces.",
        inputType: "text",
      },
    ],
    compute: (values) => {
      const formula = "1 / R_eq = 1 / R1 + 1 / R2 + ... + 1 / Rn";
      const resistors = parseResistorList(values.resistors);
      if (resistors.length < 2) {
        return idle(formula, "resistor-parallel", [
          "Enter at least two resistor values for a parallel network.",
        ]);
      }

      const reciprocalSum = resistors.reduce((sum, resistor) => sum + 1 / resistor, 0);
      if (reciprocalSum <= 0) {
        return error(formula, "resistor-parallel", ["Invalid resistor values."]);
      }

      const equivalent = 1 / reciprocalSum;
      const conductance = reciprocalSum;

      return ok(
        formula,
        "resistor-parallel",
        { label: "Equivalent Resistance", value: round(equivalent, 6), unit: "ohm" },
        [
          { label: "Branch Count", value: resistors.length },
          { label: "Total Conductance", value: round(conductance, 6), unit: "S" },
        ],
        [{ label: "Equivalent Resistance", value: round(equivalent / 1000, 8), unit: "kohm" }],
        [
          "Convert each branch to conductance using G = 1/R.",
          "Sum all conductances and invert the result to obtain equivalent resistance.",
        ]
      );
    },
  },
  "voltage-divider-calculator": {
    slug: "voltage-divider-calculator",
    title: "Voltage Divider Calculator",
    categoryLabel: "Core Basic Calculators",
    summary: "Calculate divider output voltage, branch current, and dissipation estimates.",
    formulaLatex: "Vout = Vin * R2 / (R1 + R2)",
    diagramId: "divider",
    inputs: [
      { id: "vin", label: "Input Voltage", unit: "V", placeholder: "12", required: true },
      { id: "r1", label: "R1", unit: "ohm", placeholder: "10000", required: true },
      { id: "r2", label: "R2", unit: "ohm", placeholder: "4700", required: true },
    ],
    compute: (values) => {
      const formula = "Vout = Vin * R2 / (R1 + R2)";
      const vin = toNumber(values.vin);
      const r1 = toNumber(values.r1);
      const r2 = toNumber(values.r2);

      if (vin === undefined || r1 === undefined || r2 === undefined) {
        return idle(formula, "divider", ["Enter Vin, R1, and R2 to compute divider output."]);
      }
      if (r1 <= 0 || r2 <= 0) {
        return error(formula, "divider", ["R1 and R2 must be greater than zero."]);
      }

      const totalResistance = r1 + r2;
      const current = vin / totalResistance;
      const vout = vin * (r2 / totalResistance);
      const p1 = current * current * r1;
      const p2 = current * current * r2;

      return ok(
        formula,
        "divider",
        { label: "Output Voltage", value: round(vout, 4), unit: "V" },
        [
          { label: "Divider Current", value: round(current, 6), unit: "A" },
          { label: "R1 Power", value: round(p1, 4), unit: "W" },
          { label: "R2 Power", value: round(p2, 4), unit: "W" },
        ],
        [
          { label: "Divider Current", value: round(current * 1000, 3), unit: "mA" },
          { label: "Output Voltage", value: round(vout * 1000, 2), unit: "mV" },
        ],
        [
          "Compute total resistance by adding R1 and R2.",
          "Find current flowing through the divider branch.",
          "Multiply Vin by R2 ratio to get Vout.",
        ],
        ["If a load is attached to Vout, use a loaded divider model for better accuracy."]
      );
    },
  },
  "led-resistor-calculator": {
    slug: "led-resistor-calculator",
    title: "LED Resistor Calculator",
    categoryLabel: "Core Basic Calculators",
    summary: "Size current-limiting resistor and estimate resistor wattage.",
    formulaLatex: "R = (Vs - Vf * N) / I",
    diagramId: "led",
    inputs: [
      { id: "supplyVoltage", label: "Supply Voltage", unit: "V", placeholder: "12", required: true },
      {
        id: "forwardVoltage",
        label: "LED Forward Voltage",
        unit: "V",
        placeholder: "2.1",
        required: true,
      },
      {
        id: "ledCount",
        label: "LEDs in Series",
        placeholder: "1",
        required: true,
        min: 1,
        step: 1,
      },
      {
        id: "currentMilliamp",
        label: "Target LED Current",
        unit: "mA",
        placeholder: "20",
        required: true,
      },
    ],
    compute: (values) => {
      const formula = "R = (Vs - Vf * N) / I";
      const supplyVoltage = toNumber(values.supplyVoltage);
      const forwardVoltage = toNumber(values.forwardVoltage);
      const ledCount = toNumber(values.ledCount);
      const currentMilliamp = toNumber(values.currentMilliamp);

      if (
        supplyVoltage === undefined ||
        forwardVoltage === undefined ||
        ledCount === undefined ||
        currentMilliamp === undefined
      ) {
        return idle(formula, "led", [
          "Enter source voltage, LED Vf, LED count, and target current.",
        ]);
      }

      if (ledCount <= 0 || currentMilliamp <= 0) {
        return error(formula, "led", ["LED count and current must be greater than zero."]);
      }

      const totalForwardVoltage = forwardVoltage * ledCount;
      if (supplyVoltage <= totalForwardVoltage) {
        return error(formula, "led", [
          "Supply voltage must be greater than total LED forward voltage.",
        ]);
      }

      const currentAmp = currentMilliamp / 1000;
      const resistor = (supplyVoltage - totalForwardVoltage) / currentAmp;
      const power = currentAmp * currentAmp * resistor;

      return ok(
        formula,
        "led",
        { label: "Resistor", value: round(resistor, 3), unit: "ohm" },
        [
          { label: "Resistor Power", value: round(power, 4), unit: "W" },
          { label: "Voltage Across Resistor", value: round(supplyVoltage - totalForwardVoltage, 4), unit: "V" },
          { label: "LED Branch Current", value: round(currentAmp, 6), unit: "A" },
        ],
        [
          { label: "Resistor", value: round(resistor / 1000, 6), unit: "kohm" },
          { label: "Resistor Power", value: round(power * 1000, 3), unit: "mW" },
        ],
        [
          "Compute total LED drop as forward voltage times number of LEDs.",
          "Subtract total LED drop from supply to get resistor drop.",
          "Use Ohm's law with target current to calculate resistor value.",
        ],
        ["Select the nearest standard resistor and at least 2x power margin."]
      );
    },
  },
  "rc-time-constant-calculator": {
    slug: "rc-time-constant-calculator",
    title: "RC Time Constant Calculator",
    categoryLabel: "Capacitor Calculators",
    summary: "Analyze charging curve landmarks and RC cutoff frequency.",
    formulaLatex: "tau = R * C, fc = 1 / (2 * pi * R * C)",
    diagramId: "rc",
    inputs: [
      { id: "resistance", label: "Resistance", unit: "ohm", placeholder: "10000", required: true },
      {
        id: "capacitanceMicro",
        label: "Capacitance",
        unit: "uF",
        placeholder: "4.7",
        required: true,
      },
    ],
    compute: (values) => {
      const formula = "tau = R * C";
      const resistance = toNumber(values.resistance);
      const capacitanceMicro = toNumber(values.capacitanceMicro);

      if (resistance === undefined || capacitanceMicro === undefined) {
        return idle(formula, "rc", ["Enter both resistance and capacitance."]);
      }
      if (resistance <= 0 || capacitanceMicro <= 0) {
        return error(formula, "rc", ["Resistance and capacitance must be positive."]);
      }

      const capacitanceF = capacitanceMicro * 1e-6;
      const tau = resistance * capacitanceF;
      const cutoff = 1 / (2 * Math.PI * tau);

      return ok(
        formula,
        "rc",
        { label: "Time Constant", value: round(tau, 6), unit: "s" },
        [
          { label: "63.2% Charge Time", value: round(tau, 6), unit: "s" },
          { label: "95% Charge Time", value: round(3 * tau, 6), unit: "s" },
          { label: "99% Charge Time", value: round(5 * tau, 6), unit: "s" },
          { label: "Cutoff Frequency", value: round(cutoff, 4), unit: "Hz" },
        ],
        [
          { label: "Time Constant", value: round(tau * 1000, 4), unit: "ms" },
          { label: "Time Constant", value: round(tau * 1000000, 2), unit: "us" },
          { label: "Cutoff Frequency", value: round(cutoff / 1000, 5), unit: "kHz" },
        ],
        [
          "Convert capacitance from microfarad to farad.",
          "Multiply resistance and capacitance to obtain tau.",
          "Use tau to estimate response milestones and RC cutoff frequency.",
        ]
      );
    },
  },
  "555-timer-astable-calculator": {
    slug: "555-timer-astable-calculator",
    title: "555 Timer Astable Calculator",
    categoryLabel: "Timer / Oscillator Calculators",
    summary: "Compute output frequency, duty cycle, and on/off intervals for 555 astable mode.",
    formulaLatex: "f = 1.44 / ((R1 + 2R2) * C)",
    diagramId: "timer555",
    inputs: [
      { id: "r1", label: "R1", unit: "ohm", placeholder: "1000", required: true },
      { id: "r2", label: "R2", unit: "ohm", placeholder: "4700", required: true },
      { id: "cMicro", label: "Capacitance", unit: "uF", placeholder: "0.01", required: true },
    ],
    compute: (values) => {
      const formula = "f = 1.44 / ((R1 + 2R2) * C)";
      const r1 = toNumber(values.r1);
      const r2 = toNumber(values.r2);
      const cMicro = toNumber(values.cMicro);

      if (r1 === undefined || r2 === undefined || cMicro === undefined) {
        return idle(formula, "timer555", ["Enter R1, R2, and C to calculate timing."]);
      }
      if (r1 <= 0 || r2 <= 0 || cMicro <= 0) {
        return error(formula, "timer555", ["R1, R2, and C must be greater than zero."]);
      }

      const c = cMicro * 1e-6;
      const ton = 0.693 * (r1 + r2) * c;
      const toff = 0.693 * r2 * c;
      const period = ton + toff;
      const frequency = 1 / period;
      const duty = (ton / period) * 100;

      return ok(
        formula,
        "timer555",
        { label: "Frequency", value: round(frequency, 4), unit: "Hz" },
        [
          { label: "Duty Cycle", value: round(duty, 3), unit: "%" },
          { label: "On Time", value: round(ton, 6), unit: "s" },
          { label: "Off Time", value: round(toff, 6), unit: "s" },
          { label: "Period", value: round(period, 6), unit: "s" },
        ],
        [
          { label: "Frequency", value: round(frequency / 1000, 6), unit: "kHz" },
          { label: "Period", value: round(period * 1000, 4), unit: "ms" },
        ],
        [
          "Convert capacitance from microfarads to farads.",
          "Compute Ton and Toff using 555 timing equations.",
          "Derive period and invert for frequency.",
        ],
        ["High duty-cycle outputs may require diode shaping for symmetric PWM."]
      );
    },
  },
  "pwm-frequency-calculator": {
    slug: "pwm-frequency-calculator",
    title: "PWM Frequency Calculator",
    categoryLabel: "Timer / Oscillator Calculators",
    summary: "Compute PWM frequency, period, and duty cycle resolution from timer settings.",
    formulaLatex: "f_pwm = f_clk / (prescaler * (TOP + 1))",
    diagramId: "pwm",
    inputs: [
      { id: "clockHz", label: "Timer Clock", unit: "Hz", placeholder: "16000000", required: true },
      { id: "prescaler", label: "Prescaler", placeholder: "64", required: true },
      { id: "top", label: "TOP Value", placeholder: "255", required: true },
    ],
    compute: (values) => {
      const formula = "f_pwm = f_clk / (prescaler * (TOP + 1))";
      const clockHz = toNumber(values.clockHz);
      const prescaler = toNumber(values.prescaler);
      const top = toNumber(values.top);

      if (clockHz === undefined || prescaler === undefined || top === undefined) {
        return idle(formula, "pwm", ["Enter clock, prescaler, and TOP value."]);
      }
      if (clockHz <= 0 || prescaler <= 0 || top < 0) {
        return error(formula, "pwm", ["Clock and prescaler must be positive, TOP cannot be negative."]);
      }

      const frequency = clockHz / (prescaler * (top + 1));
      const period = 1 / frequency;
      const dutyStep = 100 / (top + 1);

      return ok(
        formula,
        "pwm",
        { label: "PWM Frequency", value: round(frequency, 4), unit: "Hz" },
        [
          { label: "Period", value: round(period, 8), unit: "s" },
          { label: "Duty Step", value: round(dutyStep, 5), unit: "%" },
          { label: "Resolution", value: round(Math.log2(top + 1), 3), unit: "bits" },
        ],
        [
          { label: "PWM Frequency", value: round(frequency / 1000, 6), unit: "kHz" },
          { label: "Period", value: round(period * 1000000, 3), unit: "us" },
        ],
        [
          "Compute timer divisor from prescaler and period register size.",
          "Divide timer clock by divisor to obtain PWM carrier frequency.",
          "Use TOP value to estimate duty-cycle granularity.",
        ]
      );
    },
  },
  "fuse-size-calculator": {
    slug: "fuse-size-calculator",
    title: "Fuse Size Calculator",
    categoryLabel: "Protection / Safety",
    summary: "Recommend practical fuse rating with surge and safety factors.",
    formulaLatex: "I_fuse = I_load * surge_factor * safety_factor",
    diagramId: "fuse",
    inputs: [
      { id: "loadCurrent", label: "Continuous Load Current", unit: "A", placeholder: "4.2", required: true },
      {
        id: "surgeFactor",
        label: "Surge Factor",
        placeholder: "1.25",
        required: true,
        hint: "Typical range: 1.1 to 2.5",
      },
      {
        id: "safetyFactor",
        label: "Safety Factor",
        placeholder: "1.25",
        required: true,
        hint: "Typical range: 1.15 to 1.6",
      },
    ],
    compute: (values) => {
      const formula = "I_fuse = I_load * surge_factor * safety_factor";
      const loadCurrent = toNumber(values.loadCurrent);
      const surgeFactor = toNumber(values.surgeFactor);
      const safetyFactor = toNumber(values.safetyFactor);

      if (loadCurrent === undefined || surgeFactor === undefined || safetyFactor === undefined) {
        return idle(formula, "fuse", ["Enter load current plus surge and safety factors."]);
      }
      if (loadCurrent <= 0 || surgeFactor <= 0 || safetyFactor <= 0) {
        return error(formula, "fuse", ["All values must be greater than zero."]);
      }

      const recommended = loadCurrent * surgeFactor * safetyFactor;
      const standard = chooseStandardFuse(recommended);

      return ok(
        formula,
        "fuse",
        { label: "Recommended Fuse", value: round(standard, 2), unit: "A" },
        [
          { label: "Raw Calculated Current", value: round(recommended, 4), unit: "A" },
          { label: "Continuous Load", value: round(loadCurrent, 4), unit: "A" },
          { label: "Headroom", value: round(((standard - loadCurrent) / loadCurrent) * 100, 2), unit: "%" },
        ],
        [
          { label: "Continuous Load", value: round(loadCurrent * 1000, 1), unit: "mA" },
          { label: "Recommended Fuse", value: round(standard * 1000, 1), unit: "mA" },
        ],
        [
          "Multiply steady-state current by startup surge factor.",
          "Apply extra safety margin for thermal drift and tolerance.",
          "Select the next higher standard fuse rating.",
        ],
        ["Use fuse type (fast, slow-blow) based on inrush profile and transient behavior."]
      );
    },
  },
  "adc-resolution-calculator": {
    slug: "adc-resolution-calculator",
    title: "ADC Resolution Calculator",
    categoryLabel: "Microcontroller / Processor Calculators",
    summary: "Compute LSB size, max digital code, and quantization error.",
    formulaLatex: "LSB = Vref / 2^N",
    diagramId: "adc",
    inputs: [
      { id: "bits", label: "ADC Bits", placeholder: "12", required: true, min: 1, step: 1 },
      { id: "vref", label: "Reference Voltage", unit: "V", placeholder: "3.3", required: true },
    ],
    compute: (values) => {
      const formula = "LSB = Vref / 2^N";
      const bits = toNumber(values.bits);
      const vref = toNumber(values.vref);

      if (bits === undefined || vref === undefined) {
        return idle(formula, "adc", ["Enter ADC bit depth and reference voltage."]);
      }
      if (bits <= 0 || vref <= 0) {
        return error(formula, "adc", ["Bit depth and reference voltage must be positive."]);
      }

      const levels = Math.pow(2, bits);
      const maxCode = levels - 1;
      const lsb = vref / levels;
      const quantizationError = lsb / 2;

      return ok(
        formula,
        "adc",
        { label: "LSB Size", value: round(lsb, 8), unit: "V" },
        [
          { label: "Total Levels", value: levels },
          { label: "Max Code", value: maxCode },
          { label: "Quantization Error (+/-)", value: round(quantizationError, 8), unit: "V" },
        ],
        [
          { label: "LSB Size", value: round(lsb * 1000, 5), unit: "mV" },
          { label: "Quantization Error (+/-)", value: round(quantizationError * 1000, 5), unit: "mV" },
        ],
        [
          "Compute number of representable codes using 2^N.",
          "Divide reference voltage by total levels to get one LSB.",
          "Half LSB gives ideal quantization uncertainty.",
        ]
      );
    },
  },
  "uart-baud-rate-calculator": {
    slug: "uart-baud-rate-calculator",
    title: "UART Baud Rate Calculator",
    categoryLabel: "Microcontroller / Processor Calculators",
    summary: "Find UART divisor and baud error from clock and oversampling ratio.",
    formulaLatex: "DIV = f_clk / (oversampling * baud)",
    diagramId: "uart",
    inputs: [
      { id: "clockHz", label: "Peripheral Clock", unit: "Hz", placeholder: "16000000", required: true },
      { id: "desiredBaud", label: "Target Baud", unit: "bps", placeholder: "115200", required: true },
      { id: "oversampling", label: "Oversampling", placeholder: "16", required: true },
    ],
    compute: (values) => {
      const formula = "DIV = f_clk / (oversampling * baud)";
      const clockHz = toNumber(values.clockHz);
      const desiredBaud = toNumber(values.desiredBaud);
      const oversampling = toNumber(values.oversampling);

      if (clockHz === undefined || desiredBaud === undefined || oversampling === undefined) {
        return idle(formula, "uart", ["Enter clock, baud target, and oversampling value."]);
      }
      if (clockHz <= 0 || desiredBaud <= 0 || oversampling <= 0) {
        return error(formula, "uart", ["Clock, baud, and oversampling must be positive."]);
      }

      const divisorExact = clockHz / (oversampling * desiredBaud);
      const divisor = Math.max(1, Math.round(divisorExact));
      const actualBaud = clockHz / (oversampling * divisor);
      const errorPercent = ((actualBaud - desiredBaud) / desiredBaud) * 100;

      return ok(
        formula,
        "uart",
        { label: "Divisor Register", value: divisor },
        [
          { label: "Exact Divisor", value: round(divisorExact, 6) },
          { label: "Actual Baud", value: round(actualBaud, 3), unit: "bps" },
          { label: "Baud Error", value: round(errorPercent, 4), unit: "%" },
        ],
        [{ label: "Actual Baud", value: round(actualBaud / 1000, 4), unit: "kbps" }],
        [
          "Compute ideal divisor from clock, oversampling, and requested baud.",
          "Round divisor to nearest integer register value.",
          "Back-calculate actual baud and compute percentage error.",
        ],
        [
          "A total UART link error under 2% is typically robust for common asynchronous links.",
        ]
      );
    },
  },
  "pcb-trace-width-calculator": {
    slug: "pcb-trace-width-calculator",
    title: "PCB Trace Width Calculator",
    categoryLabel: "PCB / Practical Design",
    summary: "Estimate minimum external copper width based on current and thermal rise.",
    formulaLatex: "I = k * (deltaT^0.44) * (A^0.725)",
    diagramId: "pcb",
    inputs: [
      { id: "current", label: "Current", unit: "A", placeholder: "2.0", required: true },
      { id: "tempRise", label: "Allowed Temperature Rise", unit: "C", placeholder: "20", required: true },
      { id: "copperOz", label: "Copper Weight", unit: "oz", placeholder: "1", required: true },
    ],
    compute: (values) => {
      const formula = "I = k * (deltaT^0.44) * (A^0.725), k = 0.048";
      const current = toNumber(values.current);
      const tempRise = toNumber(values.tempRise);
      const copperOz = toNumber(values.copperOz);

      if (current === undefined || tempRise === undefined || copperOz === undefined) {
        return idle(formula, "pcb", ["Enter current, allowed temperature rise, and copper weight."]);
      }
      if (current <= 0 || tempRise <= 0 || copperOz <= 0) {
        return error(formula, "pcb", ["All values must be greater than zero."]);
      }

      const k = 0.048;
      const thicknessMil = copperOz * 1.378;
      const areaMil2 = Math.pow(current / (k * Math.pow(tempRise, 0.44)), 1 / 0.725);
      const widthMil = areaMil2 / thicknessMil;
      const widthMm = widthMil * 0.0254;

      return ok(
        formula,
        "pcb",
        { label: "Minimum Trace Width", value: round(widthMm, 4), unit: "mm" },
        [
          { label: "Trace Width", value: round(widthMil, 4), unit: "mil" },
          { label: "Required Cross-Section", value: round(areaMil2, 4), unit: "mil^2" },
          { label: "Copper Thickness", value: round(thicknessMil, 4), unit: "mil" },
        ],
        [
          { label: "Minimum Trace Width", value: round(widthMm / 25.4, 6), unit: "in" },
          { label: "Minimum Trace Width", value: round(widthMm * 1000, 2), unit: "um" },
        ],
        [
          "Apply IPC-based current density relation to compute copper area.",
          "Convert copper weight to thickness, then solve width from area.",
          "Use manufacturing constraints and safety margin before finalizing.",
        ],
        [
          "Use this result as a baseline. Validate with your fabricator's stackup and thermal environment.",
        ]
      );
    },
  },
  "battery-runtime-for-mcu-calculator": {
    slug: "battery-runtime-for-mcu-calculator",
    title: "Battery Runtime for MCU Calculator",
    categoryLabel: "Microcontroller / Processor Calculators",
    summary: "Estimate runtime from battery capacity, efficiency, and average load current.",
    formulaLatex: "Runtime_hours = Capacity_mAh * efficiency / I_mA",
    diagramId: "battery",
    inputs: [
      { id: "capacitymAh", label: "Battery Capacity", unit: "mAh", placeholder: "2000", required: true },
      { id: "loadmA", label: "Average MCU Current", unit: "mA", placeholder: "85", required: true },
      { id: "efficiency", label: "Regulator Efficiency", unit: "%", placeholder: "90", required: true },
    ],
    compute: (values) => {
      const formula = "Runtime_hours = Capacity_mAh * (efficiency / 100) / I_mA";
      const capacitymAh = toNumber(values.capacitymAh);
      const loadmA = toNumber(values.loadmA);
      const efficiency = toNumber(values.efficiency);

      if (capacitymAh === undefined || loadmA === undefined || efficiency === undefined) {
        return idle(formula, "battery", ["Enter capacity, average current draw, and efficiency."]);
      }
      if (capacitymAh <= 0 || loadmA <= 0 || efficiency <= 0 || efficiency > 100) {
        return error(formula, "battery", ["Inputs must be positive and efficiency must be between 0 and 100."]);
      }

      const usableCapacity = capacitymAh * (efficiency / 100);
      const runtimeHours = usableCapacity / loadmA;
      const runtimeDays = runtimeHours / 24;

      return ok(
        formula,
        "battery",
        { label: "Estimated Runtime", value: round(runtimeHours, 3), unit: "hours" },
        [
          { label: "Estimated Runtime", value: round(runtimeDays, 3), unit: "days" },
          { label: "Usable Capacity", value: round(usableCapacity, 2), unit: "mAh" },
          { label: "Average Current", value: round(loadmA, 2), unit: "mA" },
        ],
        [
          { label: "Estimated Runtime", value: round(runtimeHours * 60, 2), unit: "minutes" },
          { label: "Average Current", value: round(loadmA / 1000, 5), unit: "A" },
        ],
        [
          "Scale nominal battery capacity by power conversion efficiency.",
          "Divide usable capacity by average MCU current consumption.",
          "Convert output to both hours and days for planning.",
        ],
        ["Include sleep duty cycles for higher-accuracy lifetime estimation."]
      );
    },
  },
};

export const calculatorDefinitions = definitions;

export const hasDefinition = (slug: string): boolean => {
  if (definitions[slug] || generatedDefinitions[slug]) {
    return true;
  }

  const calculator = getCalculatorBySlug(slug);
  if (!calculator) {
    return false;
  }

  const generated = buildRealDefinition(calculator);
  if (!generated) {
    return false;
  }

  generatedDefinitions[slug] = generated;
  return true;
};

export const getDefinition = (slug: string): CalculatorDefinition | undefined => {
  const explicit = definitions[slug];
  if (explicit) {
    return explicit;
  }

  const cached = generatedDefinitions[slug];
  if (cached) {
    return cached;
  }

  const calculator = getCalculatorBySlug(slug);
  if (!calculator) {
    return undefined;
  }

  const generated = buildRealDefinition(calculator);
  if (!generated) {
    return undefined;
  }

  generatedDefinitions[slug] = generated;
  return generated;
};
