import AuthPageShell from "@/components/AuthPageShell";
import { LoginForm } from "@/components/forms/LoginForm";

const Login = () => {
  return (
    <AuthPageShell mode="login">
      <LoginForm />
    </AuthPageShell>
  );
};

export default Login;
