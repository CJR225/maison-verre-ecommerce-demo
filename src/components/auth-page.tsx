import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { AuthForm } from "./auth-form";

export function AuthPage({ mode, title }: { mode: "sign-in" | "sign-up"; title: string }) {
  return (
    <main className="mx-auto w-full max-w-md page-x py-16 lg:py-28">
      <h1 className="text-center text-2xl lg:text-3xl">{title}</h1>
      <AuthForm mode={mode} />
      <Suspense>
        <RedirectIfSignedIn />
      </Suspense>
    </main>
  );
}

async function RedirectIfSignedIn() {
  if (await auth.api.getSession({ headers: await headers() })) redirect("/account");
  return null;
}
