import React from 'react';
import { ReviewsPanel } from '../../../reviews/components/panel/ReviewsPanel';

export function LandmarkReviewsPanel({ landmark }) {
  if (!landmark) return null;
  return (
    <ReviewsPanel 
      targetId={landmark._id} 
      targetType="Landmark" 
      targetName={landmark.name} 
    />
  );
}
