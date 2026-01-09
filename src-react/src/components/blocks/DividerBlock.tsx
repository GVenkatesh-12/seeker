import { DividerBlock as DividerBlockType } from '../../types/seek';

interface DividerBlockProps {
  block: DividerBlockType;
}

export default function DividerBlock({ block }: DividerBlockProps) {
  const style = block.style || 'line';

  if (style === 'space') {
    return <div className="py-4" />;
  }

  if (style === 'dots') {
    return (
      <div className="py-4 flex justify-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-gray-300 dark:bg-gray-600" />
        <span className="w-1.5 h-1.5 rounded-full bg-gray-300 dark:bg-gray-600" />
        <span className="w-1.5 h-1.5 rounded-full bg-gray-300 dark:bg-gray-600" />
      </div>
    );
  }

  return (
    <div className="py-4">
      <hr className="border-gray-200 dark:border-gray-700" />
    </div>
  );
}
