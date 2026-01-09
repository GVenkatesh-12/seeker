import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { TextBlock as TextBlockType } from '../../types/seek';

interface TextBlockProps {
  block: TextBlockType;
}

export default function TextBlock({ block }: TextBlockProps) {
  const sizeClasses = {
    small: 'text-sm',
    normal: 'text-base',
    large: 'text-lg',
  };

  const fontSize = block.fontSize || 'normal';

  return (
    <div className="py-2">
      {block.content ? (
        <div className={`${sizeClasses[fontSize]} text-gray-900 dark:text-gray-100 leading-relaxed markdown-preview`}>
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {block.content}
          </ReactMarkdown>
        </div>
      ) : (
        <p className="text-gray-400 dark:text-gray-500 italic text-sm">Click to edit in sidebar →</p>
      )}
    </div>
  );
}
