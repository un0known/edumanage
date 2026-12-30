"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { FormField } from "@/components/shared/page";
import { Button, Input } from "@/components/ui";
import { api } from "@/lib/api";
import { clearSession } from "@/lib/session";

// The rules are the same as the backend: 8 to 72 characters
const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: z.string().min(8, "Minimum 8 characters").max(72, "Maximum 72 characters"),
    confirmPassword: z.string().min(1, "Repeat the new password"),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"], // the error shows under the confirm field
  })
  .refine((v) => v.newPassword !== v.currentPassword, {
    message: "New password must be different from the current one",
    path: ["newPassword"],
  });

type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

// Password box with a show/hide eye, the same look as the login form
function PasswordInput({
  registration,
  placeholder,
}: {
  registration: React.InputHTMLAttributes<HTMLInputElement>;
  placeholder: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Input type={visible ? "text" : "password"} placeholder={placeholder} className="pr-10" {...registration} />
      <button
        type="button"
        onClick={() => setVisible((value) => !value)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
        aria-label={visible ? "Hide password" : "Show password"}
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

export function ChangePasswordForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordInput>({ resolver: zodResolver(changePasswordSchema) });

  async function onSubmit(values: ChangePasswordInput) {
    try {
      await api("/auth/change-password", {
        method: "POST",
        body: JSON.stringify({
          currentPassword: values.currentPassword,
          newPassword: values.newPassword,
        }),
      });
      // The server has already ended every login (all devices) and cleared the cookie.
      // We only clear this tab and send the user to the login page.
      clearSession();
      toast.success("Password changed. Please sign in with your new password.");
      router.push("/login");
    } catch (error) {
      // A wrong current password comes back as a 400 and stays on this page
      toast.error(error instanceof Error ? error.message : "Could not change password");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-md space-y-4">
      <FormField label="Current password" required error={errors.currentPassword?.message}>
        <PasswordInput registration={register("currentPassword")} placeholder="Enter your current password" />
      </FormField>
      <FormField label="New password" required error={errors.newPassword?.message}>
        <PasswordInput registration={register("newPassword")} placeholder="Min. 8 characters" />
      </FormField>
      <FormField label="Confirm new password" required error={errors.confirmPassword?.message}>
        <PasswordInput registration={register("confirmPassword")} placeholder="Repeat the new password" />
      </FormField>
      <p className="text-xs text-muted-foreground">
        After the change you are signed out on every device and sign in again with the new password.
      </p>
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Changing..." : "Change password"}
      </Button>
    </form>
  );
}