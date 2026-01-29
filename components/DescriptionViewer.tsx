import { useMemo } from 'react';
import { cn } from '@/lib/utils';

interface DescriptionViewerProps {
  content: string;
  className?: string;
}

// Simple markdown-like parser for description content
const parseDescription = (content: string): React.ReactNode[] => {
  if (!content) return [];

  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let currentList: React.ReactNode[] = [];
  let listType: 'ul' | 'ol' | 'checkbox' | null = null;

  const flushList = () => {
    if (currentList.length > 0 && listType) {
      if (listType === 'checkbox') {
        elements.push(
          <ul key={`list-${elements.length}`} className="space-y-1.5 my-2">
            {currentList}
          </ul>
        );
      } else {
        elements.push(
          <ul key={`list-${elements.length}`} className="list-disc list-inside space-y-1 my-2 ml-4">
            {currentList}
          </ul>
        );
      }
      currentList = [];
      listType = null;
    }
  };

  const parseLine = (line: string): React.ReactNode => {
    // Checkbox: [x] or [ ]
    if (line.trim().match(/^\[([ x])\]/)) {
      const checked = line.trim().startsWith('[x]');
      const text = line.trim().substring(3).trim();
      return (
        <li key={line} className="flex items-start gap-2">
          <input
            type="checkbox"
            checked={checked}
            readOnly
            className="mt-1 h-4 w-4 rounded border-border text-primary focus:ring-primary"
          />
          <span className="flex-1">{parseInlineText(text)}</span>
        </li>
      );
    }

    // Bullet list: - item
    if (line.trim().startsWith('- ')) {
      const text = line.trim().substring(2);
      return (
        <li key={line} className="ml-4">
          {parseInlineText(text)}
        </li>
      );
    }

    // Regular line
    return parseInlineText(line);
  };

  const parseInlineText = (text: string): React.ReactNode => {
    if (!text) return <br />;

    // URL regex pattern - matches http://, https://, and www.
    const urlRegex = /(https?:\/\/[^\s<>"']+|www\.[^\s<>"']+)/g;
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    let match;

    while ((match = urlRegex.exec(text)) !== null) {
      // Add text before URL
      if (match.index > lastIndex) {
        const beforeText = text.substring(lastIndex, match.index);
        parts.push(parseMarkdown(beforeText));
      }

      // Add clickable link
      let url = match[0];
      // Add https:// if it starts with www.
      if (url.startsWith('www.')) {
        url = 'https://' + url;
      }
      
      parts.push(
        <a
          key={match.index}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline break-all"
          onClick={(e) => e.stopPropagation()}
        >
          {match[0]}
        </a>
      );

      lastIndex = urlRegex.lastIndex;
    }

    // Add remaining text
    if (lastIndex < text.length) {
      parts.push(parseMarkdown(text.substring(lastIndex)));
    }

    return parts.length > 0 ? <>{parts}</> : parseMarkdown(text);
  };

  const parseMarkdown = (text: string): React.ReactNode => {
    // Bold: **text**
    text = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    
    // Italic: *text*
    text = text.replace(/\*(.+?)\*/g, '<em>$1</em>');
    
    // Markdown links: [text](url)
    text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-primary hover:underline">$1</a>');

    return <span dangerouslySetInnerHTML={{ __html: text }} />;
  };

  lines.forEach((line, index) => {
    const trimmed = line.trim();

    // Checkbox list
    if (trimmed.match(/^\[([ x])\]/)) {
      if (listType !== 'checkbox') {
        flushList();
        listType = 'checkbox';
      }
      currentList.push(parseLine(line));
      return;
    }

    // Bullet list
    if (trimmed.startsWith('- ')) {
      if (listType !== 'ul') {
        flushList();
        listType = 'ul';
      }
      currentList.push(parseLine(line));
      return;
    }

    // Empty line or regular text
    flushList();
    if (trimmed) {
      elements.push(
        <p key={index} className="my-1.5">
          {parseLine(line)}
        </p>
      );
    } else {
      elements.push(<br key={index} />);
    }
  });

  flushList();

  return elements;
};

export const DescriptionViewer = ({ content, className }: DescriptionViewerProps) => {
  const parsedContent = useMemo(() => parseDescription(content), [content]);

  return (
    <div className={cn("text-sm text-foreground prose prose-sm max-w-none", className)}>
      {parsedContent.length > 0 ? (
        parsedContent
      ) : (
        <p className="text-muted-foreground italic">No description</p>
      )}
    </div>
  );
};
