import { useRef, KeyboardEvent } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { List, CheckSquare, Link as LinkIcon, Bold, Italic } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DescriptionEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  className?: string;
}

export const DescriptionEditor = ({
  value,
  onChange,
  placeholder = "Add a description...\n\nTips:\n- Use - for bullet lists\n- Use [] for checkboxes\n- Paste links to make them clickable",
  rows = 6,
  className,
}: DescriptionEditorProps) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const insertAtCursor = (text: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const newValue = value.substring(0, start) + text + value.substring(end);
    
    onChange(newValue);
    
    // Restore cursor position
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + text.length, start + text.length);
    }, 0);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    // Keyboard shortcuts
    if ((e.metaKey || e.ctrlKey) && (e.key === 'b' || e.key === 'B')) {
      e.preventDefault();
      formatBold();
      return;
    }
    if ((e.metaKey || e.ctrlKey) && (e.key === 'i' || e.key === 'I')) {
      e.preventDefault();
      formatItalic();
      return;
    }

    const start = textarea.selectionStart;
    const valueBeforeCursor = value.substring(0, start);
    const lines = valueBeforeCursor.split('\n');
    const currentLine = lines[lines.length - 1];

    // Auto-format bullet list
    if (e.key === 'Enter' && currentLine.trim().startsWith('-')) {
      e.preventDefault();
      // If the line is just "-", end the list
      if (currentLine.trim() === '-' || currentLine.trim() === '- ') {
        insertAtCursor('\n');
      } else {
        insertAtCursor('\n- ');
      }
      return;
    }

    // Auto-format checkbox list
    if (e.key === 'Enter' && (currentLine.trim().startsWith('[ ]') || currentLine.trim().startsWith('[x]'))) {
      e.preventDefault();
      // If the line is just "[ ]" or "[x]", end the list
      if (currentLine.trim() === '[ ]' || currentLine.trim() === '[x]' || currentLine.trim() === '[ ] ' || currentLine.trim() === '[x] ') {
        insertAtCursor('\n');
      } else {
        insertAtCursor('\n[ ] ');
      }
      return;
    }
  };

  const formatBold = () => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end);
    
    if (selectedText) {
      insertAtCursor(`**${selectedText}**`);
    } else {
      insertAtCursor('****');
      setTimeout(() => {
        textarea.setSelectionRange(start + 2, start + 2);
      }, 0);
    }
  };

  const formatItalic = () => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end);
    
    if (selectedText) {
      insertAtCursor(`*${selectedText}*`);
    } else {
      insertAtCursor('**');
      setTimeout(() => {
        textarea.setSelectionRange(start + 1, start + 1);
      }, 0);
    }
  };

  const insertBulletList = () => {
    insertAtCursor('- ');
  };

  const insertCheckbox = () => {
    insertAtCursor('[ ] ');
  };

  const insertLink = () => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end);
    
    if (selectedText && (selectedText.startsWith('http://') || selectedText.startsWith('https://'))) {
      // If selected text is already a URL, wrap it as markdown link
      insertAtCursor(`[${selectedText}](${selectedText})`);
    } else {
      insertAtCursor('[Link text](https://)');
      setTimeout(() => {
        textarea.setSelectionRange(start + 1, start + 10);
      }, 0);
    }
  };

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center gap-1 p-1 border border-border rounded-md bg-muted/30">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 px-2"
          onClick={formatBold}
          title="Bold (Ctrl+B)"
        >
          <Bold className="h-3.5 w-3.5" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 px-2"
          onClick={formatItalic}
          title="Italic (Ctrl+I)"
        >
          <Italic className="h-3.5 w-3.5" />
        </Button>
        <div className="w-px h-4 bg-border mx-1" />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 px-2"
          onClick={insertBulletList}
          title="Bullet List"
        >
          <List className="h-3.5 w-3.5" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 px-2"
          onClick={insertCheckbox}
          title="Checkbox"
        >
          <CheckSquare className="h-3.5 w-3.5" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 px-2"
          onClick={insertLink}
          title="Insert Link"
        >
          <LinkIcon className="h-3.5 w-3.5" />
        </Button>
      </div>
      <Textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        rows={rows}
        className="text-sm leading-relaxed"
      />
    </div>
  );
};
