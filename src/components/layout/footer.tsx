
export default function Footer() {
  return (
    <footer className="border-t border-slate-700 bg-slate-900">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-6 sm:flex-row">
        <p className="text-lg font-bold text-white">
          TaskFlow
        </p>

        <p className="text-sm text-slate-300">
          © 2026 TaskFlow. All rights reserved.
        </p>

        <p className="text-sm font-medium text-slate-400">
          Stay organized. Get things done.
        </p>
      </div>
    </footer>
  );
}
