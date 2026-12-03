
import { auth } from "@/src/auth";
import { redirect } from "next/navigation";
import { connection } from "next/server";

export default async function HomePage() {
  await connection();
  const session = await auth();

  if (session?.user) {
    redirect("/dashboard");
  }

  redirect("/login");
}
