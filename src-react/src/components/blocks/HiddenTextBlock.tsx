import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { HiddenTextBlock as HiddenTextBlockType } from '../../types/seek';
import { useDocumentStore } from '../../store/documentStore';
import { Eye, EyeOff } from 'lucide-react';

interface HiddenTextBlockProps {
  block: HiddenTextBlockType;
}

export default function HiddenTextBlock({ block }: HiddenTextBlockProps) {
  const { document, updateBlockState, isEditing } = useDocumentStore();
  const blockState = document?.state.blockStates[block.id];
  const [isRevealed, setIsRevealed] = useState(blockState?.revealed || false);

  useEffect(() => {
    setIsRevealed(blockState?.revealed || false);
  }, [blockState?.revealed]);

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    const newState = !isRevealed;
    setIsRevealed(newState);
    updateBlockState(block.id, { revealed: newState });
  };

  // Edit mode - show preview with label
  if (isEditing) {
    return (
      <div className="py-2">
        <div className="flex items-center gap-2 mb-1">
          <EyeOff className="w-4 h-4 text-gray-400" />
          <span className="text-xs text-gray-500 dark:text-gray-400 uppercase">Hidden Content</span>
        </div>
        {block.content ? (
          <div className="px-3 py-2 bg-gray-50 dark:bg-gray-800/50 rounded border border-dashed border-gray-300 dark:border-gray-600 markdown-preview-mini">
            <div className="text-gray-600 dark:text-gray-400 text-sm">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{block.content}</ReactMarkdown>
            </div>
          </div>
        ) : (
          <p className="text-gray-400 dark:text-gray-500 italic text-sm">Click to edit in sidebar →</p>
        )}
      </div>
    );
  }

  // Read mode - empty content
  if (!block.content) {
    return (
      <div className="py-2 text-gray-400 dark:text-gray-500 text-sm italic">
        Empty hidden block
      </div>
    );
  }

  // Read mode - with content
  return (
    <div className="py-2">
      {!isRevealed ? (
        <button
          onClick={handleToggle}
          className="w-full flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded border border-gray-200 dark:border-gray-700 transition-colors text-left"
        >
          <Eye className="w-4 h-4 text-gray-500 dark:text-gray-400" />
          <span className="text-sm text-gray-600 dark:text-gray-400">Click to reveal hidden content</span>
        </button>
      ) : (
        <div className="relative">
          <div className="px-3 py-2 bg-gray-50 dark:bg-gray-800/50 rounded border border-gray-200 dark:border-gray-700 markdown-preview">
            <div className="text-gray-800 dark:text-gray-200">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{block.content}</ReactMarkdown>
            </div>
          </div>
          <button
            onClick={handleToggle}
            className="absolute top-1 right-1 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            title="Hide"
          >
            <EyeOff className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
