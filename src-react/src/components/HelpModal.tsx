import { X, Type, Heading1, Minus, Image, CircleDot, Hash, EyeOff, Keyboard, Mouse, Lightbulb } from 'lucide-react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function HelpModal({ isOpen, onClose }: HelpModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
      <div 
        className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[85vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">User Guide</h2>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full text-gray-500 dark:text-gray-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
          {/* Introduction */}
          <section>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2 flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-amber-500" />
              Welcome to SEEKER
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              SEEKER is a powerful document editor for creating interactive learning materials. 
              You can add various types of content blocks, including text with markdown support, 
              images, multiple choice questions, and more.
            </p>
          </section>

          {/* Block Types */}
          <section>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">Block Types</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <Type className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-gray-100">Text</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Rich text with markdown support (bold, italic, code, links)</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <Heading1 className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-gray-100">Heading</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Section headings (H1, H2, H3)</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <Minus className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-gray-100">Divider</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Visual separator between sections</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <Image className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-gray-100">Image</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Add images from file or clipboard</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <CircleDot className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-gray-100">MCQ</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Multiple choice question with hints</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <Hash className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-gray-100">Numerical</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Numerical answer question with tolerance</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg col-span-2">
                <EyeOff className="w-5 h-5 text-purple-500 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-gray-100">Hidden Text</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Content that readers can reveal on demand (great for answers/solutions)</p>
                </div>
              </div>
            </div>
          </section>

          {/* Keyboard Shortcuts */}
          <section>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
              <Keyboard className="w-5 h-5" />
              Keyboard Shortcuts
            </h3>
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Save</span>
                  <kbd className="px-2 py-0.5 bg-gray-200 dark:bg-gray-600 rounded text-xs font-mono">Ctrl+S</kbd>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Open</span>
                  <kbd className="px-2 py-0.5 bg-gray-200 dark:bg-gray-600 rounded text-xs font-mono">Ctrl+O</kbd>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">New</span>
                  <kbd className="px-2 py-0.5 bg-gray-200 dark:bg-gray-600 rounded text-xs font-mono">Ctrl+N</kbd>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Undo</span>
                  <kbd className="px-2 py-0.5 bg-gray-200 dark:bg-gray-600 rounded text-xs font-mono">Ctrl+Z</kbd>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Redo</span>
                  <kbd className="px-2 py-0.5 bg-gray-200 dark:bg-gray-600 rounded text-xs font-mono">Ctrl+Y</kbd>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Delete Block</span>
                  <kbd className="px-2 py-0.5 bg-gray-200 dark:bg-gray-600 rounded text-xs font-mono">Delete</kbd>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Zoom In</span>
                  <kbd className="px-2 py-0.5 bg-gray-200 dark:bg-gray-600 rounded text-xs font-mono">Ctrl++</kbd>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Zoom Out</span>
                  <kbd className="px-2 py-0.5 bg-gray-200 dark:bg-gray-600 rounded text-xs font-mono">Ctrl+-</kbd>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Reset Zoom</span>
                  <kbd className="px-2 py-0.5 bg-gray-200 dark:bg-gray-600 rounded text-xs font-mono">Ctrl+0</kbd>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Deselect</span>
                  <kbd className="px-2 py-0.5 bg-gray-200 dark:bg-gray-600 rounded text-xs font-mono">Escape</kbd>
                </div>
              </div>
            </div>
          </section>

          {/* Quick Tips */}
          <section>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
              <Mouse className="w-5 h-5" />
              Quick Tips
            </h3>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <li className="flex items-start gap-2">
                <span className="text-blue-500 font-bold">•</span>
                <span><strong>Double-click</strong> on text, heading, or hidden text blocks to edit inline</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 font-bold">•</span>
                <span><strong>Type in the input area</strong> at the bottom of the canvas to quickly add content</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 font-bold">•</span>
                <span>Use <code className="px-1 bg-gray-200 dark:bg-gray-700 rounded"># </code> for headings, <code className="px-1 bg-gray-200 dark:bg-gray-700 rounded">---</code> for dividers</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 font-bold">•</span>
                <span><strong>Drag blocks</strong> using the grip handle to reorder them</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 font-bold">•</span>
                <span><strong>Paste images</strong> from clipboard: Click "Paste" button then press Ctrl+V</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 font-bold">•</span>
                <span><strong>Ctrl+Scroll</strong> to zoom the canvas</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 font-bold">•</span>
                <span>All text fields support <strong>Markdown</strong>: **bold**, *italic*, `code`, [links](url)</span>
              </li>
            </ul>
          </section>

          {/* Markdown Reference */}
          <section>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">Markdown Quick Reference</h3>
            
            {/* Basic Formatting */}
            <div className="mb-4">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Basic Formatting</h4>
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 text-sm font-mono">
                <div className="grid grid-cols-2 gap-x-6 gap-y-1">
                  <span className="text-gray-600 dark:text-gray-400">**bold**</span>
                  <span className="font-bold text-gray-900 dark:text-gray-100">bold</span>
                  <span className="text-gray-600 dark:text-gray-400">*italic*</span>
                  <span className="italic text-gray-900 dark:text-gray-100">italic</span>
                  <span className="text-gray-600 dark:text-gray-400">***bold italic***</span>
                  <span className="font-bold italic text-gray-900 dark:text-gray-100">bold italic</span>
                  <span className="text-gray-600 dark:text-gray-400">~~strikethrough~~</span>
                  <span className="line-through text-gray-500">strikethrough</span>
                  <span className="text-gray-600 dark:text-gray-400">`inline code`</span>
                  <span className="text-gray-900 dark:text-gray-100"><code className="px-1 bg-gray-200 dark:bg-gray-600 rounded text-pink-600 dark:text-pink-400">code</code></span>
                </div>
              </div>
            </div>

            {/* Links & Images */}
            <div className="mb-4">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Links & Images</h4>
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 text-sm font-mono">
                <div className="grid grid-cols-2 gap-x-6 gap-y-1">
                  <span className="text-gray-600 dark:text-gray-400">[link text](url)</span>
                  <span className="text-blue-500 underline">link text</span>
                  <span className="text-gray-600 dark:text-gray-400">![alt](image.png)</span>
                  <span className="text-gray-500 dark:text-gray-400 text-xs">Embeds image</span>
                </div>
              </div>
            </div>

            {/* Headings */}
            <div className="mb-4">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Headings</h4>
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 text-sm font-mono">
                <div className="grid grid-cols-2 gap-x-6 gap-y-1">
                  <span className="text-gray-600 dark:text-gray-400"># Heading 1</span>
                  <span className="text-xl font-bold text-gray-900 dark:text-gray-100">Heading 1</span>
                  <span className="text-gray-600 dark:text-gray-400">## Heading 2</span>
                  <span className="text-lg font-semibold text-gray-900 dark:text-gray-100">Heading 2</span>
                  <span className="text-gray-600 dark:text-gray-400">### Heading 3</span>
                  <span className="font-medium text-gray-900 dark:text-gray-100">Heading 3</span>
                </div>
              </div>
            </div>

            {/* Lists */}
            <div className="mb-4">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Lists</h4>
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 text-sm font-mono">
                <div className="grid grid-cols-2 gap-x-6 gap-y-1">
                  <span className="text-gray-600 dark:text-gray-400">- item or * item</span>
                  <span className="text-gray-900 dark:text-gray-100">• Bullet list</span>
                  <span className="text-gray-600 dark:text-gray-400">1. item</span>
                  <span className="text-gray-900 dark:text-gray-100">1. Numbered list</span>
                  <span className="text-gray-600 dark:text-gray-400">- [ ] task</span>
                  <span className="text-gray-900 dark:text-gray-100">☐ Unchecked task</span>
                  <span className="text-gray-600 dark:text-gray-400">- [x] done</span>
                  <span className="text-gray-900 dark:text-gray-100">☑ Checked task</span>
                </div>
              </div>
            </div>

            {/* Quotes & Code */}
            <div className="mb-4">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Quotes & Code Blocks</h4>
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 text-sm font-mono">
                <div className="space-y-2">
                  <div className="flex gap-4">
                    <span className="text-gray-600 dark:text-gray-400">&gt; quote text</span>
                    <span className="text-gray-700 dark:text-gray-300 border-l-2 border-blue-500 pl-2 italic">quote text</span>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400 block">```python</span>
                    <span className="text-gray-600 dark:text-gray-400 block">code here</span>
                    <span className="text-gray-600 dark:text-gray-400 block">```</span>
                    <span className="text-xs text-gray-500 mt-1 block">Syntax highlighted code (python, js, rust, etc.)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Tables */}
            <div className="mb-4">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Tables</h4>
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 text-sm font-mono">
                <pre className="text-gray-600 dark:text-gray-400 text-xs">
{`| Header 1 | Header 2 |
|----------|----------|
| Cell 1   | Cell 2   |`}
                </pre>
              </div>
            </div>

            {/* Math (LaTeX) */}
            <div className="mb-4">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Math (LaTeX)</h4>
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 text-sm font-mono">
                <div className="grid grid-cols-2 gap-x-6 gap-y-1">
                  <span className="text-gray-600 dark:text-gray-400">$E = mc^2$</span>
                  <span className="text-gray-900 dark:text-gray-100">Inline math</span>
                  <span className="text-gray-600 dark:text-gray-400">$$\sum_&#123;i=1&#125;^n$$</span>
                  <span className="text-gray-900 dark:text-gray-100">Block math</span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                  Supports full LaTeX math: fractions, integrals, Greek letters, matrices, etc.
                </p>
              </div>
            </div>

            {/* Other */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Other</h4>
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 text-sm font-mono">
                <div className="grid grid-cols-2 gap-x-6 gap-y-1">
                  <span className="text-gray-600 dark:text-gray-400">--- or ***</span>
                  <span className="text-gray-500">Horizontal rule</span>
                  <span className="text-gray-600 dark:text-gray-400">H~2~O</span>
                  <span className="text-gray-900 dark:text-gray-100">H<sub>2</sub>O (subscript)</span>
                  <span className="text-gray-600 dark:text-gray-400">X^2^</span>
                  <span className="text-gray-900 dark:text-gray-100">X<sup>2</sup> (superscript)</span>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
          <p className="text-xs text-center text-gray-500 dark:text-gray-400">
            Press <kbd className="px-1.5 py-0.5 bg-gray-200 dark:bg-gray-700 rounded text-[10px]">?</kbd> anytime to open this guide
          </p>
        </div>
      </div>
    </div>
  );
}
