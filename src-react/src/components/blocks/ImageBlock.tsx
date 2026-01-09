import { ImageBlock as ImageBlockType } from '../../types/seek';
import { Image as ImageIcon } from 'lucide-react';
import { useState } from 'react';

interface ImageBlockProps {
  block: ImageBlockType;
}

export default function ImageBlock({ block }: ImageBlockProps) {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const getImageSrc = () => {
    if (!block.src) return null;
    if (block.src.startsWith('data:') || block.src.startsWith('http')) {
      return block.src;
    }
    return null;
  };

  const imageSrc = getImageSrc();

  // Size styles
  const getSizeStyle = () => {
    const size = block.size || 'medium';
    const customWidth = block.width;
    const customHeight = block.height;

    if (size === 'custom' && (customWidth || customHeight)) {
      return {
        width: customWidth ? `${customWidth}px` : 'auto',
        height: customHeight ? `${customHeight}px` : 'auto',
        maxWidth: '100%',
      };
    }

    const sizes: Record<string, { maxWidth: string; maxHeight: string }> = {
      original: { maxWidth: '100%', maxHeight: '600px' },
      small: { maxWidth: '200px', maxHeight: '200px' },
      medium: { maxWidth: '400px', maxHeight: '400px' },
      large: { maxWidth: '600px', maxHeight: '600px' },
      custom: { maxWidth: '100%', maxHeight: '600px' },
    };

    return sizes[size] || sizes.medium;
  };

  // Position classes
  const getPositionClass = () => {
    const pos = block.position || 'center';
    return {
      left: 'justify-start',
      center: 'justify-center',
      right: 'justify-end',
    }[pos];
  };

  if (!imageSrc) {
    return (
      <div className="py-3">
        <div className="flex items-center justify-center py-6 bg-gray-50 dark:bg-gray-800 rounded border border-dashed border-gray-300 dark:border-gray-600">
          <div className="text-center">
            <ImageIcon className="w-6 h-6 text-gray-300 dark:text-gray-600 mx-auto mb-1" />
            <p className="text-xs text-gray-400 dark:text-gray-500">Select an image from sidebar</p>
          </div>
        </div>
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="py-3">
        <div className="flex items-center justify-center py-6 bg-red-50 dark:bg-red-900/20 rounded border border-red-200 dark:border-red-800">
          <p className="text-sm text-red-500 dark:text-red-400">Failed to load</p>
        </div>
      </div>
    );
  }

  return (
    <div className="py-3">
      <figure>
        <div className={`flex ${getPositionClass()}`}>
          <div className="relative bg-gray-50 dark:bg-gray-800 rounded overflow-hidden inline-block">
            {isLoading && (
              <div className="absolute inset-0 animate-pulse bg-gray-200 dark:bg-gray-700" />
            )}
            <img
              src={imageSrc}
              alt={block.caption || ''}
              style={getSizeStyle()}
              className={`object-contain ${isLoading ? 'opacity-0' : 'opacity-100'}`}
              onLoad={() => setIsLoading(false)}
              onError={() => { setIsLoading(false); setHasError(true); }}
            />
          </div>
        </div>
        {block.caption && (
          <figcaption className={`text-sm text-gray-500 dark:text-gray-400 mt-2 italic text-${block.position || 'center'}`}>
            {block.caption}
          </figcaption>
        )}
      </figure>
    </div>
  );
}
