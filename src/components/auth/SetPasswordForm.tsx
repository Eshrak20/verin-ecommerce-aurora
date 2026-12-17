import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getApiErrorMessage } from "@/lib/getApiErrorMessage";
import { useSetPasswordMutation } from "@/redux/api";
import { Loader2, LockKeyhole } from "lucide-react";
import { useForm } from "react-hook-form";
import { showToast } from "@/lib/notifications";

interface SetPasswordValues {
  password: string;
  password_confirmation: string;
}

interface SetPasswordFormProps {
  onSuccess: () => Promise<unknown> | unknown;
}

const SetPasswordForm = ({ onSuccess }: SetPasswordFormProps) => {
  const [setPassword, { isLoading }] = useSetPasswordMutation();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SetPasswordValues>();
  const password = watch("password");

  const submit = async (values: SetPasswordValues) => {
    try {
      await setPassword(values).unwrap();
      showToast.success("Password set successfully.");
      await onSuccess();
    } catch (error) {
      showToast.error(getApiErrorMessage(error, "Could not set your password."));
    }
  };

  return (
    <main className="grid min-h-svh place-items-center bg-background px-6 py-12">
      <section className="w-full max-w-md space-y-6 rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        <div className="space-y-2 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary/10">
            <LockKeyhole className="size-6 text-primary" />
          </div>
          <h1 className="text-2xl font-semibold text-foreground">Set your password</h1>
          <p className="text-sm text-muted-foreground">
            Create an email password so you can also sign in without Google.
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit(submit)} noValidate>
          <label className="block space-y-2 text-sm font-medium">
            Password
            <Input
              type="password"
              autoComplete="new-password"
              disabled={isLoading}
              {...register("password", {
                required: "Password is required",
                minLength: { value: 8, message: "Password must be at least 8 characters" },
              })}
            />
            {errors.password && <span className="text-xs text-destructive">{errors.password.message}</span>}
          </label>

          <label className="block space-y-2 text-sm font-medium">
            Confirm password
            <Input
              type="password"
              autoComplete="new-password"
              disabled={isLoading}
              {...register("password_confirmation", {
                required: "Please confirm your password",
                validate: (value) => value === password || "Passwords do not match",
              })}
            />
            {errors.password_confirmation && (
              <span className="text-xs text-destructive">{errors.password_confirmation.message}</span>
            )}
          </label>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 size-4 animate-spin" />}
            Set password
          </Button>
        </form>
      </section>
    </main>
  );
};

export default SetPasswordForm;
