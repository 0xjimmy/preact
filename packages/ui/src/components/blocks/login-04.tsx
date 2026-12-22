import { AuthForm, type AuthBlockProps } from "./auth-form";

export function Login04(props: AuthBlockProps) {
  return <AuthForm {...props} mode="login" layout="split-card" />;
}
