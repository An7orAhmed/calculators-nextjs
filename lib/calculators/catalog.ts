import type { CalculatorCategory, CatalogCalculator } from "@/lib/calculators/types";

const slugify = (value: string): string =>
  value
    .toLowerCase()
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const categorySeeds: CalculatorCategory[] = [
  {
    id: "core-basic",
    label: "Core Basic Calculators",
    shortLabel: "Basic",
    description: "Foundational math for circuits, power, and resistive networks.",
    calculators: [
      "Ohm's Law Calculator",
      "Power Calculator",
      "Series Resistor Calculator",
      "Parallel Resistor Calculator",
      "Voltage Divider Calculator",
      "Current Divider Calculator",
      "LED Resistor Calculator",
      "Wire Resistance Calculator",
    ],
  },
  {
    id: "capacitors",
    label: "Capacitor Calculators",
    shortLabel: "Capacitors",
    description: "Charging curves, reactance, and practical capacitor sizing.",
    calculators: [
      "Capacitor Charge/Discharge Calculator",
      "RC Time Constant Calculator",
      "Capacitors in Series Calculator",
      "Capacitors in Parallel Calculator",
      "Ripple Voltage Calculator",
      "Capacitive Reactance Calculator",
      "Energy Stored in Capacitor Calculator",
    ],
  },
  {
    id: "inductors",
    label: "Inductor / Coil Calculators",
    shortLabel: "Inductors",
    description: "Design and evaluate coils, inductance networks, and magnetic energy.",
    calculators: [
      "Inductors in Series Calculator",
      "Inductors in Parallel Calculator",
      "Inductive Reactance Calculator",
      "RL Time Constant Calculator",
      "Coil Turns Calculator",
      "Magnetic Energy Calculator",
    ],
  },
  {
    id: "ac-analog",
    label: "AC / Analog Electronics",
    shortLabel: "Analog",
    description: "Signal behavior, filters, amplifiers, and analog frequency responses.",
    calculators: [
      "RMS Voltage Calculator",
      "Peak to Peak Converter",
      "Frequency to Period Calculator",
      "Sine Wave Calculator",
      "Phase Shift Calculator",
      "Impedance Calculator",
      "RLC Resonance Calculator",
      "Filter Cutoff Frequency Calculator",
      "Op Amp Gain Calculator",
      "Non Inverting Amplifier Calculator",
      "Inverting Amplifier Calculator",
      "Comparator Threshold Calculator",
      "dB Gain Calculator",
      "Signal to Noise Ratio Calculator",
    ],
  },
  {
    id: "timers-oscillators",
    label: "Timer / Oscillator Calculators",
    shortLabel: "Timers",
    description: "Compute timing, duty cycles, dividers, and oscillator behavior.",
    calculators: [
      "555 Timer Astable Calculator",
      "555 Timer Monostable Calculator",
      "Crystal Frequency Divider Calculator",
      "PWM Frequency Calculator",
      "Duty Cycle Calculator",
      "Oscillator Frequency Calculator",
      "Clock Divider Calculator",
      "PLL Frequency Calculator",
    ],
  },
  {
    id: "digital-electronics",
    label: "Digital Electronics",
    shortLabel: "Digital",
    description: "Binary logic, coding systems, and digital timing analysis.",
    calculators: [
      "Binary Calculator",
      "Hex Calculator",
      "Decimal to Binary Converter",
      "Binary to Decimal Converter",
      "BCD Converter",
      "Gray Code Converter",
      "Logic Gate Truth Table Generator",
      "Karnaugh Map Solver",
      "Boolean Algebra Simplifier",
      "Flip Flop Timing Calculator",
      "Counter Frequency Calculator",
      "Shift Register Bit Calculator",
      "Propagation Delay Calculator",
    ],
  },
  {
    id: "microcontroller-processor",
    label: "Microcontroller / Processor Calculators",
    shortLabel: "MCU",
    description: "Clocking, memory, communication, and firmware-level timing tools.",
    calculators: [
      "CPU Clock Speed Calculator",
      "Instruction Cycle Calculator",
      "Timer Overflow Calculator",
      "Timer Prescaler Calculator",
      "PWM Resolution Calculator",
      "ADC Resolution Calculator",
      "DAC Output Voltage Calculator",
      "UART Baud Rate Calculator",
      "SPI Clock Calculator",
      "I2C Pullup Resistor Calculator",
      "Memory Address Calculator",
      "Interrupt Frequency Calculator",
      "Watchdog Timeout Calculator",
      "Flash Size Calculator",
      "RAM Usage Calculator",
      "Battery Runtime for MCU Calculator",
    ],
  },
  {
    id: "power-electronics",
    label: "Power Electronics",
    shortLabel: "Power",
    description: "Converters, thermal constraints, charging, and energy delivery.",
    calculators: [
      "Transformer Turns Ratio Calculator",
      "Bridge Rectifier Calculator",
      "Buck Converter Calculator",
      "Boost Converter Calculator",
      "Flyback Transformer Calculator",
      "MOSFET Power Loss Calculator",
      "Heat Sink Calculator",
      "Battery Charging Calculator",
      "UPS Runtime Calculator",
      "Solar Panel Load Calculator",
    ],
  },
  {
    id: "protection-safety",
    label: "Protection / Safety",
    shortLabel: "Protection",
    description: "Size protective devices and evaluate fault current behavior.",
    calculators: [
      "Fuse Size Calculator",
      "Breaker Size Calculator",
      "Surge Current Calculator",
      "Inrush Current Calculator",
      "TVS Diode Selection Calculator",
      "Ground Wire Size Calculator",
      "Short Circuit Current Calculator",
    ],
  },
  {
    id: "rf-communication",
    label: "RF / Communication",
    shortLabel: "RF",
    description: "Transmission, propagation, and RF link-level calculations.",
    calculators: [
      "Wavelength Calculator",
      "Antenna Length Calculator",
      "Free Space Path Loss Calculator",
      "Transmission Line Impedance Calculator",
      "VSWR Calculator",
      "Modulation Index Calculator",
    ],
  },
  {
    id: "pcb-practical-design",
    label: "PCB / Practical Design",
    shortLabel: "PCB",
    description: "Board-level current handling, copper limits, and assembly checks.",
    calculators: [
      "PCB Trace Width Calculator",
      "Copper Current Capacity Calculator",
      "Via Current Calculator",
      "Track Resistance Calculator",
      "Solder Paste Volume Calculator",
    ],
  },
  {
    id: "repair-troubleshooting",
    label: "Repair / Troubleshooting",
    shortLabel: "Repair",
    description: "Rapid diagnostics for field repairs and maintenance workflows.",
    calculators: [
      "Battery Internal Resistance Calculator",
      "Continuity Voltage Drop Calculator",
      "ESR Calculator",
      "Power Supply Ripple Calculator",
      "Load Test Calculator",
    ],
  },
];

