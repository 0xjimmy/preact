import { AuthForm, type AuthBlockProps } from "./auth-form";

export function Login03(props: AuthBlockProps) {
  return <AuthForm {...props} mode="login" layout="brand-card" />;
}
