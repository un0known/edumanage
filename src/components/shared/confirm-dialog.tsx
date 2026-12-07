"use client";

import { useState } from "react";
import { Button } from "@/components/ui";
import { Dialog, DialogContent } from "@/components/ui/dialog";

export function ConfirmDialog({ open, onOpenChange, title, description, onConfirm, confirmLabel = "Delete" }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  onConfirm: () => void;
  confirmLabel?: string;
}) {
  const [loading, setLoading] = useState(false);
  async function handleConfirm() {
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 250));
    onConfirm();
    setLoading(false);
    onOpenChange(false);
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={title} description={description}>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button variant="destructive" onClick={handleConfirm} disabled={loading}>{loading ? "Please wait..." : confirmLabel}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
