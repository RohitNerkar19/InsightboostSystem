import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

export interface HistoryPoint {
  date: string;
  overall: number;
}

export function ProgressChart({ data }: { data: HistoryPoint[] }) {
  if (data.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-sm text-ink-secondary annotation">
        No history yet — save your profile to start tracking
      </div>
    );
  }

  return (
    <div className="h-48 w-full animate-in fade-in zoom-in-95 duration-700">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorOverall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.8}/>
              <stop offset="50%" stopColor="var(--color-accent)" stopOpacity={0.4}/>
              <stop offset="95%" stopColor="var(--color-background)" stopOpacity={0}/>
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} opacity={0.5} />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 10, fill: "var(--color-ink-secondary)", fontWeight: 500 }}
            tickLine={false}
            axisLine={false}
            dy={10}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fontSize: 10, fill: "var(--color-ink-secondary)", fontWeight: 500 }}
            tickLine={false}
            axisLine={false}
            dx={-10}
          />
          <Tooltip
            contentStyle={{
              background: "var(--color-card)",
              backdropFilter: "blur(16px)",
              border: "1px solid var(--color-border)",
              borderRadius: "12px",
              boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
              color: "var(--color-foreground)",
              fontSize: 13,
              fontWeight: 600,
            }}
            itemStyle={{ color: "var(--color-primary)" }}
          />
          <Area
            type="monotone"
            dataKey="overall"
            stroke="var(--color-primary)"
            strokeWidth={3}
            fillOpacity={1}
            fill="url(#colorOverall)"
            activeDot={{ r: 6, fill: "var(--color-primary)", stroke: "var(--color-background)", strokeWidth: 3, filter: "url(#glow)" }}
            animationDuration={1500}
            animationEasing="ease-in-out"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}