import { AuthForm, type AuthBlockProps } from "./auth-form";

export function Signup02(props: AuthBlockProps) {
  return <AuthForm {...props} mode="signup" layout="split-page" />;
}
