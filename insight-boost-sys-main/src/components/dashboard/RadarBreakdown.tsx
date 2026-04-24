import {
  ResponsiveContainer,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from "recharts";

export interface RadarRow {
  category: string;
  value: number;
}

export function RadarBreakdown({ data }: { data: RadarRow[] }) {
  return (
    <div className="h-72 w-full animate-in fade-in zoom-in-95 duration-700">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data} outerRadius="75%">
          <defs>
            <linearGradient id="colorRadar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--color-accent)" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0.4}/>
            </linearGradient>
            <filter id="radarGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <PolarGrid stroke="var(--color-border)" opacity={0.5} />
          <PolarAngleAxis
            dataKey="category"
            tick={{ fontSize: 11, fill: "var(--color-foreground)", fontWeight: 600 }}
          />
          <PolarRadiusAxis
            domain={[0, 100]}
            tick={false}
            axisLine={false}
          />
          <Radar
            dataKey="value"
            stroke="var(--color-accent)"
            strokeWidth={3}
            fill="url(#colorRadar)"
            fillOpacity={1}
            filter="url(#radarGlow)"
            animationDuration={1500}
            animationEasing="ease-out"
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}