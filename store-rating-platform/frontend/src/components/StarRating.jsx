import React, { useState } from 'react';

export const StarRating = ({ value = 0, onChange, readonly = false, size = 'md' }) => {
  const [hoverValue, setHoverValue] = useState(null);

  const sizeClasses = {
    sm: 'w-5 h-5',
    md: 'w-7 h-7',
    lg: 'w-9 h-9',
  };

  const currentSize = sizeClasses[size] || sizeClasses.md;

  const handleStarClick = (starValue) => {
    if (readonly || !onChange) return;
    onChange(starValue);
  };

  const handleMouseEnter = (starValue) => {
    if (readonly) return;
    setHoverValue(starValue);
  };

  const handleMouseLeave = () => {
    if (readonly) return;
    setHoverValue(null);
  };

  const displayValue = hoverValue !== null ? hoverValue : value;

  return (
    <div className="flex items-center space-x-1">
      {[1, 2, 3, 4, 5].map((star) => {
        const isFilled = star <= displayValue;
        return (
          <button
            key={star}
            type="button"
            onClick={() => handleStarClick(star)}
            onMouseEnter={() => handleMouseEnter(star)}
            onMouseLeave={handleMouseLeave}
            disabled={readonly}
            className={`${readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110 transition-transform duration-100'} focus:outline-none`}
          >
            <svg
              className={`${currentSize} ${
                isFilled
                  ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_4px_rgba(251,191,36,0.35)]'
                  : 'text-slate-650 fill-transparent hover:text-slate-500'
              } transition-colors duration-150`}
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M11.48 3.499c.195-.382.721-.382.916 0l1.82 3.69 4.07.592c.422.06.59.582.285.88l-2.946 2.871.696 4.053c.073.424-.37.747-.748.547L12 14.145l-3.64 1.914c-.378.2-.822-.123-.749-.547l.696-4.053-2.946-2.87c-.305-.297-.137-.82.285-.88l4.07-.591 1.82-3.69z"
              />
            </svg>
          </button>
        );
      })}
    </div>
  );
};

export default StarRating;
