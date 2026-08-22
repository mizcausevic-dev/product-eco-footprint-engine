"use client";

interface ImpactGaugeProps {
  co2Kg: number;
}

export function ImpactGauge({ co2Kg }: ImpactGaugeProps) {
  const score = Math.min(96, Math.max(8, 18 + Math.log10(co2Kg + 1) * 35));
  const angle = -90 + score * 1.8;
  const radians = (angle * Math.PI) / 180;
  const needleX = 100 + Math.cos(radians) * 61;
  const needleY = 94 + Math.sin(radians) * 61;

  return (
    <div className="relative mx-auto w-full max-w-[360px]" aria-label={`Impact gauge at ${Math.round(score)} out of 100`} role="img">
      <svg viewBox="0 0 200 112" className="w-full overflow-visible" aria-hidden="true">
        <path d="M 22 94 A 78 78 0 0 1 178 94" fill="none" stroke="#e4e8e1" strokeWidth="12" strokeLinecap="round" />
        <path
          d="M 22 94 A 78 78 0 0 1 178 94"
          fill="none"
          stroke="#2f6b40"
          strokeWidth="12"
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray={`${score} 100`}
          className="transition-all duration-700"
        />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((tick) => {
          const tickAngle = Math.PI + (Math.PI * tick) / 8;
          const x1 = 100 + Math.cos(tickAngle) * 62;
          const y1 = 94 + Math.sin(tickAngle) * 62;
          const x2 = 100 + Math.cos(tickAngle) * 69;
          const y2 = 94 + Math.sin(tickAngle) * 69;
          return <line key={tick} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#a8b1a7" strokeWidth="1" />;
        })}
        <line
          x1="100"
          y1="94"
          x2={needleX}
          y2={needleY}
          stroke="#10231b"
          strokeWidth="4"
          strokeLinecap="round"
          className="transition-all duration-700"
        />
        <circle cx="100" cy="94" r="7" fill="#fcfdf9" stroke="#10231b" strokeWidth="3" />
      </svg>
      <div className="flex justify-between px-4 text-xs font-medium text-ink/55">
        <span>Lower impact</span>
        <span>Higher impact</span>
      </div>
    </div>
  );
}
