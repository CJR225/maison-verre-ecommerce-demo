"use client";

import { useRouter } from "next/navigation";
import { useActionState } from "react";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const router = useRouter();
  const [failed, signOut, pending] = useActionState(async () => {
    try {
      const { error } = await authClient.signOut();
      if (error) return true;
      router.replace("/");
      router.refresh(); // drops pages cached while signed in
      return false;
    } catch {
      return true;
    }
  }, false);

  return (
    <form action={signOut}>
      <button disabled={pending} className="btn btn-secondary">
        Sign out
      </button>
      <p role="alert" className="text-sale">
        {failed && "You're still signed in. Please try again."}
      </p>
    </form>
  );
}
