import { User } from '@/types/task';
import { X } from 'lucide-react';

interface UserAvatarProps {
  user: User;
  size?: 'sm' | 'md';
  onRemove?: () => void;
  showRemove?: boolean;
}

export const UserAvatar = ({ user, size = 'sm', onRemove, showRemove = false }: UserAvatarProps) => {
  const sizeClasses = size === 'sm' ? 'w-6 h-6 text-xs' : 'w-8 h-8 text-sm';
  
  const initials = user.name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="relative group">
      <div
        className={`${sizeClasses} rounded-full flex items-center justify-center font-medium text-white transition-transform hover:scale-110`}
        style={{ backgroundColor: user.color }}
        title={user.name}
      >
        {initials}
      </div>
      {showRemove && onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </div>
  );
};
