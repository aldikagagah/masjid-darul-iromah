import { cn } from "@/lib/utils";

export function PatternOverlay({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "absolute inset-0 z-0 pointer-events-none opacity-[0.03]",
        className
      )}
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0l15 15-15 15L15 15zM15 30l15 15-15 15-15-15zM45 30l15 15-15 15-15-15z' fill='%23065f46' fill-opacity='1' fill-rule='evenodd'/%3E%3C/svg%3E")`,
        backgroundSize: "60px 60px",
      }}
    />
  );
}
