"use client";

import { useMemo, useState } from "react";
import { Megaphone, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, TableToolbar } from "@/components/shared/page";
import { AnnouncementFormDialog } from "@/components/shared/announcement-form-dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Badge, Button, Card, CardContent } from "@/components/ui";
import { NativeSelect } from "@/components/ui/select";
import { announcements as initialAnnouncements, batches } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";
import type { Announcement, AnnouncementStatus } from "@/types";

export function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState(initialAnnouncements);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | AnnouncementStatus>("all");
  const [editing, setEditing] = useState<Announcement | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState<Announcement | null>(null);

  const filtered = useMemo(() => announcements.filter((announcement) => {
    const matchesSearch = [announcement.title, announcement.content].some((value) => value.toLowerCase().includes(search.toLowerCase()));
    return matchesSearch && (status === "all" || announcement.status === status);
  }), [announcements, search, status]);

  function saveAnnouncement(value: Announcement) {
    setAnnouncements((items) => items.some((item) => item.id === value.id) ? items.map((item) => item.id === value.id ? value : item) : [value, ...items]);
  }

  return (
    <div>
      <PageHeader title="Announcements" description="Share updates with students, teachers, and parents" action={<Button onClick={() => { setEditing(null); setDialogOpen(true); }}><Plus className="h-4 w-4" />New announcement</Button>} />
      <Card className="mb-5"><CardContent className="p-5"><TableToolbar search={search} onSearch={setSearch} placeholder="Search announcements..."><NativeSelect value={status} onChange={(event) => setStatus(event.target.value as "all" | AnnouncementStatus)} className="w-36"><option value="all">All statuses</option><option value="published">Published</option><option value="draft">Draft</option></NativeSelect></TableToolbar></CardContent></Card>
      <div className="space-y-3">
        {filtered.map((announcement) => <Card key={announcement.id}>
          <CardContent className="p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600"><Megaphone className="h-5 w-5" /></div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2"><h2 className="font-semibold">{announcement.title}</h2><Badge variant={announcement.status === "published" ? "success" : "secondary"}>{announcement.status}</Badge><Badge variant="outline" className="capitalize">{announcement.audience === "batch" ? batches.find((batch) => batch.id === announcement.batchId)?.name ?? "Batch" : announcement.audience}</Badge></div>
                <p className="mt-2 text-sm leading-6 text-slate-600">{announcement.content}</p>
                <p className="mt-3 text-xs text-muted-foreground">By {announcement.author} · {formatDate(announcement.createdAt)}</p>
              </div>
              <div className="flex shrink-0 gap-1"><Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setEditing(announcement); setDialogOpen(true); }} aria-label={`Edit ${announcement.title}`}><Pencil className="h-4 w-4" /></Button><Button variant="ghost" size="icon" className="h-8 w-8 text-rose-600 hover:bg-rose-50" onClick={() => setDeleting(announcement)} aria-label={`Delete ${announcement.title}`}><Trash2 className="h-4 w-4" /></Button></div>
            </div>
          </CardContent>
        </Card>)}
        {filtered.length === 0 && <Card><CardContent className="flex flex-col items-center py-12 text-center"><Search className="mb-2 h-6 w-6 text-slate-400" /><p className="text-sm text-muted-foreground">No announcements match your filters.</p></CardContent></Card>}
      </div>
      <AnnouncementFormDialog open={dialogOpen} onOpenChange={setDialogOpen} announcement={editing} onSave={saveAnnouncement} />
      <ConfirmDialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)} title="Delete announcement?" description={`This will permanently remove "${deleting?.title ?? "this announcement"}".`} onConfirm={() => { setAnnouncements((items) => items.filter((item) => item.id !== deleting?.id)); toast.success("Announcement deleted"); }} />
    </div>
  );
}