import { useEffect, useState } from "react";

interface Props {
  score: number;
  label?: string;
}

export function RadialScore({ score, label = "Composite Score" }: Props) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const safeScore = Math.max(0, Math.min(100, score));
  
  useEffect(() => {
    const timeout = setTimeout(() => setAnimatedScore(safeScore), 100);
    return () => clearTimeout(timeout);
  }, [safeScore]);

  const size = 220;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedScore / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center relative">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        {/* Background track */}
        <svg width={size} height={size} className="absolute inset-0 transform -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="var(--color-white)"
            strokeOpacity={0.05}
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Animated Neon stroke */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="url(#neonGradient)"
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
            filter="drop-shadow(0 0 8px var(--color-primary))"
          />
          <defs>
            <linearGradient id="neonGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--color-primary)" />
              <stop offset="100%" stopColor="var(--color-accent)" />
            </linearGradient>
          </defs>
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center rounded-full bg-card/10 backdrop-blur-[2px] m-6 border border-white/5 shadow-[inset_0_0_20px_rgba(255,255,255,0.02)]">
          <span className="text-6xl font-heading font-semibold tabular-nums tracking-tighter bg-gradient-to-br from-white to-white/60 bg-clip-text text-transparent drop-shadow-[0_0_10px_var(--color-primary)]">
            {Math.round(animatedScore)}
          </span>
          <span className="annotation mt-2 text-primary">{label}</span>
        </div>
      </div>
    </div>
  );
}