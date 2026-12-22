import type { JSX } from "preact";
import { useId } from "preact/hooks";
import { GalleryVerticalEnd } from "lucide-preact";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";
import { Separator } from "../ui/separator";
import { authMarks, authPlaceholder } from "./auth-assets";

export type AuthMode = "login" | "signup";
export type AuthLayout = "card" | "split-page" | "brand-card" | "split-card" | "email";
export type AuthProvider = keyof typeof authMarks;
export type AuthSubmission =
  | { kind: "login"; email: string; password: string }
  | { kind: "signup"; email: string; password: string; name?: string }
  | { kind: "email"; email: string; mode: AuthMode };

export type AuthBlockProps = {
  brand?: string;
  brandHref?: string;
  image?: { src: string; alt?: string };
  alternateHref?: string;
  forgotHref?: string;
  termsHref?: string;
  privacyHref?: string;
  action?: string;
  class?: string;
  className?: string;
  feedback?: string;
  submitDisabled?: boolean;
  onSubmit?: (submission: AuthSubmission) => void;
  onProvider?: (provider: AuthProvider) => void;
  onForgot?: () => void;
};

type AuthFormProps = AuthBlockProps & { mode: AuthMode; layout: AuthLayout };
type AuthLinks = Pick<AuthBlockProps, "termsHref" | "privacyHref" | "alternateHref">;

const labels = { apple: "Apple", google: "Google", meta: "Meta" } satisfies Record<AuthProvider, string>;

function Wordmark({ brand, href }: { brand: string; href?: string }) {
  const element = (
    <>
      <span class="grid size-6 place-items-center rounded-md bg-primary text-primary-foreground">
        <GalleryVerticalEnd class="size-4" aria-hidden="true" />
      </span>
      {brand}
    </>
  );
  return href === undefined ? (
    <span class="inline-flex items-center gap-2 font-medium">{element}</span>
  ) : (
    <a href={href} class="inline-flex items-center gap-2 font-medium underline-offset-4 hover:underline">
      {element}
    </a>
  );
}

function ProviderDivider({ emailOnly }: { emailOnly: boolean }) {
  return (
    <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
      <Separator decorative />
      <span class="text-xs text-muted-foreground">{emailOnly ? "Or" : "Or continue with"}</span>
      <Separator decorative />
    </div>
  );
}

function FormTerms({ termsHref, privacyHref }: AuthLinks) {
  return (
    <FieldDescription class="px-6 text-center">
      By continuing, you agree to our{" "}
      {termsHref === undefined ? (
        "Terms of Service"
      ) : (
        <a href={termsHref} class="underline underline-offset-4">
          Terms of Service
        </a>
      )}{" "}
      and{" "}
      {privacyHref === undefined ? (
        "Privacy Policy"
      ) : (
        <a href={privacyHref} class="underline underline-offset-4">
          Privacy Policy
        </a>
      )}
      .
    </FieldDescription>
  );
}

function AuthImage({ image }: { image?: AuthBlockProps["image"] }) {
  return (
    <div class="relative hidden overflow-hidden bg-muted @lg:block">
      <img
        class="absolute inset-0 size-full object-cover dark:brightness-[0.2] dark:grayscale"
        src={image?.src ?? authPlaceholder}
        alt={image?.alt ?? ""}
      />
    </div>
  );
}

function matchingPassword(form: HTMLFormElement) {
  const password = form.elements.namedItem("password");
  const confirmation = form.elements.namedItem("confirm-password");
  if (!(password instanceof HTMLInputElement) || !(confirmation instanceof HTMLInputElement)) return true;
  const matches = confirmation.value.length === 0 || confirmation.value === password.value;
  confirmation.setCustomValidity(matches ? "" : "The passwords must match.");
  return matches;
}

function readSubmission(form: HTMLFormElement, mode: AuthMode, emailOnly: boolean): AuthSubmission | undefined {
  const data = new FormData(form);
  const email = data.get("email");
  if (typeof email !== "string") return undefined;
  if (emailOnly) return { kind: "email", mode, email };
  const password = data.get("password");
  if (typeof password !== "string") return undefined;
  if (mode === "login") return { kind: "login", email, password };
  const name = data.get("name");
  return { kind: "signup", email, password, ...(typeof name === "string" ? { name } : {}) };
}

