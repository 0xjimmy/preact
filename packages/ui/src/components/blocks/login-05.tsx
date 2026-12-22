import { AuthForm, type AuthBlockProps } from "./auth-form";

export function Login05(props: AuthBlockProps) {
  return <AuthForm {...props} mode="login" layout="email" />;
}
