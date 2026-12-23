import type { QuickStat } from "@/domain/quick";

/** The numbers, as the highlight tiles of a building's page: the first leads on red-orange, the rest outlined in lime. */
export function StatTiles({ stats, label }: { stats: QuickStat[]; label: string }) {
  return (
    <ul aria-label={label} className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
      {stats.map((stat, index) => (
        <li
          key={`${stat.org}-${stat.value}`}
          className={`flex flex-col gap-2 border-2 p-4 ${index === 0 ? "border-red-orange bg-red-orange text-ink shadow-[4px_4px_0_var(--color-red-orange-deep)]" : "border-lime shadow-[4px_4px_0_var(--color-lime)]"}`}
        >
          <p className={`font-pixel text-3xl ${index === 0 ? "" : "text-white"}`}>{stat.value}</p>
          <p className={`text-sm ${index === 0 ? "" : "text-lime-light"}`}>
            {stat.label}
            <span aria-hidden="true"> · </span>
            {stat.org}
          </p>
        </li>
      ))}
    </ul>
  );
}
