import type { Column } from '@/types/column';
import type { Task } from '@/types/task';

export type P2PMessage =
  | {
      type: 'auth:hello';
      senderId: string;
      name: string;
      password: string;
    }
  | {
      type: 'auth:accept';
      senderId: string;
    }
  | {
      type: 'auth:reject';
      senderId: string;
      reason: string;
    }
  | {
      type: 'snapshot';
      senderId: string;
      tasks: Task[];
      columns: Column[];
    }
  | {
      type: 'op';
      senderId: string;
      op: BoardOp;
    };

export type BoardOp =
  | { type: 'task:add'; task: Task }
  | { type: 'task:update'; id: string; updates: Partial<Task> }
  | { type: 'task:delete'; id: string }
  | { type: 'column:add'; column: Column }
  | { type: 'column:update'; id: string; updates: Partial<Column> }
  | { type: 'column:delete'; id: string };

