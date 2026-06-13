import React, { useState } from "react";
import { Star } from "lucide-react";
import { useTranslations } from "next-intl";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Card } from "@/src/components/shared/ui/Card";
import { Badge } from "@/src/components/shared/ui/Badge";
import { Button } from "@/src/components/shared/ui/Button";
import { Avatar } from "@/src/components/shared/ui/Avatar";
import { 
  useLandmarkGuides, 
  useAssignableGuides, 
  useAssignLandmarkToGuide, 
  useRemoveLandmarkFromGuide 
} from "@/src/modules/landmarks/hooks/useLandmarks";
import { PanelNotice, PanelError } from "./Common";

/**
 * Specialized Guides Panel
 * Manages the assignment of human assets to the landmark.
 */
export function GuidesPanel({ landmarkId }) {
    const t = useTranslations("Landmarks");
    const [isAssignOpen, setAssignOpen] = useState(false);
    
    // Assigned Guides
    const { data, isLoading, isError, refetch } = useLandmarkGuides(landmarkId, { page: 1, limit: 10 });
    const guides = data?.results || [];
    
    // Assignable Guides
    const { data: availableData, isLoading: isLoadingAvailable } = useAssignableGuides({ page: 1, limit: 50 });
    const availableGuides = availableData?.results || [];
    
    // Mutations
    const { mutate: assignGuide, isPending: isAssigning } = useAssignLandmarkToGuide();
    const { mutate: removeGuide, isPending: isRemoving } = useRemoveLandmarkFromGuide();

    // UI Helpers
    const assignedGuideIds = new Set(guides.map((guide) => String(guide._id)));
    const unassignedGuides = availableGuides.filter((guide) => !assignedGuideIds.has(String(guide._id)));

    return (
        <Card className="p-8 bg-surface-container-low border-outline-variant/10 shadow-sm space-y-6">
            <div className="flex items-center justify-between gap-3">
              <Typography.HeaderMono className="text-[10px] uppercase tracking-[0.3em] opacity-40 font-bold">{t("guides.specialized_human_assets")}</Typography.HeaderMono>
              <Button variant="outline" size="sm" onClick={() => setAssignOpen(true)}>
                {t("guides.assign_guide")}
              </Button>
            </div>

            {isLoading && <PanelNotice>{t("guides.loading")}</PanelNotice>}
            {isError && <PanelError onRetry={refetch}>{t("guides.error_load")}</PanelError>}
            
            {!isLoading && !isError && guides.length === 0 && (
              <PanelNotice>{t("guides.no_assigned")}</PanelNotice>
            )}

            {!isLoading && !isError && guides.length > 0 && (
            <div className="overflow-hidden border border-outline-variant/5 rounded-2xl">
               <table className="w-full text-left">
                  <thead className="bg-surface-container border-b border-outline-variant/5">
                     <tr className="font-mono text-[9px] uppercase tracking-widest opacity-40">
                        <th className="px-6 py-4">{t("guides.table_guide")}</th>
                        <th className="px-6 py-4">{t("guides.table_status")}</th>
                        <th className="px-6 py-4 text-right">{t("guides.table_rating")}</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/5">
                     {guides.map(guide => (
                        <tr key={guide._id || guide.id} className="hover:bg-surface-container/30 transition-colors">
                           <td className="px-6 py-4 flex items-center gap-3">
                              <Avatar name={guide.name} size="sm" className="bg-primary/10 text-primary border border-primary/20" />
                              <Typography.Body className="text-sm font-semibold">{guide.name}</Typography.Body>
                           </td>
                           <td className="px-6 py-4">
                              <Badge className="bg-success/5 text-success border-success/20">
                                {guide.licenseStatus || t("guides.approved")}
                              </Badge>
                           </td>
                           <td className="px-6 py-4 text-right">
                              <div className="flex items-center justify-end gap-2 text-primary">
                                 <Star className="w-3 h-3 fill-primary" />
                                 <span className="font-mono text-sm font-bold">{guide.rating || 0}</span>
                                 <Button
                                   variant="ghost"
                                   size="sm"
                                   className="ms-2 text-error"
                                   disabled={isRemoving}
                                   onClick={() => removeGuide({ profileId: guide._id, landmarkId })}
                                 >
                                   {t("guides.remove")}
                                 </Button>
                              </div>
                           </td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>
            )}

            {/* Assignment Modal */}
            {isAssignOpen && (
              <div className="fixed inset-0 z-[1200] bg-black/45 flex items-center justify-center p-4 animate-in fade-in duration-300">
                <Card className="w-full max-w-xl p-6 bg-background border border-outline-variant/20 shadow-2xl space-y-4 rounded-2xl">
                  <div className="flex items-center justify-between">
                    <Typography.Body className="font-semibold">{t("guides.modal_title")}</Typography.Body>
                    <Button variant="ghost" size="icon" onClick={() => setAssignOpen(false)} className="text-on-surface/50 hover:text-on-surface">
                      ×
                    </Button>
                  </div>

                  {isLoadingAvailable && <PanelNotice>{t("guides.loading_available")}</PanelNotice>}
                  {!isLoadingAvailable && unassignedGuides.length === 0 && (
                    <PanelNotice>{t("guides.no_available")}</PanelNotice>
                  )}

                  {!isLoadingAvailable && unassignedGuides.length > 0 && (
                    <div className="max-h-[360px] overflow-y-auto space-y-2 custom-scrollbar">
                      {unassignedGuides.map((guide) => (
                        <div
                          key={guide._id}
                          className="flex items-center justify-between gap-3 p-3 rounded-xl border border-outline-variant/10 bg-surface-container hover:border-primary/20 transition-all"
                        >
                          <div className="flex items-center gap-3">
                            <Avatar name={guide.name} size="sm" className="bg-primary/10 text-primary border border-primary/20" />
                            <div>
                              <Typography.Body className="text-sm font-semibold">{guide.name}</Typography.Body>
                              <Typography.Body className="text-[11px] opacity-60">
                                {guide.availableCities?.join(", ") || t("guides.no_cities")}
                              </Typography.Body>
                            </div>
                          </div>
                          <Button
                            size="sm"
                            disabled={isAssigning}
                            onClick={() =>
                              assignGuide(
                                { profileId: guide._id, landmarkId },
                                {
                                  onSuccess: () => {
                                    setAssignOpen(false);
                                    refetch();
                                  },
                                }
                              )
                            }
                          >
                            {t("guides.assign_btn")}
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              </div>
            )}
        </Card>
    );
}
