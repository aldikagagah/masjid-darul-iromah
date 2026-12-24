import { IPlannedProject } from "@/types";
import { cn } from "@/lib/utils";

interface ProjectCardProps {
  project: IPlannedProject;
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);

const statusText = {
  completed: "Selesai",
  "in-progress": "Berjalan",
  planning: "Direncanakan",
};

export function ProjectCard({ project }: ProjectCardProps) {
  const progress = project.budgetEstimated > 0
    ? Math.min(Math.round((project.budgetCollected / project.budgetEstimated) * 100), 100)
    : 0;

  return (
    <div className="py-5 first:pt-0 last:pb-0">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="font-semibold text-gray-900 dark:text-[#edf4ef]">{project.title}</h4>
            <span className={cn(
              "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
              project.status === "completed" && "bg-emerald-50 text-emerald-700",
              project.status === "in-progress" && "bg-amber-50 text-amber-700",
              project.status === "planning" && "bg-blue-50 text-blue-700"
            )}>
              {statusText[project.status]}
            </span>
          </div>
          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-gray-500 dark:text-[#b8c7bf]">{project.description}</p>
        </div>
        <p className="shrink-0 text-sm font-bold text-primary-900 dark:text-[#edf4ef] sm:text-right">{progress}%</p>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-white/10">
        <div className="h-full rounded-full bg-primary-800" style={{ width: `${progress}%` }} />
      </div>
      <div className="mt-2 flex justify-between gap-3 text-xs text-gray-500 dark:text-[#a9b8b0]">
        <span>{formatCurrency(project.budgetCollected)} terkumpul</span>
        <span className="text-right">Target {formatCurrency(project.budgetEstimated)}</span>
      </div>
    </div>
  );
}
