import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { NumericalBlock as NumericalBlockType } from '../../types/seek';
import { useDocumentStore } from '../../store/documentStore';
import { Lightbulb, BookOpen, ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';

interface NumericalBlockProps {
  block: NumericalBlockType;
}

export default function NumericalBlock({ block }: NumericalBlockProps) {
  const { updateBlockState, resetBlockState, document } = useDocumentStore();
  const [userAnswer, setUserAnswer] = useState<string>('');
  const [isChecked, setIsChecked] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  const blockState = document?.state.blockStates[block.id];
  const tolerance = block.tolerance || 0.01;
  const savedAnswer = typeof blockState?.answer === 'number' ? blockState.answer : undefined;
  const currentAnswer = userAnswer !== '' ? parseFloat(userAnswer) : savedAnswer;
  const isCorrect = isChecked && currentAnswer !== undefined &&
    Math.abs(currentAnswer - block.answer) <= tolerance;

  // Sync the answer from blockState - also reset when blockState is cleared
  useEffect(() => {
    if (savedAnswer !== undefined) {
      setUserAnswer(String(savedAnswer));
      setIsChecked(true);
    } else if (!blockState) {
      // Reset local state when blockState is cleared (e.g., full reset)
      setUserAnswer('');
      setIsChecked(false);
      setShowHint(false);
      setShowExplanation(false);
    }
  }, [blockState, savedAnswer]);

  const handleCheck = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (userAnswer === '') return;
    setIsChecked(true);
    updateBlockState(block.id, { answer: parseFloat(userAnswer) });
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
    setUserAnswer('');
    setIsChecked(false);
    setShowHint(false);
    setShowExplanation(false);
  };

  return (
    <div className="py-2 space-y-3">
      {block.prompt && (
        <div className="text-gray-800 dark:text-gray-200 markdown-preview">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{block.prompt}</ReactMarkdown>
        </div>
      )}
      
      <div className="flex gap-2">
        <input
          type="number"
          step="any"
          value={userAnswer}
          onChange={(e) => { setUserAnswer(e.target.value); setIsChecked(false); }}
          onKeyDown={(e) => e.key === 'Enter' && handleCheck(e as unknown as React.MouseEvent)}
          onClick={(e) => e.stopPropagation()}
          disabled={isChecked && isCorrect}
          className={`flex-1 px-3 py-2 text-sm rounded border transition-colors focus:outline-none focus:ring-1 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-200 ${
            isChecked 
              ? isCorrect 
                ? 'border-green-500 bg-green-50 dark:bg-green-900/30' 
                : 'border-red-500 bg-red-50 dark:bg-red-900/30'
              : 'border-gray-200 dark:border-gray-600'
          }`}
          placeholder="Enter your answer"
        />
        <button
          onClick={handleCheck}
          disabled={userAnswer === '' || (isChecked && isCorrect)}
          className="px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:cursor-not-allowed"
        >
          Check
        </button>
      </div>

      {isChecked && !isCorrect && (
        <p className="text-sm text-red-600 dark:text-red-400">
          Answer: {block.answer}
        </p>
      )}

      {/* Actions */}
      {(block.hint || block.explanation || isChecked) && (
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
          {isChecked && (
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
