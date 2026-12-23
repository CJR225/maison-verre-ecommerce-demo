import type { Metadata } from "next";
import { AuthPage } from "@/components/auth-page";
import { BRAND } from "@/lib/catalog";

export const metadata: Metadata = { title: `Create an account | ${BRAND}` };

export default function SignUpPage() {
  return <AuthPage mode="sign-up" title="Create an account" />;
}
