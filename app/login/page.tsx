import type { Metadata } from "next";
import Link from "next/link";
import LoginForm from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "Log in — Meby" };

export default function Page() {
  return (
    <main className="flex min-h-svh w-full flex-col px-5 py-6 md:px-10 md:py-10">
      <Link
        href="/"
        className="w-fit text-sm text-muted transition-colors hover:text-ink focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink"
      >
        Index
      </Link>
      <div className="animate-enter m-auto w-full max-w-sm py-16">
        <LoginForm />
      </div>
    </main>
  );
}