export function AuthForm({
  mode,
  layout,
  brand = "Acme Inc.",
  brandHref,
  image,
  alternateHref,
  forgotHref,
  termsHref,
  privacyHref,
  action,
  class: classAttribute,
  className,
  feedback,
  submitDisabled = false,
  onSubmit,
  onProvider,
  onForgot,
}: AuthFormProps) {
  const id = useId();
  const signup = mode === "signup";
  const emailOnly = layout === "email";
  const brandCard = layout === "brand-card";
  const splitCard = layout === "split-card";
  const splitPage = layout === "split-page";
  const basic = layout === "card";
  const requiresName = signup && !splitCard && !emailOnly;
  const title = emailOnly
    ? `Welcome to ${brand}`
    : signup
      ? "Create an account"
      : brandCard || splitCard
        ? "Welcome back"
        : "Login to your account";
  const subtitle = emailOnly
    ? `${signup ? "Create an account" : "Sign in"} with your email or a provider.`
    : signup
      ? "Enter your information below to create your account."
      : brandCard
        ? "Login with your Apple or Google account"
        : splitCard
          ? `Login to your ${brand} account`
          : "Enter your email below to login to your account.";
  const providers: readonly AuthProvider[] = splitCard
    ? ["apple", "google", "meta"]
    : emailOnly || (brandCard && !signup)
      ? ["apple", "google"]
      : brandCard
        ? []
        : ["google"];
  const actionLabel = emailOnly ? "Continue" : signup ? "Create Account" : "Login";
  const heading = (
    <div class="flex flex-col gap-2 text-center">
      <h2 id={`${id}-title`} class="text-2xl font-semibold tracking-tight">
        {title}
      </h2>
      <p class="text-sm text-balance text-muted-foreground">{subtitle}</p>
    </div>
  );
  const wordmark = <Wordmark brand={brand} {...(brandHref === undefined ? {} : { href: brandHref })} />;
  const terms = (
    <FormTerms
      {...(termsHref === undefined ? {} : { termsHref })}
      {...(privacyHref === undefined ? {} : { privacyHref })}
    />
  );
  const providerButtons = (
    <div class={cn("grid gap-3", splitCard && "grid-cols-3", emailOnly && "@sm:grid-cols-2")}>
      {providers.map((provider) => {
        const label = `${emailOnly ? "Continue" : signup ? "Sign up" : "Login"} with ${labels[provider]}`;
        return (
          <Button
            key={provider}
            type="button"
            variant="outline"
            disabled={onProvider === undefined}
            onClick={() => onProvider?.(provider)}
          >
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d={authMarks[provider]} />
            </svg>
            <span class={splitCard ? "sr-only" : undefined}>{label}</span>
          </Button>
        );
      })}
    </div>
  );
  const submit = (event: JSX.TargetedSubmitEvent<HTMLFormElement>) => {
    const form = event.currentTarget;
    if (signup && !emailOnly && !matchingPassword(form)) {
      event.preventDefault();
      form.reportValidity();
      return;
    }
    if (onSubmit === undefined && action !== undefined) return;
    event.preventDefault();
    if (onSubmit === undefined) return;
    const submission = readSubmission(form, mode, emailOnly);
    if (submission !== undefined) onSubmit(submission);
  };
  const form = (
    <form
      action={action}
      method="post"
      aria-labelledby={`${id}-title`}
      onSubmit={submit}
      onInput={(event) => {
        if (signup && !emailOnly) matchingPassword(event.currentTarget);
      }}
    >
      <FieldGroup class="gap-6 [&_[data-slot=field]]:gap-3">
        {(splitCard || splitPage || emailOnly) && heading}
        {brandCard && !signup && (
          <>
            {providerButtons}
            <ProviderDivider emailOnly={false} />
          </>
        )}
        {requiresName && (
          <Field>
            <FieldLabel htmlFor={`${id}-name`}>Full Name</FieldLabel>
            <Input id={`${id}-name`} name="name" autoComplete="name" placeholder="John Doe" required />
          </Field>
        )}
        <Field>
          <FieldLabel htmlFor={`${id}-email`}>Email</FieldLabel>
          <Input
            id={`${id}-email`}
            name="email"
            type="email"
            autoComplete="email"
            placeholder="m@example.com"
            required
          />
        </Field>
        {!emailOnly && (
          <div class={cn("grid gap-4", signup && (brandCard || splitCard) && "@sm:grid-cols-2")}>
            <Field>
              <div class="flex items-baseline justify-between gap-1">
                <FieldLabel htmlFor={`${id}-password`}>Password</FieldLabel>
                {!signup &&
                  (forgotHref !== undefined ? (
                    <a class="text-xs underline-offset-4 hover:underline" href={forgotHref}>
                      Forgot your password?
                    </a>
                  ) : (
                    onForgot !== undefined && (
                      <button type="button" class="text-xs underline-offset-4 hover:underline" onClick={onForgot}>
                        Forgot your password?
                      </button>
                    )
                  ))}
              </div>
              <Input
                id={`${id}-password`}
                name="password"
                type="password"
                autoComplete={signup ? "new-password" : "current-password"}
                minLength={signup ? 8 : undefined}
                aria-describedby={signup ? `${id}-password-hint` : undefined}
                required
              />
              {signup && <FieldDescription id={`${id}-password-hint`}>At least 8 characters.</FieldDescription>}
            </Field>
            {signup && (
              <Field>
                <FieldLabel htmlFor={`${id}-confirm-password`}>Confirm Password</FieldLabel>
                <Input
                  id={`${id}-confirm-password`}
                  name="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  required
                />
              </Field>
            )}
          </div>
        )}
        <Button type="submit" disabled={submitDisabled || (onSubmit === undefined && action === undefined)}>
          {actionLabel}
        </Button>
        {!(brandCard && !signup) && providers.length > 0 && (
          <>
            {!basic && <ProviderDivider emailOnly={emailOnly} />}
            {providerButtons}
          </>
        )}
        {!emailOnly && alternateHref !== undefined && (
          <FieldDescription class="text-center">
            {signup ? "Already have an account?" : "Don't have an account?"}{" "}
            <a href={alternateHref} class="underline underline-offset-4">
              {signup ? "Sign in" : "Sign up"}
            </a>
          </FieldDescription>
        )}
        <p class="text-center text-sm text-muted-foreground empty:hidden" role="status">
          {feedback}
        </p>
      </FieldGroup>
    </form>
  );

  return (
    <section
      class={cn(
        "@container grid min-h-dvh w-full items-center",
        (brandCard || splitCard || emailOnly) && "bg-muted",
        classAttribute,
        className,
      )}
      aria-labelledby={`${id}-title`}
    >
      {splitPage ? (
        <div class="grid min-h-dvh overflow-hidden rounded-md @lg:grid-cols-2">
          <div class="grid grid-rows-[auto_1fr] gap-5 p-6">
            <div class="flex justify-center @lg:justify-start">{wordmark}</div>
            <div class="mx-auto w-full max-w-xs content-center">{form}</div>
          </div>
          <AuthImage image={image} />
        </div>
      ) : splitCard ? (
        <div class="mx-auto flex w-full max-w-4xl flex-col gap-4 p-4 @lg:gap-6 @lg:p-8">
          <Card class="overflow-hidden p-0">
            <CardContent class="grid p-0 @lg:grid-cols-2">
              <div class="p-5 @lg:p-8">{form}</div>
              <AuthImage image={image} />
            </CardContent>
          </Card>
          {terms}
        </div>
      ) : (
        <div class={cn("mx-auto flex w-full max-w-[26rem] flex-col gap-6 px-4 py-8", emailOnly && "max-w-lg")}>
          {(brandCard || emailOnly) && <div class="flex justify-center">{wordmark}</div>}
          {emailOnly ? (
            form
          ) : (
            <Card>
              <CardHeader class={brandCard ? "text-center" : undefined}>
                <CardTitle as="h2" id={`${id}-title`} class={brandCard ? "text-xl" : undefined}>
                  {title}
                </CardTitle>
                <CardDescription>{subtitle}</CardDescription>
              </CardHeader>
              <CardContent>{form}</CardContent>
            </Card>
          )}
          {(brandCard || emailOnly) && terms}
        </div>
      )}
    </section>
  );
}
