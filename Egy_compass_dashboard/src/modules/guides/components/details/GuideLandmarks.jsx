"use client";

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Typography } from '@/src/components/shared/ui/Typography';
import { Badge } from '@/src/components/shared/ui/Badge';
import { Button } from '@/src/components/shared/ui/Button';
import { Select } from '@/src/components/shared/ui/Select';
import { Map, XCircle, Plus, Trash2 } from 'lucide-react';
import { useAssignLandmarks, useRemoveLandmarks } from '../../hooks/useGuides';
import { useLandmarks } from '@/src/modules/landmarks/hooks/useLandmarks';

export function GuideLandmarks({ profile }) {
  const t = useTranslations("Guides.profile");
  const [selectedLandmark, setSelectedLandmark] = useState("");
  
  const assignMutation = useAssignLandmarks();
  const removeMutation = useRemoveLandmarks();
  const { data: landmarksData } = useLandmarks({ page: 1, limit: 100 });
  const allLandmarks = landmarksData?.results || [];

  if (!profile) return null;

  const assignedLandmarks = profile.assignedLandmarks || [];
  
  // Filter out already assigned
  const availableLandmarks = allLandmarks.filter(
    l => !assignedLandmarks.find(al => al._id === l._id)
  );

  const handleAssign = () => {
    if (!selectedLandmark) return;
    assignMutation.mutate({ 
      profileId: profile._id, 
      payload: { landmarkIds: [selectedLandmark] }
    });
    setSelectedLandmark("");
  };

  const handleRemove = (landmarkId) => {
    removeMutation.mutate({
      profileId: profile._id,
      payload: { landmarkIds: [landmarkId] }
    });
  };

  const handleAssignAll = () => {
    assignMutation.mutate({
      profileId: profile._id,
      payload: { assignAll: true }
    });
  };

  const handleClearAll = () => {
    removeMutation.mutate({
      profileId: profile._id,
      payload: { removeAll: true }
    });
  };

  return (
    <div className="bg-surface-container-low rounded-2xl border border-outline-variant/10 shadow-sm flex flex-col h-fit">
      <div className="p-4 sm:p-5 lg:p-6 border-b border-outline-variant/10 flex flex-nowrap md:flex-wrap xl:flex-nowrap justify-between items-center gap-4 bg-surface-container/30 rounded-t-2xl">
        <Typography.Headline level={3} className="text-on-surface flex items-center gap-2 text-lg min-w-0">
          <Map className="w-5 h-5 text-tertiary shrink-0" />
          <span className="truncate">{t("landmarks")}</span>
        </Typography.Headline>
        
        <div className="flex flex-wrap items-center gap-2 md:justify-end">
          {assignedLandmarks.length > 0 && (
            <Button variant="ghost" className="text-error hover:bg-error/10 text-[10px] px-2 h-7 justify-center" onClick={handleClearAll} isLoading={removeMutation.isPending}>
              {t("remove_all", { fallback: "Clear All" })}
            </Button>
          )}
          <Button variant="outline" className="text-[10px] px-2 h-7 border-tertiary/30 text-tertiary hover:bg-tertiary/10 justify-center" onClick={handleAssignAll} isLoading={assignMutation.isPending}>
             {t("assign_all", { fallback: "Assign All" })}
          </Button>
        </div>
      </div>

      <div className="p-4 bg-surface-container/50 border-b border-outline-variant/5 flex flex-col sm:flex-row gap-3 items-center z-10 relative">
        <div className="flex-grow w-full min-w-0">
          <Select 
            className="w-full"
            value={selectedLandmark} 
            onChange={(e) => setSelectedLandmark(e.target.value)}
            disabled={assignMutation.isPending || availableLandmarks.length === 0}
          >
            <option value="">{availableLandmarks.length > 0 ? t("select_artefact", { fallback: "Select artefact to assign..." }) : t("no_artefacts", { fallback: "No available artefacts" })}</option>
            {availableLandmarks.map(l => (
              <option key={l._id} value={l._id}>{l.name}</option>
            ))}
          </Select>
        </div>
        <Button 
          variant="primary" 
          className="w-full sm:w-auto shrink-0" 
          onClick={handleAssign} 
          disabled={!selectedLandmark || assignMutation.isPending}
          isLoading={assignMutation.isPending}
        >
          <Plus className="w-4 h-4 mr-2" />
          {t("assign", { fallback: "Assign" })}
        </Button>
      </div>

      <div className="p-4 sm:p-6 flex-grow overflow-y-auto custom-scrollbar max-h-[350px]">
        {assignedLandmarks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-8 opacity-60">
            <Map className="w-12 h-12 mb-4 text-on-surface-variant/30" strokeWidth={1} />
            <Typography.Body className="italic max-w-sm">
              {t("no_landmarks")}
            </Typography.Body>
          </div>
        ) : (
          <ul className="space-y-3">
            {assignedLandmarks.map(landmark => (
              <li key={landmark._id} className="flex justify-between items-center p-3 rounded-xl bg-surface-container border border-outline-variant/10 hover:border-tertiary/30 transition-colors group gap-3">
                <span className="font-medium text-sm text-on-surface truncate flex-grow">{landmark.name}</span>
                <button 
                  onClick={() => handleRemove(landmark._id)}
                  disabled={removeMutation.isPending}
                  className="p-1.5 text-on-surface-variant hover:text-error hover:bg-error/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100 disabled:opacity-50"
                  title="Remove"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
