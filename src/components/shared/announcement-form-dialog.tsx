"use client";

import { Button } from "@/components/ui";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormField } from "@/components/shared/page";
import { Input, Textarea } from "@/components/ui";
import { NativeSelect } from "@/components/ui/select";
import { announcementSchema, type AnnouncementInput } from "@/lib/validations";
import type { Announcement } from "@/types";
import { toast } from "sonner";

export function AnnouncementFormDialog({ open, onOpenChange, announcement, onSave }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  announcement?: Announcement | null;
  onSave: (value: Announcement) => void;
}) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<AnnouncementInput>({
    resolver: zodResolver(announcementSchema),
    values: announcement ? { title: announcement.title, content: announcement.content, audience: announcement.audience, status: announcement.status } : { title: "", content: "", audience: "all", status: "published" },
  });

  async function onSubmit(values: AnnouncementInput) {
    await new Promise((resolve) => setTimeout(resolve, 300));
    onSave({
      id: announcement?.id ?? `announcement-${crypto.randomUUID()}`, 
      title: values.title,
      content: values.content,
      audience: values.audience,
      status: values.status,
      batchId: announcement?.batchId,
      author: announcement?.author ?? "Aarav Sharma",
      createdAt: announcement?.createdAt ?? new Date().toISOString(),
    });
    toast.success(announcement ? "Announcement updated" : "Announcement created");
    onOpenChange(false);
    reset();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={announcement ? "Edit announcement" : "Create announcement"} description="Share important updates with your institute community.">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField label="Title" required error={errors.title?.message}><Input {...register("title")} placeholder="Announcement title" /></FormField>
          <FormField label="Content" required error={errors.content?.message}><Textarea {...register("content")} placeholder="Write your announcement..." rows={5} /></FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Audience" required><NativeSelect {...register("audience")}><option value="all">Everyone</option><option value="students">Students</option><option value="teachers">Teachers</option><option value="batch">Specific batch</option></NativeSelect></FormField>
            <FormField label="Status" required><NativeSelect {...register("status")}><option value="published">Published</option><option value="draft">Draft</option></NativeSelect></FormField>
          </div>
          <div className="flex justify-end gap-2 pt-2"><Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button><Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving..." : announcement ? "Save changes" : "Publish announcement"}</Button></div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
