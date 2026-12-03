"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function ProjectFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const searchParam = searchParams.get("search") ?? "";
  const [search, setSearch] = useState(searchParam);
  const status = searchParams.get("status") ?? "ALL";
  const sort = searchParams.get("sort") ?? "newest";

  function updateFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());

    if (value && value !== "ALL") {
      params.set(key, value);
    } else {
      params.delete(key);
    }

    router.push(`/projects?${params.toString()}`);
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      updateFilter("search", search);
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setSearch(searchParam);
  }, [searchParam]);

  return (
    <div className="mb-6 flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-end">
      <div className="flex-4">
        <label
          htmlFor="project-search"
          className="mb-1 block text-sm font-medium text-slate-700"
        >
          Search projects
        </label>
        <input
          id="project-search"
          type="search"
          placeholder="Search projects..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search projects"
          className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm outline-none transition-all placeholder:text-slate-400 focus:border-slate-400 focus:ring-2 focus:ring-slate-100 sm:flex-1
        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
        />
      </div>
      <div className="flex-1">
        <label
          htmlFor="fliter-status"
          className="mb-1 block text-sm font-medium text-slate-700"
        >
          Filter projects
        </label>
        <select
          id="fliter-status"
          value={status}
          onChange={(e) => updateFilter("status", e.target.value)}
          aria-label="Filter projects by status"
          className="w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none transition-all focus:border-slate-400 focus:ring-2 focus:ring-slate-100 sm:w-44 lg:w-full
        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
        >
          <option value="ALL">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="COMPLETED">Completed</option>
          <option value="ARCHIVED">Archived</option>
        </select>
      </div>
      <div className="flex-1">
        <label
          htmlFor="sort-project"
          className="mb-1 block text-sm font-medium text-slate-700"
        >
          Sort projects
        </label>

        <select
          id="sort-project"
          value={sort}
          onChange={(e) => updateFilter("sort", e.target.value)}
          aria-label="Sort projects"
          className="w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none transition-all focus:border-slate-400 focus:ring-2 focus:ring-slate-100 sm:w-44 lg:w-full
        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="name-asc">Name A-Z</option>
          <option value="name-desc">Name Z-A</option>
        </select>
      </div>
    </div>
  );
}
