
import { Suspense } from "react";
import ProjectsContent from "./project-content";
import Loader from "@/src/components/ui/loader";

export const metadata = {
  title: "Projects",
};

type Props = {
  searchParams: Promise<{
    search?: string;
    status?: string;
  }>;
};

export default function ProjectsPage({searchParams}:Props) {
  return (
    <Suspense fallback={<Loader message="Loading projects..."/>}>
      <ProjectsContent searchParams={searchParams} />
    </Suspense>
  );
}
