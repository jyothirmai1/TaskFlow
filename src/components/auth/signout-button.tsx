import { signOut } from "@/src/auth";

export default function SignOutButton() {
  return (
    <form
      action={async () => {
        "use server";

        await signOut({
          redirectTo: "/login",
        });
      }}
    >
      <button
        type="submit"
        className="cursor-pointer rounded-lg bg-linear-to-r from-slate-500 to-slate-700 px-4 py-2 text-white shadow-2xl transition-colors hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
      >
        Sign Out
      </button>
    </form>
  );
}
