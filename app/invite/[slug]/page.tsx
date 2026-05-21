import { InvitationRenderer } from "@/components/InvitationRenderer";
import { defaultDraft } from "@/lib/invitation";

export default function InvitePage() {
  return (
    <main className="public-page">
      <InvitationRenderer draft={defaultDraft} publicMode />
    </main>
  );
}
