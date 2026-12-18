import { EventEditorPage } from "@/components/admin/event-editor-page";

export default async function EditEventPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EventEditorPage eventId={id} />;
}
