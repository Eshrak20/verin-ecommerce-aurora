import AuthPageShell from "@/components/AuthPageShell";
import VerifyOtpForm from "@/components/forms/VerifyOtpForm";

const VerifyOtp = () => {
  return (
    <AuthPageShell mode="verify">
      <VerifyOtpForm />
    </AuthPageShell>
  );
};

export default VerifyOtp;