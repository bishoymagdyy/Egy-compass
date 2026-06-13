import React from 'react';
import { Star, StarHalf } from 'lucide-react';
import { cn } from '@/src/utils/cn';

/**
 * StarRating component for displaying read-only ratings.
 * Supports half stars and metallic/gilded styling.
 */
export function StarRating({
  rating = 0,
  max = 5,
  size = 'md',
  className
}) {
  const sizeClasses = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
    xl: 'w-6 h-6'
  };

  const stars = [];
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;

  for (let i = 1; i <= max; i++) {
    if (i <= fullStars) {
      stars.push(
        <Star
          key={i}
          className={cn(sizeClasses[size] || sizeClasses.md, "fill-tertiary text-tertiary")}
        />
      );
    } else if (i === fullStars + 1 && hasHalfStar) {
      stars.push(
        <StarHalf
          key={i}
          className={cn(sizeClasses[size] || sizeClasses.md, "fill-tertiary text-tertiary")}
        />
      );
    } else {
      stars.push(
        <Star
          key={i}
          className={cn(sizeClasses[size] || sizeClasses.md, "text-outline-variant/30 fill-transparent")}
        />
      );
    }
  }

  return (
    <div className={cn("flex items-center gap-0.5", className)}>
      {stars}
    </div>
  );
}
