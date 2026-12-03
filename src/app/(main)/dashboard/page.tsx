import { Suspense } from "react";
import Loader from "@/src/components/ui/loader";
import DashboardContent from "./dashboard-content";

export const metadata = {
  title: "Dashboard",
};
export default async function DashboardPage() {
  return (
   <main className="min-h-screen bg-slate-50 p-6 sm:p-10">
      <Suspense fallback={<Loader message="Loading dashboard..."/>}>
        <DashboardContent />
      </Suspense>
    </main>
  );
}
