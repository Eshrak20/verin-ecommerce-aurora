
import { useSettings } from "@/hooks/useSettings";
import { stripParagraphTags } from "@/lib/utils";
import type { ReactNode } from "react";
import BrandImage from "./shared/BrandImage";

interface AuthPageShellProps {
  mode: "login" | "register" | "verify" | "forgot-pass" | "reset-pass";
  children: ReactNode;
}

const AuthPageShell = ({ mode, children }: AuthPageShellProps) => {
  const { settings } = useSettings();
  const companyName = settings?.company_name?.trim() || "your store";
  const shortDescription = stripParagraphTags(settings?.short_description);

  const brandHeading =
    mode === "login"
      ? `Welcome back to ${companyName}.`
      : mode === "register"
        ? `Join ${companyName}.`
        : mode === "forgot-pass"
          ? "A little help getting back."
          : mode === "reset-pass"
            ? "A fresh start."
            : "One last step.";

  const brandDescription =
    shortDescription ||
    (mode === "verify"
      ? `Verify your email to finish creating your ${companyName} account.`
      : mode === "forgot-pass"
        ? `Enter your email and we'll send you a code to reset your ${companyName} password.`
        : mode === "reset-pass"
          ? `Create a new password to regain access to your ${companyName} account. Keep your account secure and get back to shopping.`
          : `Shop trusted products and manage your orders with ${companyName}.`);

  const copyrightText =
    settings?.copyright_text ||
    `© ${new Date().getFullYear()} ${companyName}. All rights reserved.`;

  const brandInitial = settings?.company_name?.trim().charAt(0).toUpperCase();

  return (
    <main className="grid min-h-svh bg-background lg:grid-cols-[55%_45%]">
      <section data-reveal="left" className="relative flex min-h-67.5 flex-col overflow-hidden bg-primary px-6 py-6 text-primary-foreground sm:min-h-75 sm:px-10 sm:py-8 lg:min-h-svh lg:px-12 lg:py-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-10 left-[68%] hidden -translate-x-1/2 select-none font-serif text-[22rem] leading-[0.8] text-white/5.5 lg:block"
        >
          {brandInitial}
        </div>

        <a href="/" className="relative flex w-fit items-center gap-3">
          <BrandImage
            src={settings?.logo?.light_theme}
            alt={`${companyName} logo`}
            className="size-14 rounded-xl bg-white p-1 object-contain shadow-sm"
          />
          <span className="text-2xl font-semibold text-white">
            {companyName}
          </span>
        </a>

        <div className="relative my-auto max-w-xl py-10 lg:py-0">
          <h1 className="max-w-lg font-serif text-4xl leading-[1.08] text-white sm:text-5xl lg:text-6xl">
            {brandHeading}
          </h1>

          <p className="mt-5 max-w-md text-base leading-7 text-white/75 sm:text-lg">
            {brandDescription}
          </p>
        </div>

        <p className="relative mt-auto text-xs text-white/65">
          {shortDescription ||
            `A simpler way to shop with ${companyName}.`}
        </p>
      </section>

      <section data-reveal="right" className="flex min-h-140 items-center justify-center bg-background px-5 py-10 sm:px-8 lg:min-h-svh lg:px-12 lg:py-12">
        <div className="flex w-full max-w-110 flex-col items-center gap-6">
          <div className="w-full rounded-3xl border border-border bg-card px-6 py-8 shadow-xl sm:px-9 sm:py-9">
            {children}
          </div>

          <p className="text-center text-xs text-muted-foreground">
            {copyrightText}
          </p>
        </div>
      </section>
    </main>
  );
};

export default AuthPageShell;