export function ErrorState({
  title = "Something went wrong",
  message,
}: {
  title?: string;
  message?: string;
}) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 px-6 py-5 text-red-800">
      <h3 className="font-semibold">{title}</h3>
      {message ? <p className="mt-1 text-sm">{message}</p> : null}
    </div>
  );
}
