import { useState } from 'react';
import { Check, Copy, Link2 } from 'lucide-react';
import { buildInviteLink } from '@/lib/utils/inviteLink';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

export function InviteLinkPanel({ lobbyCode }: { lobbyCode: string }) {
  const [copied, setCopied] = useState(false);
  const link = buildInviteLink(lobbyCode);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard permission can be denied by the browser — the link is still readable/selectable below.
    }
  };

  return (
    <div className="space-y-3">
      <Label htmlFor="invite-link" className="flex items-center gap-1.5">
        <Link2 className="size-3.5" aria-hidden="true" />
        Lien d'invitation
      </Label>
      <div className="flex gap-2">
        <Input
          id="invite-link"
          readOnly
          value={link}
          onFocus={(event) => event.currentTarget.select()}
          className="font-mono text-xs"
        />
        <Button type="button" variant="secondary" size="icon" onClick={copy} aria-label="Copier le lien">
          {copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
        </Button>
      </div>
    </div>
  );
}
