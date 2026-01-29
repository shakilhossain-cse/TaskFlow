import { User } from '@/types/task';
import { X } from 'lucide-react';

interface UserChipProps {
  user: User;
  onRemove?: () => void;
  showRemove?: boolean;
}

export const UserChip = ({ user, onRemove, showRemove = false }: UserChipProps) => {
  return (
    <div 
      className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium text-white transition-all hover:scale-105"
      style={{ backgroundColor: user.color }}
    >
      <span className="max-w-[100px] truncate">{user.name}</span>
      {showRemove && onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-0.5 w-4 h-4 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center transition-colors"
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </div>
  );
};
