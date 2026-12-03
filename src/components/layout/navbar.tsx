
import Link from "next/link";
import SignOutButton from "@/src/components/auth/signout-button";

export default function Navbar() {
  return (
    <nav className="flex flex-col items-center justify-between gap-4 border-b border-slate-700 bg-slate-900 px-4 py-4 shadow-sm sm:flex-row sm:px-6">
      <Link
        href="/dashboard"
    className="rounded-sm text-xl font-bold tracking-wide text-white transition-colors hover:text-slate-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
      >
        TaskFlow
      </Link>

      <div className="flex flex-wrap items-center justify-center gap-5">
        <Link
          href="/dashboard"
          className="rounded-sm text-sm font-medium text-slate-200 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          Dashboard
        </Link>

        <Link
          href="/projects"
          className="rounded-sm text-sm font-medium text-slate-200 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          Projects
        </Link>

        <SignOutButton />
      </div>
    </nav>
  );
}
