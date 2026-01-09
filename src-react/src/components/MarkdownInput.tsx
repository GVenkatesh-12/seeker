import { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Eye, Edit2 } from 'lucide-react';

interface MarkdownInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  label?: string;
  className?: string;
}

export default function MarkdownInput({
  value,
  onChange,
  placeholder = 'Enter text (supports markdown)...',
  rows = 3,
  label,
  className = '',
}: MarkdownInputProps) {
  const [showPreview, setShowPreview] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current && !showPreview) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.max(textareaRef.current.scrollHeight, rows * 20)}px`;
    }
  }, [value, showPreview, rows]);

  const inputClass = "w-full px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:border-blue-400 placeholder-gray-400 dark:placeholder-gray-500 font-mono";
  const labelClass = "block text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase mb-0.5";

  return (
    <div className={className}>
      {/* Header with label and toggle */}
      <div className="flex items-center justify-between mb-0.5">
        {label && <label className={labelClass}>{label}</label>}
        <button
          type="button"
          onClick={() => setShowPreview(!showPreview)}
          className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium transition-colors ${
            showPreview
              ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400'
              : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
          }`}
          title={showPreview ? 'Edit' : 'Preview markdown'}
        >
          {showPreview ? (
            <>
              <Edit2 className="w-2.5 h-2.5" /> Edit
            </>
          ) : (
            <>
              <Eye className="w-2.5 h-2.5" /> Preview
            </>
          )}
        </button>
      </div>

      {/* Content */}
      {showPreview ? (
        <div className="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-800/50 min-h-[60px]">
          {value ? (
            <div className="markdown-preview-mini prose prose-sm dark:prose-invert max-w-none text-gray-900 dark:text-gray-100">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {value}
              </ReactMarkdown>
            </div>
          ) : (
            <span className="text-gray-400 dark:text-gray-500 italic text-xs">No content</span>
          )}
        </div>
      ) : (
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={inputClass}
          rows={rows}
          placeholder={placeholder}
        />
      )}

      {/* Markdown hint */}
      {!showPreview && (
        <p className="text-[9px] text-gray-400 dark:text-gray-500 mt-0.5">
          Supports **bold**, *italic*, `code`, [links](url)
        </p>
      )}
    </div>
  );
}
