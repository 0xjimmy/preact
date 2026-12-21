import { AuthForm, type AuthBlockProps } from "./auth-form";

export function Login02(props: AuthBlockProps) {
  return <AuthForm {...props} mode="login" layout="split-page" />;
}
