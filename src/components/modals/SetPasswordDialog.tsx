import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { getApiErrorMessage } from "@/lib/getApiErrorMessage";
import { showToast } from "@/lib/notifications";
import { useSetPasswordMutation } from "@/redux/api";
import { Loader2, LockKeyhole } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

interface Values { password: string; password_confirmation: string; }

export const SetPasswordDialog = () => {
  const [open, setOpen] = useState(false);
  const [setPassword, { isLoading }] = useSetPasswordMutation();
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<Values>();
  const password = watch("password");

  const submit = async (values: Values) => {
    try {
      await setPassword(values).unwrap();
      showToast.success("Password set successfully.");
      reset();
      setOpen(false);
    } catch (error) {
      showToast.error(getApiErrorMessage(error, "Could not set your password."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" className="gap-2"><LockKeyhole className="h-4 w-4" />Set password</Button>} />
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Set email password</DialogTitle>
          <DialogDescription>Create a password for email and password sign-in.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(submit)} className="space-y-4">
          <label className="block space-y-2 text-sm font-medium">Password
            <Input type="password" autoComplete="new-password" disabled={isLoading} {...register("password", { required: "Password is required", minLength: { value: 8, message: "Password must be at least 8 characters" } })} />
            {errors.password && <span className="text-xs text-destructive">{errors.password.message}</span>}
          </label>
          <label className="block space-y-2 text-sm font-medium">Confirm password
            <Input type="password" autoComplete="new-password" disabled={isLoading} {...register("password_confirmation", { required: "Please confirm your password", validate: (value) => value === password || "Passwords do not match" })} />
            {errors.password_confirmation && <span className="text-xs text-destructive">{errors.password_confirmation.message}</span>}
          </label>
          <DialogFooter>
            <Button type="submit" disabled={isLoading}>{isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Set password</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
