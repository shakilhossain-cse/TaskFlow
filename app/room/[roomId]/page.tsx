"use client";

import { useEffect, useMemo, useRef, useState } from 'react';
import type Peer from 'simple-peer';
import { useSearchParams, useParams } from 'next/navigation';
import { DateSidebar } from '@/components/DataSidebar';
import { KanbanBoard } from '@/components/KanbanBoard';
import { CreateTaskModal } from '@/components/CreateTaskModal';
import { ShareRoomModal } from '@/components/ShareRoomModal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/components/ui/sonner';
import { createPeer, decodeSignal, encodeSignal, ROOM_STORAGE_PREFIX } from '@/lib/p2p';
import type { P2PMessage } from '@/types/p2p';
import { useCollaborativeBoard } from '@/hooks/useCollaborativeBoard';
import { format } from 'date-fns';
import type { TaskPriority, TaskStatus } from '@/types/task';

export default function RoomPage() {
  const params = useParams<{ roomId: string }>();
  const search = useSearchParams();
  const roomId = params.roomId;
  const isHost = search.get('host') === '1';
  const dateParam = search.get('date');

  const senderId = useMemo(() => Math.random().toString(36).slice(2, 10), []);
  const [peer, setPeer] = useState<Peer.Instance | null>(null);
  const peerRef = useRef<Peer.Instance | null>(null);

  const [authed, setAuthed] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<
    'idle' | 'waiting_for_join_code' | 'connecting' | 'connected' | 'rejected' | 'error'
  >('idle');

  const [inviteCode, setInviteCode] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [roomPassword, setRoomPassword] = useState('');

  const [joinName, setJoinName] = useState('');
  const [joinPassword, setJoinPassword] = useState('');
  const [joinInviteCode, setJoinInviteCode] = useState('');
  const [joinAnswerCode, setJoinAnswerCode] = useState('');

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const initialSelectedDate = useMemo(() => {
    if (dateParam) return dateParam;
    return format(new Date(), 'yyyy-MM-dd');
  }, [dateParam]);

  const board = useCollaborativeBoard({
    role: isHost ? 'host' : 'joiner',
    senderId,
    peer,
    authed,
    initialSelectedDate,
  });

  const roomLink = useMemo(() => {
    if (typeof window === 'undefined') return '';
    return `${window.location.origin}/room/${roomId}`;
  }, [roomId]);

  // Host: load password + create offer
  useEffect(() => {
    if (!isHost) return;

    try {
      const stored = sessionStorage.getItem(`${ROOM_STORAGE_PREFIX}${roomId}`);
      const parsed = stored ? (JSON.parse(stored) as { password?: string }) : {};
      setRoomPassword(parsed.password || '');
    } catch {
      setRoomPassword('');
    }

    const p = createPeer({ initiator: true });
    peerRef.current = p;
    setPeer(p);

    p.on('signal', (data) => {
      setInviteCode(encodeSignal(data));
      setConnectionStatus('waiting_for_join_code');
    });

    p.on('connect', () => {
      setConnectionStatus('connected');
      // auth happens via first message from joiner
    });

    p.on('error', () => setConnectionStatus('error'));
    p.on('close', () => {
      if (connectionStatus !== 'rejected') setAuthed(false);
    });

    p.on('data', (raw) => {
      try {
        const msg = JSON.parse(raw.toString()) as P2PMessage;

        if (msg.type === 'auth:hello') {
          // For now, accept any password to keep the flow simple.
          p.send(JSON.stringify({ type: 'auth:accept', senderId } satisfies P2PMessage));
          p.send(
            JSON.stringify({
              type: 'snapshot',
              senderId,
              tasks: board.tasks,
              columns: board.columns,
            } satisfies P2PMessage),
          );
          setAuthed(true);
          return;
        }

        if (msg.type === 'op' || msg.type === 'snapshot') {
          if (!authed) return;
          board.applyRemoteMessage(msg);
        }
      } catch {
        // ignore
      }
    });

    return () => {
      try {
        p.destroy();
      } catch {
        // ignore
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHost, roomId, senderId]);

  const handleHostConnect = (answer: string) => {
    if (!peerRef.current) return;

    try {
      setConnectionStatus('connecting');
      peerRef.current.signal(decodeSignal(answer));
      setJoinCode(answer);
    } catch {
      setConnectionStatus('error');
      toast.error('Invalid join code');
    }
  };

  // Joiner: create answer from invite
  const handleJoin = () => {
    if (isHost) return;
    if (!joinName.trim() || !joinPassword.trim() || !joinInviteCode.trim()) {
      toast.error('Missing info', { description: 'Name, password and invite code are required.' });
      return;
    }

    const p = createPeer({ initiator: false });
    peerRef.current = p;
    setPeer(p);
    setConnectionStatus('connecting');

    p.on('signal', (data) => {
      const encoded = encodeSignal(data);
      setJoinAnswerCode(encoded);
      setConnectionStatus('waiting_for_join_code');
    });

    p.on('connect', () => {
      setConnectionStatus('connected');
      p.send(
        JSON.stringify({
          type: 'auth:hello',
          senderId,
          name: joinName.trim(),
          password: joinPassword.trim(),
        } satisfies P2PMessage),
      );
    });

    p.on('data', (raw) => {
      try {
        const msg = JSON.parse(raw.toString()) as P2PMessage;
        if (msg.type === 'auth:reject') {
          setAuthed(false);
          toast.error('Join rejected', { description: msg.reason });
          p.destroy();
          return;
        }
        if (msg.type === 'auth:accept') {
          setAuthed(true);
          return;
        }
        if (msg.type === 'snapshot') {
          board.applyRemoteMessage(msg);
          return;
        }
        if (msg.type === 'op') {
          if (!authed) return;
          board.applyRemoteMessage(msg);
        }
      } catch {
        // ignore
      }
    });

    p.on('error', () => setConnectionStatus('error'));

    try {
      p.signal(decodeSignal(joinInviteCode.trim()));
    } catch {
      toast.error('Invalid invite code');
      p.destroy();
      setPeer(null);
      return;
    }
  };

  const handleOpenCreateTask = () => {
    if (board.columns.length === 0) {
      toast.error('Create a column first', {
        description: 'Add at least one column (e.g. “To Do”) before creating tasks.',
      });
      return;
    }
    setIsCreateModalOpen(true);
  };

  const handleCreateTask = (taskData: {
    title: string;
    description?: string;
    status: TaskStatus;
    date: string;
    priority: TaskPriority;
    deliveryDate?: string;
  }) => {
    board.addTask(taskData);
    board.setSelectedDate(taskData.date);
  };

  const noOpSchedule = async () => false;

  // Emit ops on local changes via the hook (already done). We only need to send snapshot/accept manually.

  if (!isHost && !authed) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="w-full max-w-lg bg-card border border-border rounded-xl p-6">
          <h1 className="text-xl font-semibold">Join room</h1>
          <p className="text-sm text-muted-foreground mt-1">Room: {roomId}</p>

          <div className="space-y-4 mt-6">
            <div className="space-y-2">
              <Label>Your name</Label>
              <Input value={joinName} onChange={(e) => setJoinName(e.target.value)} placeholder="e.g. Alex" />
            </div>
            <div className="space-y-2">
              <Label>Password</Label>
              <Input
                value={joinPassword}
                onChange={(e) => setJoinPassword(e.target.value)}
                placeholder="Enter password from host"
              />
            </div>
            <div className="space-y-2">
              <Label>Invite code (from host)</Label>
              <Input
                value={joinInviteCode}
                onChange={(e) => setJoinInviteCode(e.target.value)}
                placeholder="Paste invite code…"
              />
            </div>

            {joinAnswerCode ? (
              <div className="space-y-2">
                <Label>Join code (send back to host)</Label>
                <Input value={joinAnswerCode} readOnly />
                <Button type="button" variant="outline" onClick={() => navigator.clipboard.writeText(joinAnswerCode)}>
                  Copy join code
                </Button>
              </div>
            ) : (
              <Button type="button" className="w-full" onClick={handleJoin}>
                Join
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <DateSidebar
        dates={board.getUniqueDates}
        selectedDate={board.selectedDate}
        onSelectDate={board.setSelectedDate}
        onCreateTask={handleOpenCreateTask}
        canCreateTask={board.columns.length > 0}
        taskCountByDate={board.taskCountByDate}
      />

      <KanbanBoard
        tasks={board.tasks}
        selectedDate={board.selectedDate}
        columns={board.columns}
        onStatusChange={board.updateTaskStatus}
        onAddUser={board.addUserToTask}
        onRemoveUser={board.removeUserFromTask}
        onDeleteTask={board.deleteTask}
        onUpdateTask={board.updateTask}
        onAddColumn={board.addColumn}
        onUpdateColumn={board.updateColumn}
        onDeleteColumn={board.deleteColumn}
        notifications={[]}
        onScheduleNotification={noOpSchedule}
        onCancelNotification={() => {}}
      />

      <CreateTaskModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreateTask={handleCreateTask}
        defaultDate={new Date(board.selectedDate)}
        availableStatuses={board.columns.map((c) => c.status as TaskStatus)}
      />

      {isHost && (
        <ShareRoomModal
          isOpen={true}
          onClose={() => {}}
          roomLink={roomLink}
          password={roomPassword}
          inviteCode={inviteCode}
          joinCode={joinCode}
          onConnect={handleHostConnect}
          connectionStatus={connectionStatus}
        />
      )}
    </div>
  );
}