const popularCalculatorSlugs = new Set<string>([
  "ohms-law-calculator",
  "led-resistor-calculator",
  "voltage-divider-calculator",
  "555-timer-astable-calculator",
  "pwm-frequency-calculator",
  "fuse-size-calculator",
  "adc-resolution-calculator",
  "uart-baud-rate-calculator",
  "rc-time-constant-calculator",
  "pcb-trace-width-calculator",
]);

const interactiveCalculatorSlugs = new Set<string>(
  categorySeeds.flatMap((category) => category.calculators).map((name) => slugify(name))
);

const trendingCalculatorSlugs = new Set<string>([
  "ohms-law-calculator",
  "adc-resolution-calculator",
  "uart-baud-rate-calculator",
  "fuse-size-calculator",
  "pwm-frequency-calculator",
  "pcb-trace-width-calculator",
  "battery-runtime-for-mcu-calculator",
  "power-calculator",
]);

const summaryOverrides: Record<string, string> = {
  "ohms-law-calculator": "Solve voltage, current, resistance, and power from any two known values.",
  "led-resistor-calculator": "Size a safe current-limiting resistor with dissipated power checks.",
  "voltage-divider-calculator": "Compute output voltage, divider current, and resistor loading behavior.",
  "555-timer-astable-calculator": "Tune frequency and duty cycle for oscillator and PWM timing designs.",
  "pwm-frequency-calculator": "Calculate PWM carrier frequency from clock, prescaler, and timer top value.",
  "fuse-size-calculator": "Recommend practical fuse ratings with startup and margin multipliers.",
  "adc-resolution-calculator": "Find LSB size, max code, and quantization detail from ADC bit depth.",
  "uart-baud-rate-calculator": "Estimate UART divisor, actual baud, and communication error percentage.",
  "rc-time-constant-calculator": "Analyze exponential charging and discharging with time constant landmarks.",
  "pcb-trace-width-calculator": "Estimate minimum external trace width from current and temperature rise.",
};

