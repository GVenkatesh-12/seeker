import { useEffect, useRef, useState, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeHighlight from 'rehype-highlight';
import rehypeKatex from 'rehype-katex';
import { TextBlock as TextBlockType } from '../../types/seek';
import { useDocumentStore } from '../../store/documentStore';

interface TextBlockProps {
  block: TextBlockType;
}

export default function TextBlock({ block: propBlock }: TextBlockProps) {
  const updateBlock = useDocumentStore((state) => state.updateBlock);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Local state for content - this ensures immediate re-render
  const [content, setContent] = useState(propBlock.content);
  const fontSize = propBlock.fontSize || 'normal';
  
  // Counter to force re-renders after checkbox toggle
  const [renderKey, setRenderKey] = useState(0);
  
  // Ref to always have the latest content for event handlers
  const contentRef = useRef(content);
  contentRef.current = content;
  
  // Track if we're the source of the update to avoid sync loops
  const isLocalUpdateRef = useRef(false);
  
  // Sync local state when prop changes from EXTERNAL sources (undo/redo, sidebar)
  useEffect(() => {
    // Only sync if this wasn't our own update
    if (!isLocalUpdateRef.current) {
      setContent(propBlock.content);
    }
    isLocalUpdateRef.current = false;
  }, [propBlock.content]);
  
  const sizeClasses: Record<string, string> = {
    small: 'text-sm',
    normal: 'text-base',
    large: 'text-lg',
  };

  // Toggle checkbox at given index
  const toggleCheckbox = useCallback((checkboxIndex: number) => {
    const currentContent = contentRef.current;
    if (!currentContent) return;
    
    let idx = 0;
    const newContent = currentContent.replace(
      /- \[([ xX])\]/g,
      (match, checked) => {
        if (idx === checkboxIndex) {
          idx++;
          return (checked === 'x' || checked === 'X') ? '- [ ]' : '- [x]';
        }
        idx++;
        return match;
      }
    );
    
    if (newContent !== currentContent) {
      // Mark that we're doing a local update
      isLocalUpdateRef.current = true;
      
      // Update local state immediately for instant UI feedback
      setContent(newContent);
      
      // Force a re-render with new key
      setRenderKey(prev => prev + 1);
      
      // Update the store
      const updatedBlock: TextBlockType = {
        ...propBlock,
        content: newContent,
      };
      updateBlock(propBlock.id, updatedBlock);
    }
  }, [propBlock, updateBlock]);

  // Handle click on the container to catch checkbox clicks
  const handleContainerClick = useCallback((e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.tagName === 'INPUT' && (target as HTMLInputElement).type === 'checkbox') {
      e.preventDefault();
      e.stopPropagation();
      
      const container = containerRef.current;
      if (!container) return;
      
      const allCheckboxes = Array.from(container.querySelectorAll('input[type="checkbox"]'));
      const checkboxIndex = allCheckboxes.indexOf(target as HTMLInputElement);
      
      if (checkboxIndex !== -1) {
        toggleCheckbox(checkboxIndex);
      }
    }
  }, [toggleCheckbox]);

  // Remove disabled from checkboxes after render
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const checkboxes = container.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach((checkbox) => {
      checkbox.removeAttribute('disabled');
      (checkbox as HTMLInputElement).style.pointerEvents = 'auto';
      (checkbox as HTMLInputElement).style.cursor = 'pointer';
    });
  }, [content, renderKey]);

  return (
    <div 
      className="py-2" 
      ref={containerRef}
      onClick={handleContainerClick}
    >
      {content ? (
        <div 
          key={renderKey}
          className={`${sizeClasses[fontSize]} text-gray-900 dark:text-gray-100 leading-relaxed markdown-preview`}
        >
          <ReactMarkdown 
            remarkPlugins={[remarkGfm, remarkMath]}
            rehypePlugins={[rehypeHighlight, rehypeKatex]}
          >
            {content}
          </ReactMarkdown>
        </div>
      ) : (
        <p className="text-gray-400 dark:text-gray-500 italic text-sm">Click to edit in sidebar →</p>
      )}
    </div>
  );
}
