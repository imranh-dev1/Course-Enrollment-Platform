import { StatsSkeleton, TableSkeleton } from "./skeleton";

export function PageLoading({
  message = "Loading...",
  variant = "default",
}: {
  message?: string;
  variant?: "default" | "dashboard" | "table";
}) {
  return (
    <output aria-label={message} className="block space-y-6">
      <span className="sr-only">{message}</span>
      {variant === "dashboard" ? <StatsSkeleton /> : null}
      <TableSkeleton rows={variant === "table" ? 6 : 3} />
    </output>
  );
}
