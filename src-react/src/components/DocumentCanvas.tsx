import { useState, useRef, useEffect } from 'react';
import { useDocumentStore } from '../store/documentStore';
import { TextBlock as TextBlockType, HeadingBlock as HeadingBlockType, HiddenTextBlock as HiddenTextBlockType } from '../types/seek';
import TextBlock from './blocks/TextBlock';
import HeadingBlock from './blocks/HeadingBlock';
import DividerBlock from './blocks/DividerBlock';
import MCQBlock from './blocks/MCQBlock';
import NumericalBlock from './blocks/NumericalBlock';
import HiddenTextBlock from './blocks/HiddenTextBlock';
import ImageBlock from './blocks/ImageBlock';
import { GripVertical, ChevronUp, ChevronDown, FileText, Plus } from 'lucide-react';

// Inline editor component for text-based blocks
function InlineEditor({ 
  value, 
  onChange, 
  onBlur, 
  placeholder,
  autoFocus = true,
  className = '',
}: {
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  placeholder?: string;
  autoFocus?: boolean;
  className?: string;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (autoFocus && textareaRef.current) {
      textareaRef.current.focus();
      // Move cursor to end
      const len = textareaRef.current.value.length;
      textareaRef.current.setSelectionRange(len, len);
    }
  }, [autoFocus]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [value]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const target = e.target as HTMLTextAreaElement;
    const start = target.selectionStart;
    const end = target.selectionEnd;
    
    // Ctrl+Enter or Cmd+Enter to finish editing
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      onBlur();
      return;
    }
    
    // Tab for indentation
    if (e.key === 'Tab') {
      e.preventDefault();
      const newValue = value.substring(0, start) + '  ' + value.substring(end);
      onChange(newValue);
      setTimeout(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      }, 0);
    }
    
    // Enter - auto-continue lists (only when not Shift+Enter)
    if (e.key === 'Enter' && !e.shiftKey) {
      const textBeforeCursor = value.substring(0, start);
      const currentLineStart = textBeforeCursor.lastIndexOf('\n') + 1;
      const currentLine = textBeforeCursor.substring(currentLineStart);
      
      // Check for list patterns
      const unorderedMatch = currentLine.match(/^(\s*)([-*+])\s/);
      const orderedMatch = currentLine.match(/^(\s*)(\d+)\.\s/);
      const taskMatch = currentLine.match(/^(\s*)([-*+])\s\[([ x])\]\s/);
      
      // Check if the line is empty (just the marker)
      const isEmptyListItem = 
        (unorderedMatch && currentLine.trim() === unorderedMatch[2]) ||
        (orderedMatch && currentLine.trim() === `${orderedMatch[2]}.`) ||
        (taskMatch && currentLine.match(/^(\s*)([-*+])\s\[([ x])\]\s*$/));
      
      if (isEmptyListItem) {
        // Remove the empty list marker
        e.preventDefault();
        const newValue = value.substring(0, currentLineStart) + value.substring(start);
        onChange(newValue);
        setTimeout(() => {
          target.selectionStart = target.selectionEnd = currentLineStart;
        }, 0);
      } else if (taskMatch) {
        // Continue task list
        e.preventDefault();
        const indent = taskMatch[1];
        const marker = taskMatch[2];
        const continuation = `\n${indent}${marker} [ ] `;
        const newValue = value.substring(0, start) + continuation + value.substring(end);
        onChange(newValue);
        setTimeout(() => {
          target.selectionStart = target.selectionEnd = start + continuation.length;
        }, 0);
      } else if (unorderedMatch) {
        // Continue unordered list
        e.preventDefault();
        const indent = unorderedMatch[1];
        const marker = unorderedMatch[2];
        const continuation = `\n${indent}${marker} `;
        const newValue = value.substring(0, start) + continuation + value.substring(end);
        onChange(newValue);
        setTimeout(() => {
          target.selectionStart = target.selectionEnd = start + continuation.length;
        }, 0);
      } else if (orderedMatch) {
        // Continue ordered list with incremented number
        e.preventDefault();
        const indent = orderedMatch[1];
        const nextNum = parseInt(orderedMatch[2]) + 1;
        const continuation = `\n${indent}${nextNum}. `;
        const newValue = value.substring(0, start) + continuation + value.substring(end);
        onChange(newValue);
        setTimeout(() => {
          target.selectionStart = target.selectionEnd = start + continuation.length;
        }, 0);
      }
    }
    
    // Escape to finish editing
    if (e.key === 'Escape') {
      onBlur();
    }
  };

  return (
    <textarea
      ref={textareaRef}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
      onKeyDown={handleKeyDown}
      placeholder={placeholder}
      className={`w-full bg-transparent resize-none focus:outline-none ${className}`}
      rows={1}
    />
  );
}

