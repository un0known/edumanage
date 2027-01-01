"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { FormField } from "@/components/shared/page";
import { Button, Input, Textarea } from "@/components/ui";
import { api } from "@/lib/api";
import { refreshProfile, useSessionUser } from "@/lib/session";

type InstituteData = {
  id: string;
  name: string;
  code: string;
  phone: string | null;
  address: string | null;
  establishedYear: number | null;
  owner: { name: string; email: string } | null;
};

// Same rules as the backend. The year is typed as text, then turned into a number on save.
const instituteSchema = z.object({
  name: z.string().trim().min(2, "Enter the institute name").max(120, "Maximum 120 characters"),
  phone: z.string().trim().regex(/^$|^[0-9+\-\s()]{7,20}$/, "Enter a valid phone number"),
  establishedYear: z.string().trim().regex(/^$|^(19|20)\d{2}$/, "Enter a 4 digit year"),
  address: z.string().trim().max(300, "Maximum 300 characters"),
});
type InstituteInput = z.infer<typeof instituteSchema>;

function toFormValues(data: InstituteData): InstituteInput {
  return {
    name: data.name,
    phone: data.phone ?? "",
    establishedYear: data.establishedYear ? String(data.establishedYear) : "",
    address: data.address ?? "",
  };
}

function InstituteFormInner({ data, canEdit }: { data: InstituteData; canEdit: boolean }) {
  const {
    register, handleSubmit, reset,
    formState: { errors, isSubmitting },
  } = useForm<InstituteInput>({ resolver: zodResolver(instituteSchema), defaultValues: toFormValues(data) });

  async function onSubmit(values: InstituteInput) {
    try {
      const saved = await api<InstituteData>("/institute", {
        method: "PATCH",
        body: JSON.stringify({
          name: values.name,
          phone: values.phone,
          address: values.address,
          establishedYear: values.establishedYear ? Number(values.establishedYear) : null,
        }),
      });
      reset(toFormValues(saved));
      await refreshProfile(); // the institute name in the sidebar updates at once
      toast.success("Institute details saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save institute details");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div>
        <h2 className="text-base font-semibold">Institute profile</h2>
        <p className="text-sm text-muted-foreground">
          {canEdit ? "This information appears on receipts and communications." : "Only the institute owner can change these details."}
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <FormField label="Institute name" required error={errors.name?.message}>
          <Input disabled={!canEdit} {...register("name")} />
        </FormField>
        <FormField label="Institute code">
          <Input value={data.code} disabled readOnly />
        </FormField>
        <FormField label="Owner name">
          <Input value={data.owner?.name ?? ""} disabled readOnly />
        </FormField>
        <FormField label="Owner email">
          <Input value={data.owner?.email ?? ""} disabled readOnly />
        </FormField>
        <FormField label="Phone number" error={errors.phone?.message}>
          <Input placeholder="+91 98765 43210" disabled={!canEdit} {...register("phone")} />
        </FormField>
        <FormField label="Established year" error={errors.establishedYear?.message}>
          <Input placeholder="2015" inputMode="numeric" disabled={!canEdit} {...register("establishedYear")} />
        </FormField>
        <div className="md:col-span-2">
          <FormField label="Address" error={errors.address?.message}>
            <Textarea rows={3} disabled={!canEdit} {...register("address")} />
          </FormField>
        </div>
      </div>
      {canEdit && (
        <div className="flex justify-end border-t pt-4">
          <Button type="submit" disabled={isSubmitting}>
            <Save className="h-4 w-4" />
            {isSubmitting ? "Saving..." : "Save changes"}
          </Button>
        </div>
      )}
    </form>
  );
}

// Load the real data first, so the form starts with the saved values
export function InstituteForm() {
  const user = useSessionUser();
  const [data, setData] = useState<InstituteData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<InstituteData>("/institute")
      .then(setData)
      .catch((e: Error) => setError(e.message));
  }, []);

  if (error) return <p className="text-sm text-rose-600">Could not load institute details: {error}</p>;
  if (!data || !user) return <p className="text-sm text-muted-foreground">Loading...</p>;
  return <InstituteFormInner data={data} canEdit={user.role === "OWNER"} />;
}