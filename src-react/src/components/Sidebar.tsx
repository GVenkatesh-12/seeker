import { useState, useEffect } from 'react';
import { useDocumentStore } from '../store/documentStore';
import { Block, MCQBlock, NumericalBlock, TextBlock, ImageBlock, HiddenTextBlock, HeadingBlock, DividerBlock } from '../types/seek';
import { open } from '@tauri-apps/plugin-dialog';
import { readFile } from '@tauri-apps/plugin-fs';
import { Save, Trash2, ImagePlus, X, ClipboardPaste } from 'lucide-react';
import MarkdownInput from './MarkdownInput';

export default function Sidebar() {
  const { document, selectedBlockId, updateBlock, deleteBlock, setSelectedBlock } = useDocumentStore();
  const [localBlock, setLocalBlock] = useState<Block | null>(null);
  const [initialBlockJson, setInitialBlockJson] = useState<string>('');
  const [waitingForPaste, setWaitingForPaste] = useState(false);

  // Get current block from document
  const currentBlock = selectedBlockId && document 
    ? document.content.blocks.find(b => b.id === selectedBlockId) 
    : null;

  // Reset local block when selectedBlockId changes
  useEffect(() => {
    if (currentBlock) {
      const json = JSON.stringify(currentBlock);
      setLocalBlock(JSON.parse(json));
      setInitialBlockJson(json);
    } else {
      setLocalBlock(null);
      setInitialBlockJson('');
    }
  }, [selectedBlockId]); // Only depend on selectedBlockId

  // Sync from document when current block changes externally (e.g., inline editing)
  useEffect(() => {
    if (currentBlock && localBlock && currentBlock.id === localBlock.id) {
      const currentJson = JSON.stringify(currentBlock);
      const localJson = JSON.stringify(localBlock);
      // Only sync if local hasn't changed from initial (no pending edits in sidebar)
      if (localJson === initialBlockJson && currentJson !== initialBlockJson) {
        setLocalBlock(JSON.parse(currentJson));
        setInitialBlockJson(currentJson);
      }
    }
  }, [currentBlock]);

  const hasChanges = localBlock ? JSON.stringify(localBlock) !== initialBlockJson : false;

  // Global paste handler for image blocks
  useEffect(() => {
    if (!waitingForPaste || !localBlock || localBlock.type !== 'image') return;
    
    const handleGlobalPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.type.startsWith('image/')) {
          e.preventDefault();
          e.stopPropagation();
          const blob = item.getAsFile();
          if (blob) {
            const reader = new FileReader();
            reader.onload = () => {
              const base64 = reader.result as string;
              setLocalBlock({ ...localBlock, src: base64 } as ImageBlock);
              setWaitingForPaste(false);
            };
            reader.readAsDataURL(blob);
          }
          return;
        }
      }
      // No image found
      setWaitingForPaste(false);
      alert('No image found in clipboard. Copy an image first!');
    };
    
    window.addEventListener('paste', handleGlobalPaste);
    
    // Auto-cancel after 10 seconds
    const timeout = setTimeout(() => setWaitingForPaste(false), 10000);
    
    return () => {
      window.removeEventListener('paste', handleGlobalPaste);
      clearTimeout(timeout);
    };
  }, [waitingForPaste, localBlock]);

  if (!localBlock) {
    return (
      <div className="w-56 h-full bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-700 flex items-center justify-center">
        <p className="text-xs text-gray-500 dark:text-gray-400 text-center">Select a block</p>
      </div>
    );
  }

  const handleSave = () => {
    if (localBlock && selectedBlockId) {
      updateBlock(selectedBlockId, localBlock);
      setInitialBlockJson(JSON.stringify(localBlock));
    }
  };

  const handleDelete = () => {
    if (selectedBlockId) {
      deleteBlock(selectedBlockId);
      setSelectedBlock(null);
    }
  };

  const inputClass = "w-full px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:border-blue-400 placeholder-gray-400 dark:placeholder-gray-500";
  const labelClass = "block text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase mb-0.5";
  const selectClass = "w-full px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:border-blue-400";

  const renderEditor = () => {
    switch (localBlock.type) {
      case 'text':
        const textBlock = localBlock as TextBlock;
        return (
          <div className="space-y-2">
            <MarkdownInput
              label="Content"
              value={textBlock.content}
              onChange={(value) => setLocalBlock({ ...textBlock, content: value })}
              placeholder="Enter your text content (supports markdown)..."
              rows={5}
            />
            <div>
              <label className={labelClass}>Font Size</label>
              <select
                value={textBlock.fontSize || 'normal'}
                onChange={(e) => setLocalBlock({ ...textBlock, fontSize: e.target.value as 'small' | 'normal' | 'large' })}
                className={selectClass}
              >
                <option value="small">Small</option>
                <option value="normal">Normal</option>
                <option value="large">Large</option>
              </select>
            </div>
          </div>
        );

      case 'heading':
        const heading = localBlock as HeadingBlock;
        return (
          <div className="space-y-2">
            <div>
              <label className={labelClass}>Heading Text</label>
              <input
                value={heading.content}
                onChange={(e) => setLocalBlock({ ...heading, content: e.target.value })}
                className={inputClass}
                placeholder="Enter heading..."
              />
            </div>
            <div>
              <label className={labelClass}>Level</label>
              <select
                value={heading.level}
                onChange={(e) => setLocalBlock({ ...heading, level: Number(e.target.value) as 1 | 2 | 3 })}
                className={selectClass}
              >
                <option value={1}>H1 - Large</option>
                <option value={2}>H2 - Medium</option>
                <option value={3}>H3 - Small</option>
              </select>
            </div>
          </div>
        );

      case 'divider':
        const divider = localBlock as DividerBlock;
        return (
          <div>
            <label className={labelClass}>Style</label>
            <select
              value={divider.style || 'line'}
              onChange={(e) => setLocalBlock({ ...divider, style: e.target.value as 'line' | 'dots' | 'space' })}
              className={selectClass}
            >
              <option value="line">Line</option>
              <option value="dots">Dots</option>
              <option value="space">Space</option>
            </select>
          </div>
        );

      case 'mcq':
        const mcq = localBlock as MCQBlock;
        return (
          <div className="space-y-2">
            <MarkdownInput
              label="Question"
              value={mcq.prompt}
              onChange={(value) => setLocalBlock({ ...mcq, prompt: value })}
              placeholder="Enter your question..."
              rows={2}
            />
            <div>
              <label className={labelClass}>Options</label>
              {mcq.options.map((opt, i) => (
                <div key={i} className="flex items-center gap-1 mb-1">
                  <button
                    type="button"
                    onClick={() => setLocalBlock({ ...mcq, correct: i })}
                    className={`w-4 h-4 rounded-full border text-[10px] flex-shrink-0 flex items-center justify-center ${i === mcq.correct ? 'bg-green-500 border-green-500 text-white' : 'border-gray-300 dark:border-gray-600 text-gray-400'}`}
                  >
                    {i === mcq.correct && '✓'}
                  </button>
                  <input
                    value={opt}
                    onChange={(e) => {
                      const opts = [...mcq.options];
                      opts[i] = e.target.value;
                      setLocalBlock({ ...mcq, options: opts });
                    }}
                    className={inputClass}
                    placeholder={`Option ${i + 1}`}
                  />
                </div>
              ))}
            </div>
            <MarkdownInput
              label="Hint"
              value={mcq.hint || ''}
              onChange={(value) => setLocalBlock({ ...mcq, hint: value || undefined })}
              placeholder="Optional hint..."
              rows={2}
            />
            <MarkdownInput
              label="Explanation"
              value={mcq.explanation || ''}
              onChange={(value) => setLocalBlock({ ...mcq, explanation: value || undefined })}
              placeholder="Optional explanation..."
              rows={2}
            />
          </div>
        );

      case 'numerical':
        const num = localBlock as NumericalBlock;
        return (
          <div className="space-y-2">
            <MarkdownInput
              label="Question"
              value={num.prompt}
              onChange={(value) => setLocalBlock({ ...num, prompt: value })}
              placeholder="Enter your question..."
              rows={2}
            />
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className={labelClass}>Answer</label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={num.answer === 0 ? '' : num.answer}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === '' || val === '-') {
                      setLocalBlock({ ...num, answer: 0 });
                    } else {
                      const parsed = parseFloat(val);
                      if (!isNaN(parsed)) {
                        setLocalBlock({ ...num, answer: parsed });
                      }
                    }
                  }}
                  className={inputClass}
                  placeholder="Enter answer"
                />
              </div>
              <div>
                <label className={labelClass}>Tolerance</label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={num.tolerance === 0.01 ? '' : num.tolerance}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === '') {
                      setLocalBlock({ ...num, tolerance: 0.01 });
                    } else {
                      const parsed = parseFloat(val);
                      if (!isNaN(parsed)) {
                        setLocalBlock({ ...num, tolerance: parsed });
                      }
                    }
                  }}
                  className={inputClass}
                  placeholder="0.01"
                />
              </div>
            </div>
            <MarkdownInput
              label="Hint"
              value={num.hint || ''}
              onChange={(value) => setLocalBlock({ ...num, hint: value || undefined })}
              placeholder="Optional hint..."
              rows={2}
            />
            <MarkdownInput
              label="Explanation"
              value={num.explanation || ''}
              onChange={(value) => setLocalBlock({ ...num, explanation: value || undefined })}
              placeholder="Optional explanation..."
              rows={2}
            />
          </div>
        );

      case 'image':
        const img = localBlock as ImageBlock;
        const pickImage = async () => {
          try {
            const selected = await open({ multiple: false, filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'gif', 'webp'] }] });
            if (selected && typeof selected === 'string') {
              const data = await readFile(selected);
              const arr = new Uint8Array(data);
              let bin = '';
              for (let i = 0; i < arr.length; i += 8192) {
                bin += String.fromCharCode.apply(null, Array.from(arr.slice(i, i + 8192)));
              }
              const ext = selected.split('.').pop()?.toLowerCase() || 'png';
              const mime = ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : ext === 'png' ? 'image/png' : ext === 'gif' ? 'image/gif' : 'image/webp';
              setLocalBlock({ ...img, src: `data:${mime};base64,${btoa(bin)}` });
            }
          } catch (err) {
            console.error('Image pick failed:', err);
          }
        };
        
        const startPasteMode = () => {
          setWaitingForPaste(true);
        };
        
        return (
          <div className="space-y-2">
            <div>
              <label className={labelClass}>Image</label>
              {img.src && (
                <div className="relative mb-1">
                  <img src={img.src} alt="" className="w-full h-20 object-contain rounded bg-gray-100 dark:bg-gray-800" />
                  <button onClick={() => setLocalBlock({ ...img, src: '' })} className="absolute top-0.5 right-0.5 p-0.5 bg-white dark:bg-gray-700 rounded-full shadow">
                    <X className="w-3 h-3 text-gray-500" />
                  </button>
                </div>
              )}
              <div className="flex gap-1">
                <button onClick={pickImage} className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 bg-blue-600 text-white text-xs rounded hover:bg-blue-700">
                  <ImagePlus className="w-3 h-3" /> {img.src ? 'Change' : 'Select'}
                </button>
                <button 
                  onClick={startPasteMode} 
                  className={`flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-white text-xs rounded transition-colors ${
                    waitingForPaste 
                      ? 'bg-amber-500 animate-pulse' 
                      : 'bg-green-600 hover:bg-green-700'
                  }`} 
                  title="Click then press Ctrl+V to paste image"
                >
                  <ClipboardPaste className="w-3 h-3" /> {waitingForPaste ? 'Ctrl+V now!' : 'Paste'}
                </button>
              </div>
              {waitingForPaste && (
                <p className="text-[10px] text-amber-600 dark:text-amber-400 mt-1 text-center animate-pulse">
                  Press Ctrl+V to paste image from clipboard
                </p>
              )}
            </div>
            <div>
              <label className={labelClass}>Size</label>
              <select
                value={img.size || 'medium'}
                onChange={(e) => setLocalBlock({ ...img, size: e.target.value as ImageBlock['size'] })}
                className={selectClass}
              >
                <option value="original">Original</option>
                <option value="small">Small</option>
                <option value="medium">Medium</option>
                <option value="large">Large</option>
                <option value="custom">Custom</option>
              </select>
            </div>
            {img.size === 'custom' && (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={labelClass}>Width (px)</label>
                  <input
                    type="number"
                    value={img.width || ''}
                    onChange={(e) => setLocalBlock({ ...img, width: e.target.value ? parseInt(e.target.value) : undefined })}
                    className={inputClass}
                    placeholder="Auto"
                  />
                </div>
                <div>
                  <label className={labelClass}>Height (px)</label>
                  <input
                    type="number"
                    value={img.height || ''}
                    onChange={(e) => setLocalBlock({ ...img, height: e.target.value ? parseInt(e.target.value) : undefined })}
                    className={inputClass}
                    placeholder="Auto"
                  />
                </div>
              </div>
            )}
            <div>
              <label className={labelClass}>Position</label>
              <select
                value={img.position || 'center'}
                onChange={(e) => setLocalBlock({ ...img, position: e.target.value as ImageBlock['position'] })}
                className={selectClass}
              >
                <option value="left">Left</option>
                <option value="center">Center</option>
                <option value="right">Right</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Caption</label>
              <input
                value={img.caption || ''}
                onChange={(e) => setLocalBlock({ ...img, caption: e.target.value || undefined })}
                className={inputClass}
                placeholder="Image caption..."
              />
            </div>
          </div>
        );

      case 'hidden_text':
        const hidden = localBlock as HiddenTextBlock;
        return (
          <MarkdownInput
            label="Hidden Content"
            value={hidden.content}
            onChange={(value) => setLocalBlock({ ...hidden, content: value })}
            placeholder="Content to hide (supports markdown)..."
            rows={4}
          />
        );

      default:
        return <p className="text-xs text-gray-500">No editor available</p>;
    }
  };

  return (
    <div className="w-56 h-full bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-700 flex flex-col">
      {/* Fixed Header */}
      <div className="flex-shrink-0 p-2 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <span className="text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase">{localBlock.type.replace('_', ' ')}</span>
        <button onClick={() => setSelectedBlock(null)} className="p-0.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded">
          <X className="w-3.5 h-3.5 text-gray-400" />
        </button>
      </div>
      
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-2 min-h-0">
        {renderEditor()}
      </div>
      
      {/* Fixed Footer */}
      <div className="flex-shrink-0 p-2 border-t border-gray-200 dark:border-gray-700 flex gap-1 bg-white dark:bg-gray-900">
        <button
          onClick={handleSave}
          disabled={!hasChanges}
          className={`flex-1 flex items-center justify-center gap-1 px-2 py-1 text-xs rounded ${hasChanges ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-not-allowed'}`}
        >
          <Save className="w-3 h-3" /> Save
        </button>
        <button onClick={handleDelete} className="p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded" title="Delete">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