interface DocumentCanvasProps {
  zoomLevel?: number;
}

export default function DocumentCanvas({ zoomLevel = 100 }: DocumentCanvasProps) {
  const { 
    document, 
    selectedBlockId, 
    editingBlockId,
    setSelectedBlock, 
    setEditingBlockId,
    isEditing, 
    moveBlock,
    addBlock,
    updateBlock,
  } = useDocumentStore();
  
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [newBlockText, setNewBlockText] = useState('');
  const newBlockRef = useRef<HTMLTextAreaElement>(null);

  const generateId = () => `block_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  if (!document) {
    return (
      <div className="flex items-center justify-center h-full">
        <span className="text-gray-500">No document</span>
      </div>
    );
  }

  const handleDragStart = (e: React.DragEvent, index: number) => {
    if (!isEditing) return;
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(index));
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (!isEditing || draggedIndex === null) return;
    e.dataTransfer.dropEffect = 'move';
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (draggedIndex !== null && draggedIndex !== dropIndex) {
      moveBlock(draggedIndex, dropIndex);
    }
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  // Handle double-click to start inline editing
  const handleDoubleClick = (blockId: string, blockType: string) => {
    if (!isEditing) return;
    // Only allow inline editing for text-based blocks
    if (['text', 'heading', 'hidden_text'].includes(blockType)) {
      setEditingBlockId(blockId);
    }
  };

  // Handle inline content update
  const handleInlineUpdate = (blockId: string, content: string) => {
    const block = document.content.blocks.find(b => b.id === blockId);
    if (!block) return;
    
    if (block.type === 'text') {
      updateBlock(blockId, { ...block, content } as TextBlockType);
    } else if (block.type === 'heading') {
      updateBlock(blockId, { ...block, content } as HeadingBlockType);
    } else if (block.type === 'hidden_text') {
      updateBlock(blockId, { ...block, content } as HiddenTextBlockType);
    }
  };

  // Helper to check and handle list continuation
  const handleListContinuation = (
    e: React.KeyboardEvent<HTMLTextAreaElement>,
    text: string,
    setText: (value: string) => void
  ): boolean => {
    const target = e.target as HTMLTextAreaElement;
    const start = target.selectionStart;
    const end = target.selectionEnd;
    const textBeforeCursor = text.substring(0, start);
    const currentLineStart = textBeforeCursor.lastIndexOf('\n') + 1;
    const currentLine = textBeforeCursor.substring(currentLineStart);
    
    // Check for list patterns
    const unorderedMatch = currentLine.match(/^(\s*)([-*+])\s/);
    const orderedMatch = currentLine.match(/^(\s*)(\d+)\.\s/);
    const taskMatch = currentLine.match(/^(\s*)([-*+])\s\[([ x])\]\s/);
    
    // Check if the line is empty (just the marker)
    const isEmptyListItem = 
      (unorderedMatch && currentLine.trim() === unorderedMatch[2]) ||
      (orderedMatch && currentLine.trim() === `${orderedMatch[2]}.`) ||
      (taskMatch && currentLine.match(/^(\s*)([-*+])\s\[([ x])\]\s*$/));
    
    if (isEmptyListItem) {
      // Remove the empty list marker
      e.preventDefault();
      const newValue = text.substring(0, currentLineStart) + text.substring(start);
      setText(newValue);
      setTimeout(() => {
        target.selectionStart = target.selectionEnd = currentLineStart;
      }, 0);
      return true;
    } else if (taskMatch) {
      // Continue task list
      e.preventDefault();
      const indent = taskMatch[1];
      const marker = taskMatch[2];
      const continuation = `\n${indent}${marker} [ ] `;
      const newValue = text.substring(0, start) + continuation + text.substring(end);
      setText(newValue);
      setTimeout(() => {
        target.selectionStart = target.selectionEnd = start + continuation.length;
      }, 0);
      return true;
    } else if (unorderedMatch) {
      // Continue unordered list
      e.preventDefault();
      const indent = unorderedMatch[1];
      const marker = unorderedMatch[2];
      const continuation = `\n${indent}${marker} `;
      const newValue = text.substring(0, start) + continuation + text.substring(end);
      setText(newValue);
      setTimeout(() => {
        target.selectionStart = target.selectionEnd = start + continuation.length;
      }, 0);
      return true;
    } else if (orderedMatch) {
      // Continue ordered list with incremented number
      e.preventDefault();
      const indent = orderedMatch[1];
      const nextNum = parseInt(orderedMatch[2]) + 1;
      const continuation = `\n${indent}${nextNum}. `;
      const newValue = text.substring(0, start) + continuation + text.substring(end);
      setText(newValue);
      setTimeout(() => {
        target.selectionStart = target.selectionEnd = start + continuation.length;
      }, 0);
      return true;
    }
    
    return false;
  };

  // Submit the current text as a new block
  const submitNewBlock = () => {
    if (!newBlockText.trim()) return;
    
    // Check for markdown-like shortcuts (only for single-line content)
    let blockToAdd;
    const trimmedText = newBlockText.trim();
    const isSingleLine = !trimmedText.includes('\n');
    
    // Shortcuts only apply to single-line content
    if (isSingleLine && trimmedText.startsWith('# ')) {
      // Heading 1
      blockToAdd = { 
        id: generateId(), 
        type: 'heading' as const, 
        content: trimmedText.substring(2), 
        level: 1 as const 
      };
    } else if (isSingleLine && trimmedText.startsWith('## ')) {
      // Heading 2
      blockToAdd = { 
        id: generateId(), 
        type: 'heading' as const, 
        content: trimmedText.substring(3), 
        level: 2 as const 
      };
    } else if (isSingleLine && trimmedText.startsWith('### ')) {
      // Heading 3
      blockToAdd = { 
        id: generateId(), 
        type: 'heading' as const, 
        content: trimmedText.substring(4), 
        level: 3 as const 
      };
    } else if (isSingleLine && (trimmedText === '---' || trimmedText === '***')) {
      // Divider
      blockToAdd = { 
        id: generateId(), 
        type: 'divider' as const, 
        style: 'line' as const 
      };
    } else {
      // Regular text block - supports full markdown for multi-line content
      blockToAdd = { 
        id: generateId(), 
        type: 'text' as const, 
        content: newBlockText, 
        fontSize: 'normal' as const 
      };
    }
    
    addBlock(blockToAdd);
    setNewBlockText('');
    setSelectedBlock(blockToAdd.id);
  };

  // Handle creating new text block from the input area
  const handleNewBlockKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Ctrl+Enter or Cmd+Enter: Always submit immediately
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      submitNewBlock();
      return;
    }
    
    // Shift+Enter: Just insert a new line (default behavior)
    if (e.key === 'Enter' && e.shiftKey) {
      return; // Let default behavior happen
    }
    
    // Plain Enter: Try list continuation, otherwise submit
    if (e.key === 'Enter') {
      // First try list continuation
      if (handleListContinuation(e, newBlockText, setNewBlockText)) {
        return; // List continuation was handled
      }
      
      // Not in a list - submit the block
      e.preventDefault();
      submitNewBlock();
    }
  };

  // Auto-resize the new block textarea
  useEffect(() => {
    if (newBlockRef.current) {
      newBlockRef.current.style.height = 'auto';
      newBlockRef.current.style.height = `${Math.max(newBlockRef.current.scrollHeight, 24)}px`;
    }
  }, [newBlockText]);

  const renderBlockContent = (block: typeof document.content.blocks[0]) => {
    const isEditingThis = editingBlockId === block.id;
    
    // Render inline editor for text-based blocks when editing
    if (isEditingThis) {
      if (block.type === 'text') {
        const textBlock = block as TextBlockType;
        const sizeClasses = {
          small: 'text-sm',
          normal: 'text-base',
          large: 'text-lg',
        };
        return (
          <div className="py-2">
            <InlineEditor
              value={textBlock.content}
              onChange={(content) => handleInlineUpdate(block.id, content)}
              onBlur={() => setEditingBlockId(null)}
              placeholder="Type your text here... (supports **bold**, *italic*, `code`)"
              className={`${sizeClasses[textBlock.fontSize || 'normal']} text-gray-900 dark:text-gray-100 leading-relaxed font-mono`}
            />
          </div>
        );
      }
      
      if (block.type === 'heading') {
        const headingBlock = block as HeadingBlockType;
        const sizeClasses = {
          1: 'text-2xl font-bold',
          2: 'text-xl font-semibold',
          3: 'text-lg font-medium',
        };
        return (
          <div className="py-2">
            <InlineEditor
              value={headingBlock.content}
              onChange={(content) => handleInlineUpdate(block.id, content)}
              onBlur={() => setEditingBlockId(null)}
              placeholder="Heading text..."
              className={`${sizeClasses[headingBlock.level]} text-gray-900 dark:text-gray-100`}
            />
          </div>
        );
      }
      
      if (block.type === 'hidden_text') {
        const hiddenBlock = block as HiddenTextBlockType;
        return (
          <div className="py-2">
            <div className="px-3 py-2 bg-gray-50 dark:bg-gray-800/50 rounded border border-dashed border-gray-300 dark:border-gray-600">
              <InlineEditor
                value={hiddenBlock.content}
                onChange={(content) => handleInlineUpdate(block.id, content)}
                onBlur={() => setEditingBlockId(null)}
                placeholder="Hidden content (supports markdown)..."
                className="text-gray-600 dark:text-gray-400 text-sm"
              />
            </div>
          </div>
        );
      }
    }
    
    // Regular rendering
    switch (block.type) {
      case 'text': return <TextBlock block={block} />;
      case 'heading': return <HeadingBlock block={block} />;
      case 'divider': return <DividerBlock block={block} />;
      case 'mcq': return <MCQBlock block={block} />;
      case 'numerical': return <NumericalBlock block={block} />;
      case 'hidden_text': return <HiddenTextBlock block={block} />;
      case 'image': return <ImageBlock block={block} />;
      default: return null;
    }
  };

  const scale = zoomLevel / 100;
  
  return (
    <div className="page-container h-full overflow-auto">
      <div 
        className="page"
        style={{
          transform: `scale(${scale})`,
          transformOrigin: 'top center',
          // Adjust container size to account for scaling
          width: `${100 / scale}%`,
          maxWidth: `${800 / scale}px`,
        }}
      >
        {/* Title */}
        <div className="mb-6 pb-4 border-b border-gray-200 dark:border-gray-700">
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
            {document.meta.title || 'Untitled Document'}
          </h1>
        </div>

        {/* Blocks */}
        <div className="space-y-1">
          {document.content.blocks.length === 0 && !isEditing ? (
            <div className="text-center py-12">
              <FileText className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Empty document
              </p>
            </div>
          ) : (
            document.content.blocks.map((block, index) => {
              const isSelected = selectedBlockId === block.id;
              const isDragging = draggedIndex === index;
              const isDragOver = dragOverIndex === index;
              const isEditingThis = editingBlockId === block.id;

              return (
                <div
                  key={block.id}
                  className={`group relative ${isDragging ? 'opacity-30' : ''}`}
                  draggable={isEditing && !isEditingThis}
                  onDragStart={(e) => handleDragStart(e, index)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDragLeave={() => setDragOverIndex(null)}
                  onDrop={(e) => handleDrop(e, index)}
                  onDragEnd={() => { setDraggedIndex(null); setDragOverIndex(null); }}
                >
                  {/* Drop indicator */}
                  {isDragOver && draggedIndex !== null && draggedIndex !== index && (
                    <div className="absolute -top-0.5 left-0 right-0 h-1 bg-blue-500 rounded" />
                  )}
                  
                  <div
                    className={`relative rounded-md ${
                      isEditing
                        ? isSelected
                          ? 'bg-blue-50 dark:bg-blue-900/20 ring-1 ring-blue-400 dark:ring-blue-600'
                          : 'hover:bg-gray-100 dark:hover:bg-gray-800/50 cursor-pointer'
                        : ''
                    }`}
                    onClick={() => isEditing && setSelectedBlock(block.id)}
                    onDoubleClick={() => handleDoubleClick(block.id, block.type)}
                  >
                    {/* Controls */}
                    {isEditing && !isEditingThis && (
                      <div className={`absolute -left-7 top-2 flex flex-col items-center gap-0.5 ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                        <button
                          onClick={(e) => { e.stopPropagation(); if (index > 0) moveBlock(index, index - 1); }}
                          disabled={index === 0}
                          className="p-0.5 text-gray-400 hover:text-gray-600 disabled:opacity-30"
                        >
                          <ChevronUp className="w-4 h-4" />
                        </button>
                        <div className="cursor-grab active:cursor-grabbing p-0.5 text-gray-400 hover:text-gray-600">
                          <GripVertical className="w-4 h-4" />
                        </div>
                        <button
                          onClick={(e) => { e.stopPropagation(); if (index < document.content.blocks.length - 1) moveBlock(index, index + 1); }}
                          disabled={index === document.content.blocks.length - 1}
                          className="p-0.5 text-gray-400 hover:text-gray-600 disabled:opacity-30"
                        >
                          <ChevronDown className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                    
                    <div className="px-2">
                      {renderBlockContent(block)}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* New Block Input Area - Only show in edit mode */}
        {isEditing && (
          <div className="mt-4 group">
            <div className="flex items-start gap-2 px-2 py-3 rounded-md border border-dashed border-gray-300 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500 transition-colors bg-gray-50/50 dark:bg-gray-800/30">
              <Plus className="w-4 h-4 text-gray-400 mt-1 flex-shrink-0" />
              <textarea
                ref={newBlockRef}
                value={newBlockText}
                onChange={(e) => setNewBlockText(e.target.value)}
                onKeyDown={handleNewBlockKeyDown}
                placeholder="Type here... (Shift+Enter for new line, # heading, --- divider, or markdown text)"
                className="flex-1 bg-transparent resize-none focus:outline-none text-gray-700 dark:text-gray-300 placeholder-gray-400 dark:placeholder-gray-500 text-sm leading-relaxed"
                rows={1}
              />
            </div>
            <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1 ml-6">
              <kbd className="px-1 py-0.5 bg-gray-200 dark:bg-gray-700 rounded text-[9px]">Enter</kbd> add/continue list • 
              <kbd className="px-1 py-0.5 bg-gray-200 dark:bg-gray-700 rounded text-[9px] ml-1">Ctrl+Enter</kbd> submit • 
              Lists auto-continue: <code className="text-[9px]">-</code> <code className="text-[9px]">1.</code> <code className="text-[9px]">- [ ]</code>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
