export function Footer() {
  const year = 2026;
  return (
    <footer className="border-t bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-slate-500 sm:flex-row">
        <p>© {year} SkillUp. Learn skills that matter.</p>
        <p>Built with Next.js, Express & PostgreSQL.</p>
      </div>
    </footer>
  );
}
