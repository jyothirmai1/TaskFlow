import { Suspense } from "react";
import { signIn, auth } from "@/src/auth";
import LoginSubmitButton from "@/src/components/auth/login-submit-button";
import { redirect } from "next/navigation";
import { connection } from "next/server";
async function LoginContent() {
    await connection();
    const session = await auth();

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-linear-to-br from-slate-900 via-slate-800 to-slate-700 px-4 py-12">
      <div className="absolute -left-32 -top-32 h-80 w-80 rounded-full bg-slate-500/10 blur-3xl" />
      <div className="absolute -bottom-32 -right-32 h-80 w-80 rounded-full bg-slate-400/10 blur-3xl" />

      <div className="relative w-full max-w-md rounded-2xl border border-white/20 bg-white p-8 shadow-2xl sm:p-10">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-800">
            TaskFlow
          </h1>

          <p className="mt-5 text-2xl font-bold text-slate-800">
            Welcome back!
          </p>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Sign in to continue to your workspace.
          </p>
        </div>

        <form
          action={async () => {
            "use server";
            await signIn("github", {
              redirectTo: "/dashboard",
            });
          }}
        >
          <LoginSubmitButton />
        </form>
        <div className="my-7 flex items-center gap-4">
          <div className="h-px flex-1 bg-slate-200" />
          <div className="h-px flex-1 bg-slate-200" />
        </div>
        <div className="text-center">
          <p className="text-xs font-medium tracking-wide text-slate-500">
            Plan <span className="mx-2">·</span>
            Organize <span className="mx-2">·</span>
            Get Things Done
          </p>
        </div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LoginContent />
    </Suspense>
  );
}