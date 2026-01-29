import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from '@/components/ui/sonner';
import { Copy, PlugZap } from 'lucide-react';

interface ShareRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  roomLink: string;
  password: string;
  inviteCode: string;
  joinCode: string;
  onConnect: (joinCode: string) => void;
  connectionStatus: 'idle' | 'waiting_for_join_code' | 'connecting' | 'connected' | 'rejected' | 'error';
}

async function copyToClipboard(value: string) {
  try {
    await navigator.clipboard.writeText(value);
    toast.success('Copied');
  } catch {
    toast.error('Copy failed', { description: 'Please copy manually.' });
  }
}

export function ShareRoomModal({
  isOpen,
  onClose,
  roomLink,
  password,
  inviteCode,
  joinCode,
  onConnect,
  connectionStatus,
}: ShareRoomModalProps) {
  const [joinCodeInput, setJoinCodeInput] = useState('');

  const statusText = useMemo(() => {
    switch (connectionStatus) {
      case 'idle':
        return 'Preparing invite…';
      case 'waiting_for_join_code':
        return 'Share the link + password + invite code, then paste the join code here.';
      case 'connecting':
        return 'Connecting…';
      case 'connected':
        return 'Connected.';
      case 'rejected':
        return 'Rejected (wrong password).';
      case 'error':
        return 'Connection error.';
    }
  }, [connectionStatus]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[650px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <PlugZap className="h-5 w-5" />
            Share room
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 mt-2">
          <p className="text-sm text-muted-foreground">{statusText}</p>

          <div className="space-y-2">
            <Label>Room link</Label>
            <div className="flex gap-2">
              <Input value={roomLink} readOnly />
              <Button type="button" variant="outline" onClick={() => copyToClipboard(roomLink)}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Password</Label>
            <div className="flex gap-2">
              <Input value={password} readOnly />
              <Button type="button" variant="outline" onClick={() => copyToClipboard(password)}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Invite code (paste to the other user)</Label>
            <div className="flex gap-2">
              <Input value={inviteCode} readOnly />
              <Button type="button" variant="outline" onClick={() => copyToClipboard(inviteCode)}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Join code (paste from the other user)</Label>
            <div className="flex gap-2">
              <Input
                value={joinCodeInput}
                onChange={(e) => setJoinCodeInput(e.target.value)}
                placeholder="Paste join code…"
              />
              <Button
                type="button"
                onClick={() => onConnect(joinCodeInput.trim())}
                disabled={!joinCodeInput.trim() || connectionStatus === 'connecting' || connectionStatus === 'connected'}
              >
                Connect
              </Button>
            </div>
            {joinCode && (
              <div className="pt-1">
                <Button type="button" variant="ghost" className="h-8 px-2" onClick={() => copyToClipboard(joinCode)}>
                  <Copy className="h-4 w-4 mr-2" />
                  Copy last join code
                </Button>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

