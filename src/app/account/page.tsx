import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { BRAND } from "@/lib/catalog";
import { SignOutButton } from "./sign-out-button";

export const metadata: Metadata = { title: `Account | ${BRAND}` };

export default function AccountPage() {
  return (
    <main className="mx-auto w-full max-w-page page-x py-10 lg:py-16">
      <h1 className="text-2xl lg:text-3xl">Account</h1>
      <Suspense fallback={<p className="mt-4 min-h-[40svh] text-muted">Loading your account…</p>}>
        <Account />
      </Suspense>
    </main>
  );
}

async function Account() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  return (
    <div className="mt-8 min-h-[40svh] max-w-prose lg:mt-12">
      <dl className="border-y border-line text-base">
        <div className="flex justify-between gap-4 py-4">
          <dt className="text-muted">Name</dt>
          <dd className="min-w-0 break-words">{session.user.name}</dd>
        </div>
        <div className="flex justify-between gap-4 border-t border-line py-4">
          <dt className="text-muted">Email</dt>
          <dd className="min-w-0 break-words">{session.user.email}</dd>
        </div>
      </dl>
      <div className="mt-8 flex flex-wrap items-center gap-8">
        <SignOutButton />
        <Link href="/bag" className="label link">
          View your bag
        </Link>
      </div>
    </div>
  );
}
