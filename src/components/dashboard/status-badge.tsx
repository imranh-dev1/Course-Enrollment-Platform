const styles: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-700 ring-amber-200/80",
  PAID: "bg-sky-50 text-sky-700 ring-sky-200/80",
  APPROVED: "bg-teal-50 text-teal-700 ring-teal-200/80",
  COMPLETED: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
  CANCELLED: "bg-red-50 text-red-700 ring-red-200/80",
  SUCCESS: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
  FAILED: "bg-red-50 text-red-700 ring-red-200/80",
  REFUNDED: "bg-violet-50 text-violet-700 ring-violet-200/80",
  DRAFT: "bg-slate-100 text-slate-700 ring-slate-200",
  PUBLISHED: "bg-teal-50 text-teal-700 ring-teal-200/80",
  ARCHIVED: "bg-amber-50 text-amber-700 ring-amber-200/80",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
        styles[status] ?? "bg-slate-100 text-slate-700 ring-slate-200"
      }`}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {status}
    </span>
  );
}
