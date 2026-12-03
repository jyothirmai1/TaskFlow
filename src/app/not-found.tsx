
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[80vh] items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12">
        <p className="text-sm font-bold uppercase tracking-[0.3em] text-slate-500">
          TaskFlow
        </p>

        <h1 className="mt-6 text-8xl font-extrabold tracking-tight text-slate-700 sm:text-9xl">
          404
        </h1>

        <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-800">
          Page Not Found
        </h2>

        <p className="mt-3 text-sm leading-6 text-slate-500">
          Oops! The page you're looking for doesn't exist or may have been
          moved.
        </p>

        <Link
          href="/dashboard"
          className="mt-8 inline-flex items-center justify-center rounded-lg bg-linear-to-r from-slate-500 to-slate-800 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:from-slate-600 hover:to-slate-900 hover:shadow-md"
        >
          Back to Dashboard
        </Link>
      </div>
    </main>
  );
}
