import { Suspense } from "react";
import { requireUser } from "@/src/lib/auth/require-user";
import DashboardData from "./dashboard-data";

export default async function DashboardContent() {
  const user = await requireUser();

  return (
    <div className="mt-4">
      <h4 className="text-lg font-bold tracking-tight text-slate-800">
        Welcome, {user.name ?? "User"}
      </h4>

      <Suspense
        fallback={
          <p className="mt-6 text-sm text-slate-500">
            Loading dashboard statistics...
          </p>
        }
      >
        <DashboardData userId={user.id} />
      </Suspense>
    </div>
  );
}