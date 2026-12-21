import { AuthForm, type AuthBlockProps } from "./auth-form";

export function Signup03(props: AuthBlockProps) {
  return <AuthForm {...props} mode="signup" layout="brand-card" />;
}
