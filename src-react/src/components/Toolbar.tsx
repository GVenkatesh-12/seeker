import { useDocumentStore } from '../store/documentStore';
import { TextBlock, HeadingBlock, DividerBlock, MCQBlock, NumericalBlock, HiddenTextBlock, ImageBlock } from '../types/seek';
import {
  Type,
  Heading1,
  Minus,
  CircleDot,
  Hash,
  EyeOff,
  Image,
} from 'lucide-react';

export default function Toolbar() {
  const { addBlock, setSelectedBlock, setEditingBlockId } = useDocumentStore();

  const generateId = () => `block_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  const tools = [
    {
      icon: Type,
      label: 'Text',
      description: 'Add text with markdown support',
      onClick: () => {
        const block: TextBlock = { id: generateId(), type: 'text', content: '', fontSize: 'normal' };
        addBlock(block);
        setSelectedBlock(block.id);
        // Start editing immediately
        setEditingBlockId(block.id);
      }
    },
    {
      icon: Heading1,
      label: 'Heading',
      description: 'Add a heading',
      onClick: () => {
        const block: HeadingBlock = { id: generateId(), type: 'heading', content: '', level: 1 };
        addBlock(block);
        setSelectedBlock(block.id);
        setEditingBlockId(block.id);
      }
    },
    {
      icon: Minus,
      label: 'Divider',
      description: 'Add a divider line',
      onClick: () => {
        const block: DividerBlock = { id: generateId(), type: 'divider', style: 'line' };
        addBlock(block);
      }
    },
    {
      icon: Image,
      label: 'Image',
      description: 'Add an image',
      onClick: () => {
        const block: ImageBlock = { id: generateId(), type: 'image', src: '', size: 'medium', position: 'center' };
        addBlock(block);
        setSelectedBlock(block.id);
      }
    },
    {
      icon: CircleDot,
      label: 'MCQ',
      description: 'Multiple choice question',
      onClick: () => {
        const block: MCQBlock = { id: generateId(), type: 'mcq', prompt: '', options: ['', '', '', ''], correct: 0 };
        addBlock(block);
        setSelectedBlock(block.id);
      }
    },
    {
      icon: Hash,
      label: 'Numerical',
      description: 'Numerical answer question',
      onClick: () => {
        const block: NumericalBlock = { id: generateId(), type: 'numerical', prompt: '', answer: 0, tolerance: 0.01 };
        addBlock(block);
        setSelectedBlock(block.id);
      }
    },
    {
      icon: EyeOff,
      label: 'Hidden',
      description: 'Hidden/revealable content',
      onClick: () => {
        const block: HiddenTextBlock = { id: generateId(), type: 'hidden_text', content: '' };
        addBlock(block);
        setSelectedBlock(block.id);
        setEditingBlockId(block.id);
      }
    },
  ];

  return (
    <div className="w-12 h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 flex flex-col py-1">
      {/* Block Tools */}
      {tools.map((tool) => (
        <button
          key={tool.label}
          onClick={tool.onClick}
          className="mx-1 my-0.5 p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors group relative"
          title={tool.label}
        >
          <tool.icon className="w-4 h-4 text-gray-600 dark:text-gray-400" />
        </button>
      ))}
      
      {/* Hint at bottom */}
      <div className="mt-auto mx-1 p-2 text-center border-t border-gray-200 dark:border-gray-700">
        <span className="text-[9px] text-gray-400 dark:text-gray-500 leading-tight block">
          Click block or type in canvas
        </span>
      </div>
    </div>
  );
}
