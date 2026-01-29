export interface Column {
  id: string;
  status: string; // Dynamic status identifier
  name: string; // Display name
  color: string; // Color for the column indicator
  order: number; // Order in the board
}

export const DEFAULT_COLUMNS: Column[] = [
  {
    id: 'pending',
    status: 'pending',
    name: 'Pending',
    color: 'bg-yellow-500',
    order: 0,
  },
  {
    id: 'working',
    status: 'working',
    name: 'In Progress',
    color: 'bg-blue-500',
    order: 1,
  },
  {
    id: 'done',
    status: 'done',
    name: 'Done',
    color: 'bg-green-500',
    order: 2,
  },
];
