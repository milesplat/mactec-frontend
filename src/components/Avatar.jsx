import { useEffect, useState } from 'react';
import { User } from 'lucide-react';

const sizes = {
  xs: 'h-8 w-8',
  sm: 'h-10 w-10',
  md: 'h-12 w-12',
  lg: 'h-16 w-16',
  xl: 'h-24 w-24',
};

function Avatar({ src, alt = 'Profile', size = 'sm', className = '', onClick }) {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [src]);

  const showImage = !!src && src.trim() !== '' && !imageError;

  const sizeClass = sizes[size] || sizes.sm;

  if (showImage) {
    return (
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setImageError(true)}
        onClick={onClick}
        className={` ${sizeClass} shrink-0 rounded-full bg-gray-200 object-cover select-none dark:bg-gray-700 ${onClick ? 'cursor-pointer' : ''} ${className} `}
      />
    );
  }

  return (
    <div
      onClick={onClick}
      className={` ${sizeClass} flex shrink-0 items-center justify-center rounded-full bg-gray-200 select-none dark:bg-gray-700 ${onClick ? 'cursor-pointer' : ''} ${className} `}
    >
      <User className="h-1/2 w-1/2 text-gray-500 dark:text-gray-300" />
    </div>
  );
}

export default Avatar;
