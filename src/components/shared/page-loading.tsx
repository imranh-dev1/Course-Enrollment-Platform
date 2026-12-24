export function PageLoading({ message = "Loading..." }: { message?: string }) {
  return (
    <div className="flex min-h-[200px] items-center justify-center px-4 py-10">
      <div className="text-center">
        <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-teal-600" />
        <p className="text-sm text-slate-600">{message}</p>
      </div>
    </div>
  );
}
