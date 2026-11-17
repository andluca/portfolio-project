import type { QuickStat } from "@/domain/quick";

export function StatTiles({ stats, label }: { stats: QuickStat[]; label: string }) {
  return (
    <ul aria-label={label} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {stats.map((stat) => (
        <li key={`${stat.org}-${stat.value}`} className="border-2 border-ink p-4">
          <p className="font-pixel text-3xl">{stat.value}</p>
          <p className="text-sm">
            {stat.label}
            <span aria-hidden="true"> · </span>
            {stat.org}
          </p>
        </li>
      ))}
    </ul>
  );
}
