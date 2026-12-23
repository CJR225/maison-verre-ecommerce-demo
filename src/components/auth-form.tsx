"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState } from "react";
import { authClient } from "@/lib/auth-client";

export function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const router = useRouter();
  const signUp = mode === "sign-up";

  const [state, submit, pending] = useActionState(
    async (_: unknown, form: FormData) => {
      const name = String(form.get("name") ?? "");
      const email = String(form.get("email"));
      const password = String(form.get("password"));
      let error = "Something went wrong. Please try again.";
      try {
        const result = signUp
          ? await authClient.signUp.email({ name, email, password })
          : await authClient.signIn.email({ email, password });
        if (!result.error) {
          router.replace("/account");
          router.refresh(); // drops pages cached while signed out
          return { name, email, error: null };
        }
        error = result.error.message || error;
      } catch {}
      // React resets the form after each submit, so hand back everything but the password.
      return { name, email, error };
    },
    { name: "", email: "", error: null },
  );

  return (
    <form action={submit} aria-busy={pending} className="mt-10 space-y-6">
      {signUp && (
        <Field label="Name" name="name" autoComplete="name" defaultValue={state.name} />
      )}
      <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={state.email} />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete={signUp ? "new-password" : "current-password"}
        minLength={signUp ? 8 : undefined}
        maxLength={128}
        hint={signUp ? "At least 8 characters." : undefined}
      />

      <p role="alert" className="min-h-5 text-sale">
        {state.error}
      </p>

      <button disabled={pending} className="btn btn-primary w-full">
        {signUp ? "Create account" : "Sign in"}
      </button>

      <p className="text-center text-muted">
        {signUp ? "Already have an account? " : "New to the house? "}
        <Link href={signUp ? "/sign-in" : "/sign-up"} className="link text-ink">
          {signUp ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </form>
  );
}

function Field({
  label,
  hint,
  name,
  ...input
}: { label: string; hint?: string; name: string } & React.ComponentProps<"input">) {
  return (
    <div>
      <label htmlFor={name} className="label">
        {label}
      </label>
      <input id={name} name={name} required aria-describedby={hint && `${name}-hint`} className="field" {...input} />
      {hint && (
        <p id={`${name}-hint`} className="mt-2 text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
