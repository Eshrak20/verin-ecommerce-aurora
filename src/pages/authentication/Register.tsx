import AuthPageShell from "@/components/AuthPageShell";
import { RegisterForm } from "@/components/forms/RegisterForm";

const Register = () => {
  return (
    <AuthPageShell mode="register">
      <RegisterForm />
    </AuthPageShell>
  );
};

export default Register;
