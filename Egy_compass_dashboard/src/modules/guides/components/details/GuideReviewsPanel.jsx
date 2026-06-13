import React from 'react';
import { ReviewsPanel } from '../../../reviews/components/panel/ReviewsPanel';

export function GuideReviewsPanel({ profile }) {
  if (!profile) return null;
  const name = profile.userId?.firstName || profile.userId?.lastName || 'Guide';
  
  return (
    <ReviewsPanel 
      targetId={profile._id} 
      targetType="Guide" 
      targetName={name} 
    />
  );
}
