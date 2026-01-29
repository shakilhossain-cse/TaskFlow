import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Link2, Plus } from 'lucide-react';
import { Column } from '@/types/column';
import { cn } from '@/lib/utils';

interface ColumnManagerProps {
  onAddColumn: (name: string, color: string) => void;
  onUpdateColumn: (id: string, updates: Partial<Column>) => void;
  onDeleteColumn: (id: string) => void;
  onShare?: () => void;
  shareDisabled?: boolean;             
}

const COLORS = [
  { name: 'Yellow', value: 'bg-yellow-500' },
  { name: 'Blue', value: 'bg-blue-500' },
  { name: 'Green', value: 'bg-green-500' },
  { name: 'Red', value: 'bg-red-500' },
  { name: 'Purple', value: 'bg-purple-500' },
  { name: 'Pink', value: 'bg-pink-500' },
  { name: 'Orange', value: 'bg-orange-500' },
  { name: 'Gray', value: 'bg-gray-500' },
];

export const ColumnManager = ({
  onAddColumn,
  onShare,
  shareDisabled = false,
}: ColumnManagerProps) => {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newColumnName, setNewColumnName] = useState('');
  const [newColumnColor, setNewColumnColor] = useState(COLORS[0].value);

  const handleAddColumn = () => {
    if (newColumnName.trim()) {
      onAddColumn(newColumnName.trim(), newColumnColor);
      setNewColumnName('');
      setNewColumnColor(COLORS[0].value);
      setIsAddOpen(false);
    }
  };

  return (
    <>
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogTrigger asChild>
          <div className="flex items-center gap-2">
            {onShare && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={onShare}
                disabled={shareDisabled}
              >
                <Link2 className="w-4 h-4" />
                Share
              </Button>
            )}
            <Button variant="outline" size="sm" className="gap-2">
              <Plus className="w-4 h-4" />
              Add Column
            </Button>
          </div>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Column</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>Column Name</Label>
              <Input
                value={newColumnName}
                onChange={(e) => setNewColumnName(e.target.value)}
                placeholder="e.g., Review, Testing, Blocked"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleAddColumn();
                  }
                }}
              />
            </div>
            <div className="space-y-2">
              <Label>Color</Label>
              <div className="flex gap-2 flex-wrap">
                {COLORS.map((color) => (
                  <button
                    key={color.value}
                    type="button"
                    onClick={() => setNewColumnColor(color.value)}
                    className={cn(
                      "w-8 h-8 rounded-full border-2 transition-all",
                      color.value,
                      newColumnColor === color.value
                        ? "border-foreground scale-110 ring-2 ring-offset-2 ring-primary"
                        : "border-border hover:border-primary"
                    )}
                  >
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <Button variant="outline" onClick={() => setIsAddOpen(false)} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleAddColumn} className="flex-1">
                Add Column
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
