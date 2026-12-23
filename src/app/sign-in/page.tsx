import type { Metadata } from "next";
import { AuthPage } from "@/components/auth-page";
import { BRAND } from "@/lib/catalog";

export const metadata: Metadata = { title: `Sign in | ${BRAND}` };

export default function SignInPage() {
  return <AuthPage mode="sign-in" title="Sign in" />;
}
