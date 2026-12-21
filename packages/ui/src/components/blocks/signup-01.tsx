import { AuthForm, type AuthBlockProps } from "./auth-form";

export function Signup01(props: AuthBlockProps) {
  return <AuthForm {...props} mode="signup" layout="card" />;
}
