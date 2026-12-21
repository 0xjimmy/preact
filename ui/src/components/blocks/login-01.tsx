import { AuthForm, type AuthBlockProps } from "./auth-form";

export function Login01(props: AuthBlockProps) {
  return <AuthForm {...props} mode="login" layout="card" />;
}
