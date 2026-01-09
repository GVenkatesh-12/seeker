import { HeadingBlock as HeadingBlockType } from '../../types/seek';

interface HeadingBlockProps {
  block: HeadingBlockType;
}

export default function HeadingBlock({ block }: HeadingBlockProps) {
  const sizeClasses = {
    1: 'text-3xl font-bold',
    2: 'text-2xl font-semibold',
    3: 'text-xl font-medium',
  };

  if (!block.content) {
    return (
      <div className="py-2">
        <p className="text-gray-400 dark:text-gray-500 italic text-sm">Click to edit heading in sidebar →</p>
      </div>
    );
  }

  const Tag = `h${block.level}` as keyof JSX.IntrinsicElements;
  
  return (
    <div className="py-2">
      <Tag className={`${sizeClasses[block.level]} text-gray-900 dark:text-gray-100`}>
        {block.content}
      </Tag>
    </div>
  );
}
