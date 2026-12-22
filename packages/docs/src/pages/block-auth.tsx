import { useSignal } from "@preact/signals";
import {
  Login01, Login02, Login03, Login04, Login05, Signup01, Signup02, Signup03, Signup04, Signup05,
  type AuthBlockProps, type AuthProvider, type AuthSubmission,
} from "@0xjimmy/preact-ui-components";
import type { FunctionComponent } from "preact";
import { useEffect } from "preact/hooks";

const providerNames = { apple: "Apple", google: "Google", meta: "Meta" } satisfies Record<AuthProvider, string>;

function AuthPreview({ view: View, mode }: { view: FunctionComponent<AuthBlockProps>; mode: "login" | "signup" }) {
  const feedback = useSignal("");
  const ready = useSignal(false);
  useEffect(() => { ready.value = true; }, [ready]);
  const handleSubmit = (submission: AuthSubmission) => {
    feedback.value = submission.kind === "email"
      ? "Email validated. This preview does not send email."
      : submission.kind === "login"
        ? "Login form validated. This preview does not sign in."
        : "Sign-up form validated. This preview does not create an account.";
  };
  return <View
    feedback={feedback.value}
    submitDisabled={!ready.value}
    brandHref="/"
    alternateHref={mode === "login" ? "/blocks/signup#signup-01" : "/blocks/login#login-01"}
    onSubmit={handleSubmit}
    onProvider={(provider) => { feedback.value = `${providerNames[provider]} is not connected in this preview.`; }}
    onForgot={() => { feedback.value = "This preview does not send password reset email."; }}
  />;
}

export function Login03Example() {
  return <AuthPreview view={Login03} mode="login" />;
}

export function Login04Example() {
  return <AuthPreview view={Login04} mode="login" />;
}

export type AuthBlockExample = {
  id: string;
  title: string;
  description: string;
  code: string;
  preview: FunctionComponent;
};

function example(id: string, name: string, title: string, description: string, view: FunctionComponent<AuthBlockProps>, mode: "login" | "signup"): AuthBlockExample {
  return {
    id,
    title,
    description,
    code: `import type { AuthBlockProps } from "@/components/blocks/auth-form";
import { ${name} } from "@/components/blocks/${id}";

export function Page(props: Pick<AuthBlockProps, "onSubmit" | "onProvider">) {
  return <${name} {...props} />;
}`,
    preview: () => <AuthPreview view={view} mode={mode} />,
  };
}

export const loginBlocks: readonly AuthBlockExample[] = [
  example("login-01", "Login01", "Login 01", "A simple login form.", Login01, "login"),
  example("login-02", "Login02", "Login 02", "A two column login page with a cover image.", Login02, "login"),
  example("login-03", "Login03", "Login 03", "A login page with a muted background color.", Login03, "login"),
  example("login-04", "Login04", "Login 04", "A login page with form and image.", Login04, "login"),
  example("login-05", "Login05", "Login 05", "A simple email-only login page.", Login05, "login"),
];

export const signupBlocks: readonly AuthBlockExample[] = [
  example("signup-01", "Signup01", "Sign-up 01", "A simple signup form.", Signup01, "signup"),
  example("signup-02", "Signup02", "Sign-up 02", "A two column signup page with a cover image.", Signup02, "signup"),
  example("signup-03", "Signup03", "Sign-up 03", "A signup page with a muted background color.", Signup03, "signup"),
  example("signup-04", "Signup04", "Sign-up 04", "A signup page with form and image.", Signup04, "signup"),
  example("signup-05", "Signup05", "Sign-up 05", "A simple signup form with social providers.", Signup05, "signup"),
];

export const authBlocks = [...loginBlocks, ...signupBlocks];
