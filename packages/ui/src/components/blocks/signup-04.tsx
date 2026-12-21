import { AuthForm, type AuthBlockProps } from "./auth-form";

export function Signup04(props: AuthBlockProps) {
  return <AuthForm {...props} mode="signup" layout="split-card" />;
}
