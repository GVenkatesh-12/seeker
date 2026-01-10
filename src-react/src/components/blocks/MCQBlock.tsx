import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { MCQBlock as MCQBlockType } from '../../types/seek';
import { useDocumentStore } from '../../store/documentStore';
import { Lightbulb, BookOpen, ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';

interface MCQBlockProps {
  block: MCQBlockType;
}

export default function MCQBlock({ block }: MCQBlockProps) {
  const { updateBlockState, resetBlockState, document } = useDocumentStore();
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  const blockState = document?.state.blockStates[block.id];
  const effectiveAnswer = (blockState?.answer as number | undefined) ?? selectedOption;
  const isAnswered = effectiveAnswer !== null && effectiveAnswer !== undefined;

  // Sync the answer from blockState - also reset when blockState is cleared
  useEffect(() => {
    if (blockState?.answer !== undefined && blockState?.answer !== null) {
      setSelectedOption(blockState.answer as number);
    } else if (!blockState) {
      // Reset local state when blockState is cleared (e.g., full reset)
      setSelectedOption(null);
      setShowHint(false);
      setShowExplanation(false);
    }
  }, [blockState]);

  const handleOptionClick = (e: React.MouseEvent, index: number) => {
    e.stopPropagation();
    if (isAnswered) return;
    setSelectedOption(index);
    updateBlockState(block.id, { answer: index });
  };

  const toggleHint = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowHint(prev => {
      const newState = !prev;
      if (newState && !blockState?.hintUsed) {
        updateBlockState(block.id, { hintUsed: true });
      }
      return newState;
    });
  };

  const toggleExplanation = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowExplanation(prev => {
      const newState = !prev;
      if (newState && !blockState?.explanationShown) {
        updateBlockState(block.id, { explanationShown: true });
      }
      return newState;
    });
  };

  const handleRetry = (e: React.MouseEvent) => {
    e.stopPropagation();
    resetBlockState(block.id);
    setSelectedOption(null);
    setShowHint(false);
    setShowExplanation(false);
  };

  const labels = ['A', 'B', 'C', 'D', 'E', 'F'];

  return (
    <div className="py-2 space-y-3">
      {block.prompt && (
        <div className="text-gray-800 dark:text-gray-200 markdown-preview">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{block.prompt}</ReactMarkdown>
        </div>
      )}
      
      <div className="space-y-1.5">
        {block.options.map((option, index) => {
          if (!option) return null;
          const isSelected = selectedOption === index;
          const isCorrect = index === block.correct;
          
          let style = 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 bg-white dark:bg-gray-800';
          if (isAnswered) {
            if (isCorrect) {
              style = 'border-green-500 bg-green-50 dark:bg-green-900/30';
            } else if (isSelected) {
              style = 'border-red-500 bg-red-50 dark:bg-red-900/30';
            } else {
              style = 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 opacity-50';
            }
          } else if (isSelected) {
            style = 'border-blue-500 bg-blue-50 dark:bg-blue-900/30';
          }

          return (
            <button
              key={index}
              onClick={(e) => handleOptionClick(e, index)}
              disabled={isAnswered}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded border text-left transition-colors ${style} ${isAnswered ? 'cursor-default' : 'cursor-pointer'}`}
            >
              <span className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs font-medium ${
                isAnswered && isCorrect ? 'border-green-500 text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/50' :
                isAnswered && isSelected ? 'border-red-500 text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/50' :
                isSelected ? 'border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/50' :
                'border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400'
              }`}>
                {labels[index]}
              </span>
              <span className="text-sm text-gray-700 dark:text-gray-300">{option}</span>
            </button>
          );
        })}
      </div>

      {/* Actions */}
      {(block.hint || block.explanation || isAnswered) && (
        <div className="flex gap-2 pt-1">
          {block.hint && (
            <button
              onClick={toggleHint}
              className="flex items-center gap-1 px-2 py-1 text-xs text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/30 rounded"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              Hint
              {showHint ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          )}
          {block.explanation && (
            <button
              onClick={toggleExplanation}
              className="flex items-center gap-1 px-2 py-1 text-xs text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Explanation
              {showExplanation ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          )}
          {isAnswered && (
            <button
              onClick={handleRetry}
              className="flex items-center gap-1 px-2 py-1 text-xs text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded ml-auto"
              title="Try again"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Retry
            </button>
          )}
        </div>
      )}

      {showHint && block.hint && (
        <div className="text-sm text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-900/20 px-3 py-2 rounded border border-amber-200 dark:border-amber-800 markdown-preview-mini">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{block.hint}</ReactMarkdown>
        </div>
      )}

      {showExplanation && block.explanation && (
        <div className="text-sm text-blue-800 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/20 px-3 py-2 rounded border border-blue-200 dark:border-blue-800 markdown-preview-mini">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{block.explanation}</ReactMarkdown>
        </div>
      )}
    </div>
  );
}
