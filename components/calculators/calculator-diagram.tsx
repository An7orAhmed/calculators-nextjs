"use client";

interface CalculatorDiagramProps {
  diagramId: string;
}

export function CalculatorDiagram({ diagramId }: CalculatorDiagramProps) {
  if (diagramId === "ohm") {
    return (
      <svg viewBox="0 0 360 180" className="h-44 w-full text-(--accent-ink)" role="img" aria-label="Ohm law diagram">
        <rect x="20" y="35" width="320" height="110" rx="22" fill="currentColor" opacity="0.08" />
        <circle cx="90" cy="90" r="26" fill="currentColor" opacity="0.18" className="diagram-pulse" />
        <circle cx="180" cy="90" r="26" fill="currentColor" opacity="0.18" className="diagram-pulse" />
        <circle cx="270" cy="90" r="26" fill="currentColor" opacity="0.18" className="diagram-pulse" />
        <text x="83" y="96" fill="currentColor" fontWeight="700" fontSize="16">
          V
        </text>
        <text x="173" y="96" fill="currentColor" fontWeight="700" fontSize="16">
          I
        </text>
        <text x="264" y="96" fill="currentColor" fontWeight="700" fontSize="16">
          R
        </text>
        <line x1="116" y1="90" x2="154" y2="90" stroke="currentColor" strokeWidth="2" />
        <line x1="206" y1="90" x2="244" y2="90" stroke="currentColor" strokeWidth="2" />
      </svg>
    );
  }

  if (diagramId === "divider") {
    return (
      <svg viewBox="0 0 360 180" className="h-44 w-full text-(--accent-ink)" role="img" aria-label="Voltage divider diagram">
        <line x1="80" y1="20" x2="80" y2="160" stroke="currentColor" strokeWidth="3" />
        <line x1="280" y1="20" x2="280" y2="160" stroke="currentColor" strokeWidth="3" />
        <rect x="145" y="40" width="70" height="36" rx="8" fill="currentColor" opacity="0.2" />
        <rect x="145" y="102" width="70" height="36" rx="8" fill="currentColor" opacity="0.2" />
        <line x1="80" y1="58" x2="145" y2="58" stroke="currentColor" strokeWidth="2" />
        <line x1="215" y1="58" x2="280" y2="58" stroke="currentColor" strokeWidth="2" />
        <line x1="80" y1="120" x2="145" y2="120" stroke="currentColor" strokeWidth="2" />
        <line x1="215" y1="120" x2="280" y2="120" stroke="currentColor" strokeWidth="2" />
        <text x="166" y="62" fill="currentColor" fontWeight="700" fontSize="14">
          R1
        </text>
        <text x="166" y="124" fill="currentColor" fontWeight="700" fontSize="14">
          R2
        </text>
        <text x="16" y="62" fill="currentColor" fontWeight="700" fontSize="13">
          Vin
        </text>
        <text x="292" y="94" fill="currentColor" fontWeight="700" fontSize="13">
          Vout
        </text>
      </svg>
    );
  }

  if (diagramId === "timer555") {
    return (
      <svg viewBox="0 0 360 180" className="h-44 w-full text-(--accent-ink)" role="img" aria-label="555 timer block diagram">
        <rect x="95" y="26" width="170" height="128" rx="16" fill="currentColor" opacity="0.14" />
        <text x="168" y="86" fill="currentColor" fontWeight="800" fontSize="20">
          555
        </text>
        <line x1="60" y1="50" x2="95" y2="50" stroke="currentColor" strokeWidth="2" />
        <line x1="60" y1="90" x2="95" y2="90" stroke="currentColor" strokeWidth="2" />
        <line x1="60" y1="130" x2="95" y2="130" stroke="currentColor" strokeWidth="2" />
        <line x1="265" y1="90" x2="302" y2="90" stroke="currentColor" strokeWidth="2" className="diagram-pulse" />
        <text x="28" y="54" fill="currentColor" fontWeight="700" fontSize="12">
          R1
        </text>
        <text x="28" y="94" fill="currentColor" fontWeight="700" fontSize="12">
          R2
        </text>
        <text x="30" y="134" fill="currentColor" fontWeight="700" fontSize="12">
          C
        </text>
        <text x="304" y="94" fill="currentColor" fontWeight="700" fontSize="12">
          OUT
        </text>
      </svg>
    );
  }

  if (diagramId === "pwm") {
    return (
      <svg viewBox="0 0 360 180" className="h-44 w-full text-(--accent-ink)" role="img" aria-label="PWM waveform">
        <rect x="12" y="20" width="336" height="136" rx="16" fill="currentColor" opacity="0.08" />
        <polyline
          points="30,120 30,60 80,60 80,120 130,120 130,60 180,60 180,120 230,120 230,60 280,60 280,120 330,120"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          className="diagram-pulse"
        />
        <text x="28" y="42" fill="currentColor" fontWeight="700" fontSize="12">
          Duty + Frequency
        </text>
      </svg>
    );
  }

  if (diagramId === "adc") {
    return (
      <svg viewBox="0 0 360 180" className="h-44 w-full text-(--accent-ink)" role="img" aria-label="ADC quantization diagram">
        <rect x="36" y="34" width="288" height="112" rx="14" fill="currentColor" opacity="0.08" />
        {[0, 1, 2, 3, 4, 5].map((index) => (
          <line
            key={index}
            x1={66 + index * 42}
            y1={44}
            x2={66 + index * 42}
            y2={136}
            stroke="currentColor"
            strokeWidth="2"
            opacity="0.45"
          />
        ))}
        <polyline
          points="46,124 96,112 136,104 176,90 216,78 256,58 300,48"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          className="diagram-pulse"
        />
        <text x="44" y="56" fill="currentColor" fontWeight="700" fontSize="12">
          LSB
        </text>
      </svg>
    );
  }

  if (diagramId === "uart") {
    return (
      <svg viewBox="0 0 360 180" className="h-44 w-full text-(--accent-ink)" role="img" aria-label="UART frame diagram">
        <rect x="20" y="38" width="320" height="104" rx="16" fill="currentColor" opacity="0.08" />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((bit) => (
          <line
            key={bit}
            x1={38 + bit * 30}
            y1={42}
            x2={38 + bit * 30}
            y2={138}
            stroke="currentColor"
            strokeWidth="1.8"
            opacity="0.55"
          />
        ))}
        <text x="30" y="62" fill="currentColor" fontWeight="700" fontSize="12">
          Start
        </text>
        <text x="176" y="62" fill="currentColor" fontWeight="700" fontSize="12">
          Data Bits
        </text>
        <text x="302" y="62" fill="currentColor" fontWeight="700" fontSize="12">
          Stop
        </text>
        <line x1="35" y1="114" x2="323" y2="114" stroke="currentColor" strokeWidth="3" className="diagram-pulse" />
      </svg>
    );
  }

  if (diagramId === "pcb") {
    return (
      <svg viewBox="0 0 360 180" className="h-44 w-full text-(--accent-ink)" role="img" aria-label="PCB trace width diagram">
        <rect x="24" y="24" width="312" height="132" rx="18" fill="currentColor" opacity="0.08" />
        <rect x="50" y="76" width="260" height="24" rx="12" fill="currentColor" opacity="0.25" className="diagram-pulse" />
        <line x1="50" y1="116" x2="310" y2="116" stroke="currentColor" strokeWidth="2" strokeDasharray="5 4" />
        <text x="122" y="71" fill="currentColor" fontWeight="700" fontSize="12">
          Current Path
        </text>
        <text x="128" y="133" fill="currentColor" fontWeight="700" fontSize="12">
          Width Constraint
        </text>
      </svg>
    );
  }

  if (diagramId === "resistor-series") {
    return (
      <svg viewBox="0 0 360 180" className="h-44 w-full text-(--accent-ink)" role="img" aria-label="Series resistor chain diagram">
        <rect x="20" y="30" width="320" height="120" rx="18" fill="currentColor" opacity="0.08" />
        <line x1="40" y1="90" x2="72" y2="90" stroke="currentColor" strokeWidth="3" />
        <rect x="72" y="72" width="48" height="36" rx="6" fill="currentColor" opacity="0.22" />
        <line x1="120" y1="90" x2="152" y2="90" stroke="currentColor" strokeWidth="3" />
        <rect x="152" y="72" width="48" height="36" rx="6" fill="currentColor" opacity="0.22" className="diagram-pulse" />
        <line x1="200" y1="90" x2="232" y2="90" stroke="currentColor" strokeWidth="3" />
        <rect x="232" y="72" width="48" height="36" rx="6" fill="currentColor" opacity="0.22" />
        <line x1="280" y1="90" x2="320" y2="90" stroke="currentColor" strokeWidth="3" />
        <text x="92" y="95" fill="currentColor" fontWeight="700" fontSize="11">R1</text>
        <text x="172" y="95" fill="currentColor" fontWeight="700" fontSize="11">R2</text>
        <text x="252" y="95" fill="currentColor" fontWeight="700" fontSize="11">R3</text>
      </svg>
    );
  }

  if (diagramId === "resistor-parallel") {
    return (
      <svg viewBox="0 0 360 180" className="h-44 w-full text-(--accent-ink)" role="img" aria-label="Parallel resistor branches diagram">
        <rect x="20" y="30" width="320" height="120" rx="18" fill="currentColor" opacity="0.08" />
        <line x1="70" y1="50" x2="70" y2="130" stroke="currentColor" strokeWidth="3" />
        <line x1="290" y1="50" x2="290" y2="130" stroke="currentColor" strokeWidth="3" />
        {[66, 90, 114].map((y, index) => (
          <g key={y}>
            <line x1="70" y1={y} x2="140" y2={y} stroke="currentColor" strokeWidth="2.5" />
            <rect
              x="140"
              y={y - 12}
              width="80"
              height="24"
              rx="5"
              fill="currentColor"
              opacity={index === 1 ? 0.28 : 0.2}
              className={index === 1 ? "diagram-pulse" : undefined}
            />
            <line x1="220" y1={y} x2="290" y2={y} stroke="currentColor" strokeWidth="2.5" />
          </g>
        ))}
        <text x="170" y="71" fill="currentColor" fontWeight="700" fontSize="10">R1</text>
        <text x="170" y="95" fill="currentColor" fontWeight="700" fontSize="10">R2</text>
        <text x="170" y="119" fill="currentColor" fontWeight="700" fontSize="10">R3</text>
      </svg>
    );
  }

  if (diagramId === "rc") {
    return (
      <svg viewBox="0 0 360 180" className="h-44 w-full text-(--accent-ink)" role="img" aria-label="RC charging curve diagram">
        <rect x="20" y="24" width="320" height="132" rx="18" fill="currentColor" opacity="0.08" />
        <line x1="44" y1="130" x2="320" y2="130" stroke="currentColor" strokeWidth="2" opacity="0.65" />
        <line x1="44" y1="42" x2="44" y2="130" stroke="currentColor" strokeWidth="2" opacity="0.65" />
        <path
          d="M 44 130 C 88 70, 132 52, 176 48 C 218 44, 260 42, 320 42"
          stroke="currentColor"
          strokeWidth="3"
          fill="none"
          className="diagram-pulse"
        />
        <line x1="120" y1="130" x2="120" y2="74" stroke="currentColor" strokeDasharray="4 4" strokeWidth="2" />
        <text x="110" y="68" fill="currentColor" fontWeight="700" fontSize="11">tau</text>
        <text x="54" y="54" fill="currentColor" fontWeight="700" fontSize="11">Vc</text>
      </svg>
    );
  }

  if (diagramId === "led") {
    return (
      <svg viewBox="0 0 360 180" className="h-44 w-full text-(--accent-ink)" role="img" aria-label="LED resistor limiter diagram">
        <rect x="20" y="26" width="320" height="128" rx="18" fill="currentColor" opacity="0.08" />
        <line x1="42" y1="90" x2="96" y2="90" stroke="currentColor" strokeWidth="3" />
        <rect x="96" y="72" width="64" height="36" rx="7" fill="currentColor" opacity="0.22" />
        <line x1="160" y1="90" x2="212" y2="90" stroke="currentColor" strokeWidth="3" />
        <polygon points="212,72 244,90 212,108" fill="currentColor" opacity="0.24" className="diagram-pulse" />
        <line x1="244" y1="72" x2="244" y2="108" stroke="currentColor" strokeWidth="3" />
        <line x1="244" y1="90" x2="318" y2="90" stroke="currentColor" strokeWidth="3" />
        <line x1="252" y1="66" x2="270" y2="50" stroke="currentColor" strokeWidth="2" />
        <line x1="266" y1="74" x2="284" y2="58" stroke="currentColor" strokeWidth="2" />
        <text x="120" y="95" fill="currentColor" fontWeight="700" fontSize="11">R</text>
        <text x="259" y="48" fill="currentColor" fontWeight="700" fontSize="10">Light</text>
      </svg>
    );
  }

  if (diagramId === "fuse") {
    return (
      <svg viewBox="0 0 360 180" className="h-44 w-full text-(--accent-ink)" role="img" aria-label="Fuse protection diagram">
        <rect x="20" y="26" width="320" height="128" rx="18" fill="currentColor" opacity="0.08" />
        <line x1="40" y1="90" x2="130" y2="90" stroke="currentColor" strokeWidth="3" />
        <rect x="130" y="72" width="100" height="36" rx="8" fill="currentColor" opacity="0.22" className="diagram-pulse" />
        <line x1="230" y1="90" x2="320" y2="90" stroke="currentColor" strokeWidth="3" />
        <path d="M 148 98 L 212 82" stroke="currentColor" strokeWidth="2.5" />
        <text x="163" y="69" fill="currentColor" fontWeight="700" fontSize="11">Fuse</text>
        <text x="48" y="76" fill="currentColor" fontWeight="700" fontSize="10">Source</text>
        <text x="274" y="76" fill="currentColor" fontWeight="700" fontSize="10">Load</text>
      </svg>
    );
  }

  if (diagramId === "battery") {
    return (
      <svg viewBox="0 0 360 180" className="h-44 w-full text-(--accent-ink)" role="img" aria-label="Battery runtime diagram">
        <rect x="20" y="26" width="320" height="128" rx="18" fill="currentColor" opacity="0.08" />
        <rect x="70" y="58" width="86" height="64" rx="10" fill="currentColor" opacity="0.2" />
        <rect x="156" y="74" width="10" height="32" rx="2" fill="currentColor" opacity="0.22" />
        <text x="98" y="96" fill="currentColor" fontWeight="700" fontSize="12">Batt</text>
        <line x1="166" y1="90" x2="232" y2="90" stroke="currentColor" strokeWidth="3" className="diagram-pulse" />
        <rect x="232" y="68" width="56" height="44" rx="8" fill="currentColor" opacity="0.2" />
        <text x="246" y="94" fill="currentColor" fontWeight="700" fontSize="11">MCU</text>
        <text x="94" y="128" fill="currentColor" fontWeight="700" fontSize="10">mAh</text>
        <text x="246" y="124" fill="currentColor" fontWeight="700" fontSize="10">mA</text>
      </svg>
    );
  }

  if (diagramId === "capacitor") {
    return (
      <svg viewBox="0 0 360 180" className="h-44 w-full text-(--accent-ink)" role="img" aria-label="Capacitor equation diagram">
        <rect x="20" y="28" width="320" height="124" rx="18" fill="currentColor" opacity="0.08" />
        <line x1="70" y1="90" x2="140" y2="90" stroke="currentColor" strokeWidth="3" />
        <line x1="140" y1="58" x2="140" y2="122" stroke="currentColor" strokeWidth="4" className="diagram-pulse" />
        <line x1="170" y1="58" x2="170" y2="122" stroke="currentColor" strokeWidth="4" className="diagram-pulse" />
        <line x1="170" y1="90" x2="290" y2="90" stroke="currentColor" strokeWidth="3" />
        <text x="118" y="50" fill="currentColor" fontWeight="700" fontSize="13">
          C
        </text>
        <text x="226" y="70" fill="currentColor" fontWeight="700" fontSize="12">
          Charge / Ripple
        </text>
        <polyline points="220,114 236,102 252,112 268,100 284,110" fill="none" stroke="currentColor" strokeWidth="2.5" />
      </svg>
    );
  }

  if (diagramId === "inductor") {
    return (
      <svg viewBox="0 0 360 180" className="h-44 w-full text-(--accent-ink)" role="img" aria-label="Inductor equation diagram">
        <rect x="20" y="28" width="320" height="124" rx="18" fill="currentColor" opacity="0.08" />
        <line x1="60" y1="90" x2="110" y2="90" stroke="currentColor" strokeWidth="3" />
        {[0, 1, 2, 3].map((index) => (
          <path
            key={index}
            d={`M ${110 + index * 30} 90 q 15 -24 30 0`}
            stroke="currentColor"
            strokeWidth="3"
            fill="none"
            className="diagram-pulse"
          />
        ))}
        <line x1="230" y1="90" x2="300" y2="90" stroke="currentColor" strokeWidth="3" />
        <text x="150" y="56" fill="currentColor" fontWeight="700" fontSize="13">
          L
        </text>
        <text x="232" y="116" fill="currentColor" fontWeight="700" fontSize="12">
          XL, tau, E
        </text>
      </svg>
    );
  }

  if (diagramId === "ac") {
    return (
      <svg viewBox="0 0 360 180" className="h-44 w-full text-(--accent-ink)" role="img" aria-label="AC waveform diagram">
        <rect x="20" y="26" width="320" height="128" rx="18" fill="currentColor" opacity="0.08" />
        <line x1="34" y1="90" x2="326" y2="90" stroke="currentColor" strokeWidth="2" opacity="0.6" />
        <line x1="44" y1="40" x2="44" y2="140" stroke="currentColor" strokeWidth="2" opacity="0.6" />
        <path
          d="M 44 90 C 64 40, 84 40, 104 90 S 144 140, 164 90 S 204 40, 224 90 S 264 140, 284 90 S 304 40, 324 90"
          stroke="currentColor"
          strokeWidth="3"
          fill="none"
          className="diagram-pulse"
        />
        <text x="52" y="48" fill="currentColor" fontWeight="700" fontSize="12">
          AC / Gain / Phase
        </text>
      </svg>
    );
  }

  if (diagramId === "digital") {
    return (
      <svg viewBox="0 0 360 180" className="h-44 w-full text-(--accent-ink)" role="img" aria-label="Digital logic diagram">
        <rect x="20" y="26" width="320" height="128" rx="18" fill="currentColor" opacity="0.08" />
        <rect x="70" y="64" width="80" height="52" rx="10" fill="currentColor" opacity="0.2" />
        <rect x="210" y="64" width="80" height="52" rx="10" fill="currentColor" opacity="0.2" />
        <line x1="150" y1="90" x2="210" y2="90" stroke="currentColor" strokeWidth="3" className="diagram-pulse" />
        <text x="84" y="96" fill="currentColor" fontWeight="700" fontSize="13">
          Logic
        </text>
        <text x="228" y="96" fill="currentColor" fontWeight="700" fontSize="13">
          Result
        </text>
        <text x="92" y="126" fill="currentColor" fontWeight="700" fontSize="11">
          Bits / K-Map
        </text>
      </svg>
    );
  }

  if (diagramId === "mcu") {
    return (
      <svg viewBox="0 0 360 180" className="h-44 w-full text-(--accent-ink)" role="img" aria-label="Microcontroller timing diagram">
        <rect x="20" y="26" width="320" height="128" rx="18" fill="currentColor" opacity="0.08" />
        <rect x="122" y="48" width="116" height="84" rx="12" fill="currentColor" opacity="0.2" />
        <text x="156" y="92" fill="currentColor" fontWeight="700" fontSize="18">
          MCU
        </text>
        <line x1="54" y1="70" x2="122" y2="70" stroke="currentColor" strokeWidth="2.5" className="diagram-pulse" />
        <line x1="54" y1="110" x2="122" y2="110" stroke="currentColor" strokeWidth="2.5" className="diagram-pulse" />
        <line x1="238" y1="90" x2="306" y2="90" stroke="currentColor" strokeWidth="2.5" className="diagram-pulse" />
        <text x="40" y="64" fill="currentColor" fontWeight="700" fontSize="11">
          CLK
        </text>
        <text x="40" y="114" fill="currentColor" fontWeight="700" fontSize="11">
          IO
        </text>
      </svg>
    );
  }

  if (diagramId === "power") {
    return (
      <svg viewBox="0 0 360 180" className="h-44 w-full text-(--accent-ink)" role="img" aria-label="Power conversion block diagram">
        <rect x="20" y="26" width="320" height="128" rx="18" fill="currentColor" opacity="0.08" />
        <rect x="48" y="62" width="88" height="56" rx="10" fill="currentColor" opacity="0.2" />
        <rect x="136" y="62" width="88" height="56" rx="10" fill="currentColor" opacity="0.2" />
        <rect x="224" y="62" width="88" height="56" rx="10" fill="currentColor" opacity="0.2" />
        <text x="76" y="95" fill="currentColor" fontWeight="700" fontSize="12">
          Source
        </text>
        <text x="160" y="95" fill="currentColor" fontWeight="700" fontSize="12">
          Switch
        </text>
        <text x="252" y="95" fill="currentColor" fontWeight="700" fontSize="12">
          Load
        </text>
        <line x1="136" y1="90" x2="224" y2="90" stroke="currentColor" strokeWidth="3" className="diagram-pulse" />
      </svg>
    );
  }

  if (diagramId === "protection") {
    return (
      <svg viewBox="0 0 360 180" className="h-44 w-full text-(--accent-ink)" role="img" aria-label="Protection diagram">
        <rect x="20" y="26" width="320" height="128" rx="18" fill="currentColor" opacity="0.08" />
        <line x1="46" y1="90" x2="314" y2="90" stroke="currentColor" strokeWidth="3" />
        <rect x="120" y="70" width="44" height="40" rx="7" fill="currentColor" opacity="0.25" />
        <text x="130" y="95" fill="currentColor" fontWeight="700" fontSize="11">
          Fuse
        </text>
        <path d="M 214 112 L 214 68 L 246 90 Z" fill="currentColor" opacity="0.24" className="diagram-pulse" />
        <text x="206" y="126" fill="currentColor" fontWeight="700" fontSize="11">
          TVS
        </text>
      </svg>
    );
  }

  if (diagramId === "rf") {
    return (
      <svg viewBox="0 0 360 180" className="h-44 w-full text-(--accent-ink)" role="img" aria-label="RF link diagram">
        <rect x="20" y="26" width="320" height="128" rx="18" fill="currentColor" opacity="0.08" />
        <rect x="56" y="66" width="70" height="48" rx="10" fill="currentColor" opacity="0.2" />
        <rect x="234" y="66" width="70" height="48" rx="10" fill="currentColor" opacity="0.2" />
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            d={`M ${144 + i * 14} 90 q 18 -${20 + i * 6} 36 0`}
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
            className="diagram-pulse"
          />
        ))}
        <text x="76" y="95" fill="currentColor" fontWeight="700" fontSize="12">
          TX
        </text>
        <text x="252" y="95" fill="currentColor" fontWeight="700" fontSize="12">
          RX
        </text>
      </svg>
    );
  }

  if (diagramId === "repair") {
    return (
      <svg viewBox="0 0 360 180" className="h-44 w-full text-(--accent-ink)" role="img" aria-label="Repair measurement diagram">
        <rect x="20" y="26" width="320" height="128" rx="18" fill="currentColor" opacity="0.08" />
        <rect x="56" y="58" width="92" height="64" rx="10" fill="currentColor" opacity="0.2" />
        <text x="80" y="94" fill="currentColor" fontWeight="700" fontSize="13">
          DUT
        </text>
        <circle cx="238" cy="90" r="34" fill="currentColor" opacity="0.18" />
        <text x="220" y="95" fill="currentColor" fontWeight="700" fontSize="12">
          DMM
        </text>
        <line x1="148" y1="90" x2="204" y2="90" stroke="currentColor" strokeWidth="3" className="diagram-pulse" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 360 180" className="h-44 w-full text-(--accent-ink)" role="img" aria-label="Generic flow diagram">
      <rect x="24" y="24" width="312" height="132" rx="16" fill="currentColor" opacity="0.08" />
      <circle cx="90" cy="90" r="22" fill="currentColor" opacity="0.2" className="diagram-pulse" />
      <circle cx="180" cy="90" r="22" fill="currentColor" opacity="0.2" className="diagram-pulse" />
      <circle cx="270" cy="90" r="22" fill="currentColor" opacity="0.2" className="diagram-pulse" />
      <line x1="112" y1="90" x2="158" y2="90" stroke="currentColor" strokeWidth="2" />
      <line x1="202" y1="90" x2="248" y2="90" stroke="currentColor" strokeWidth="2" />
      <text x="68" y="95" fill="currentColor" fontWeight="700" fontSize="12">
        Input
      </text>
      <text x="161" y="95" fill="currentColor" fontWeight="700" fontSize="12">
        Math
      </text>
      <text x="248" y="95" fill="currentColor" fontWeight="700" fontSize="12">
        Output
      </text>
    </svg>
  );
}
