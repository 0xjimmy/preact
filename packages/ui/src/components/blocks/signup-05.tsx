import { AuthForm, type AuthBlockProps } from "./auth-form";

export function Signup05(props: AuthBlockProps) {
  return <AuthForm {...props} mode="signup" layout="email" />;
}