const defaultSummary = (name: string, categoryLabel: string): string =>
  `Professional ${name.toLowerCase()} workflows for ${categoryLabel.toLowerCase()} design tasks.`;

export const calculatorCategories = categorySeeds;

export const calculatorCatalog: CatalogCalculator[] = categorySeeds.flatMap((category) =>
  category.calculators.map((name, itemIndex) => {
    const slug = slugify(name);
    return {
      id: Number(`${categorySeeds.indexOf(category) + 1}${String(itemIndex + 1).padStart(2, "0")}`),
      slug,
      name,
      categoryId: category.id,
      categoryLabel: category.label,
      summary: summaryOverrides[slug] ?? defaultSummary(name, category.label),
      isInteractive: interactiveCalculatorSlugs.has(slug),
      isTrending: trendingCalculatorSlugs.has(slug),
      isPopular: popularCalculatorSlugs.has(slug),
    };
  })
);

export const calculatorCount = calculatorCatalog.length;
export const interactiveCalculatorCount = calculatorCatalog.filter(
  (calculator) => calculator.isInteractive
).length;

export const categoryCount = calculatorCategories.length;

export const categoryMap = Object.fromEntries(
  calculatorCategories.map((category) => [category.id, category])
) as Record<string, CalculatorCategory>;

export const calculatorMap = Object.fromEntries(
  calculatorCatalog.map((calculator) => [calculator.slug, calculator])
) as Record<string, CatalogCalculator>;

export const featuredCalculatorSlugs = [
  "ohms-law-calculator",
  "led-resistor-calculator",
  "voltage-divider-calculator",
  "555-timer-astable-calculator",
  "pwm-frequency-calculator",
  "fuse-size-calculator",
  "adc-resolution-calculator",
  "uart-baud-rate-calculator",
  "rc-time-constant-calculator",
  "pcb-trace-width-calculator",
];

export const featuredCalculators = featuredCalculatorSlugs
  .map((slug) => calculatorMap[slug])
  .filter(Boolean);

export const trendingCalculators = calculatorCatalog.filter((calculator) => calculator.isTrending);

export const allCategoryOptions = [
  { id: "all", label: "All Categories" },
  ...calculatorCategories.map((category) => ({ id: category.id, label: category.label })),
];

export const platformHighlights = [
  {
    title: "500+ Electronics Calculators",
    description: "Expanding continuously across analog, digital, RF, PCB, and embedded design.",
  },
  {
    title: "Formula-First Explanations",
    description: "Every result is tied to visible formulas, assumptions, and practical guidance.",
  },
  {
    title: "Interactive Diagrams",
    description: "Visual blocks and signal flow cards make each calculator easier to understand.",
  },
  {
    title: "Dark and Light Themes",
    description: "Switch instantly between polished themes with saved preferences.",
  },
  {
    title: "Mobile Ready Workflow",
    description: "Built for engineers moving between desktop workbenches and field diagnostics.",
  },
  {
    title: "Request New Calculator",
    description: "Submit tool requests and attach your design context for future releases.",
  },
];

export const homepageStats = [
  { label: "Calculators", value: 500, suffix: "+" },
  { label: "Users", value: 100000, suffix: "+" },
  { label: "Categories", value: 50, suffix: "+" },
  { label: "Average Response", value: 40, suffix: "ms" },
];

export const getCalculatorBySlug = (slug: string): CatalogCalculator | undefined => calculatorMap[slug];

export const isInteractiveSlug = (slug: string): boolean => interactiveCalculatorSlugs.has(slug);

export const getCategoryById = (id: string): CalculatorCategory | undefined => categoryMap[id];

export const searchCatalog = (query: string): CatalogCalculator[] => {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) {
    return calculatorCatalog;
  }

  return calculatorCatalog.filter((calculator) => {
    const haystack = `${calculator.name} ${calculator.categoryLabel} ${calculator.summary}`.toLowerCase();
    return haystack.includes(normalizedQuery);
  });
};
