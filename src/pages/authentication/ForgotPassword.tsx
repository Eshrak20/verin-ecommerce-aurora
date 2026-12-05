import AuthPageShell from "@/components/AuthPageShell";
import { ForgotPasswordForm } from "@/components/forms/ForgotPasswordForm";

const ForgotPassword = () => (
  <AuthPageShell mode="forgot-pass">
    <ForgotPasswordForm />
  </AuthPageShell>
);

export default ForgotPassword;
