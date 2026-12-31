"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { FormField } from "@/components/shared/page";
import { Button, Input } from "@/components/ui";
import { api } from "@/lib/api";
import { refreshProfile, useSessionUser, type SessionUser } from "@/lib/session";

// Same rules as the backend
const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80, "Maximum 80 characters"),
  email: z.string().trim().email("Enter a valid email").max(120),
  phone: z.string().trim().regex(/^$|^[0-9+\-\s()]{7,20}$/, "Enter a valid phone number"),
  currentPassword: z.string(),
});
type ProfileInput = z.infer<typeof profileSchema>;

function ProfileFormInner({ user }: { user: SessionUser }) {
  const {
    register, handleSubmit, watch, setError, reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user.name, email: user.email, phone: user.phone ?? "", currentPassword: "" },
  });

  // The password box appears only when the email is being changed
  const emailChanged = watch("email").trim() !== user.email;

  async function onSubmit(values: ProfileInput) {
    if (emailChanged && !values.currentPassword) {
      setError("currentPassword", { message: "Enter your current password to change the email" });
      return;
    }
    try {
      await api("/auth/me", {
        method: "PATCH",
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          phone: values.phone,
          ...(emailChanged ? { currentPassword: values.currentPassword } : {}),
        }),
      });
      await refreshProfile(); // the header shows the new name at once
      reset({ ...values, currentPassword: "" });
      toast.success("Profile updated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update profile");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <h2 className="text-base font-semibold">Personal information</h2>
        <p className="text-sm text-muted-foreground">Update your account details.</p>
      </div>
      <FormField label="Full name" required error={errors.name?.message}>
        <Input {...register("name")} />
      </FormField>
      <FormField label="Email address" required error={errors.email?.message}>
        <Input type="email" {...register("email")} />
      </FormField>
      <FormField label="Phone number" error={errors.phone?.message}>
        <Input placeholder="+91 98765 43210" {...register("phone")} />
      </FormField>
      {emailChanged && (
        <FormField label="Current password" required error={errors.currentPassword?.message}>
          <Input type="password" placeholder="Needed to change your email" {...register("currentPassword")} />
        </FormField>
      )}
      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving..." : "Update profile"}</Button>
      </div>
    </form>
  );
}

// Wait until the logged-in user is known, so the form starts with the real values
export function ProfileForm() {
  const user = useSessionUser();
  if (!user) return <p className="text-sm text-muted-foreground">Loading...</p>;
  return <ProfileFormInner user={user} />;
}