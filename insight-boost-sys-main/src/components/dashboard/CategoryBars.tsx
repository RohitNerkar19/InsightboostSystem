import { useEffect, useState } from "react";

interface CategoryRow {
  label: string;
  value: number;
}

export function CategoryBars({ rows }: { rows: CategoryRow[] }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <div className="space-y-6">
      {rows.map((r, i) => {
        const safeValue = Math.max(0, Math.min(100, r.value));
        return (
          <div key={r.label} className="space-y-2 group">
            <div className="flex justify-between text-xs font-medium uppercase tracking-wider">
              <span className="text-foreground/90 group-hover:text-primary transition-colors">
                {r.label}
              </span>
              <span className="text-primary tabular-nums font-mono-alt drop-shadow-[0_0_5px_var(--color-primary)]">
                {r.value.toFixed(0)} <span className="opacity-50 text-[10px]">/ 100</span>
              </span>
            </div>
            <div className="h-2.5 w-full bg-white/5 rounded-full overflow-hidden relative shadow-inner border border-white/5">
              <div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_var(--color-primary)]"
                style={{ 
                  width: mounted ? `${safeValue}%` : "0%",
                  transitionDelay: `${i * 100}ms`
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}