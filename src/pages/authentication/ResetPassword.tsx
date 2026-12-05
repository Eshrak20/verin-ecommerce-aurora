import AuthPageShell from "@/components/AuthPageShell";
import ResetPasswordForm from "@/components/forms/ResetPasswordForm";

const ResetPassword = () => {
    return (
        <AuthPageShell mode="reset-pass">
            <ResetPasswordForm />
        </AuthPageShell>
    );
};

export default ResetPassword;