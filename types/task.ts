export type TaskStatus = 'pending' | 'working' | 'done';

export type TaskPriority = 'low' | 'medium' | 'high';

export interface User {
  id: string;
  name: string;
  avatar?: string;
  color: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  date: string; // ISO date string (YYYY-MM-DD)
  deliveryDate?: string; // ISO date string (YYYY-MM-DD)
  priority: TaskPriority;
  users: User[];
  createdAt: string;
}

export const USER_COLORS = [
  'hsl(221, 83%, 53%)', // Blue
  'hsl(142, 71%, 45%)', // Green
  'hsl(38, 92%, 50%)',  // Orange
  'hsl(280, 67%, 55%)', // Purple
  'hsl(0, 84%, 60%)',   // Red
  'hsl(180, 70%, 45%)', // Teal
  'hsl(330, 80%, 55%)', // Pink
];
