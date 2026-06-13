import React, { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { Avatar } from '@/src/components/shared/ui/Avatar';
import { Typography } from '@/src/components/shared/ui/Typography';
import { Badge } from '@/src/components/shared/ui/Badge';
import { Button } from '@/src/components/shared/ui/Button';
import { Star, Edit3 } from 'lucide-react';
import { useAdminUpdateGuideProfile } from '../../hooks/useGuides';
import { EditGuideTranslationsModal } from '../profile/EditGuideTranslationsModal';

export function GuideProfileHeader({ user, profile }) {
  const t = useTranslations("Guides.profile");
  const locale = useLocale();
  const langCode = locale.toUpperCase();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const { mutate: updateAdminProfile, isPending: isUpdatingProfile } = useAdminUpdateGuideProfile();

  if (!profile) return null;
  const fullName = user?.firstName ? `${user.firstName} ${user.lastName}` : profile.name;

  const currentTranslation = profile.translations?.find(tr => tr.languageCode === langCode);
  const displayBio = currentTranslation?.localizedBio || profile.bio || 'This curator has not provided a biographical statement.';

  const handleSaveProfile = (formData) => {
    updateAdminProfile(
      { profileId: profile._id, payload: formData },
      { onSuccess: () => setIsEditModalOpen(false) }
    );
  };

  return (
    <>
      <div className="bg-surface-container-low border border-outline-variant/10 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row gap-6 items-start shadow-sm mb-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
        <Avatar src={user?.profileImage} fallback={fullName} size="xl" className="w-24 h-24 sm:w-32 sm:h-32 text-2xl shrink-0 border-4 border-surface-container-highest shadow-inner" />

        <div className="flex-grow flex flex-col justify-between h-full w-full">
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
            <div>
              <Typography.Headline level={2} className="text-on-surface flex flex-wrap items-center gap-3">
                <span className="shrink-0">{fullName}</span>
                {profile.licenseStatus === 'Approved' && profile.isAvailable ? (
                  <Badge variant="success" className="text-[10px] whitespace-nowrap">VERIFIED ACTIVE</Badge>
                ) : profile.licenseStatus === 'Approved' ? (
                  <Badge variant="neutral" className="text-[10px] whitespace-nowrap">OFF-DUTY</Badge>
                ) : (
                  <Badge variant="warning" className="text-[10px] whitespace-nowrap">{profile.licenseStatus}</Badge>
                )}
              </Typography.Headline>
              <Typography.Body className="text-on-surface-variant/70 text-sm flex flex-wrap items-center gap-x-3 gap-y-2 mt-2">
                <span className="font-mono text-tertiary font-medium text-base shrink-0">{profile.hourlyRate} <span className="text-[10px] uppercase font-sans">EGP/hr</span></span>
                <span className="hidden sm:block w-1.5 h-1.5 rounded-full bg-outline-variant/30" />
                <span className="shrink-0">{profile.licenseInfo || 'Standard License'}</span>
                <span className="hidden sm:block w-1.5 h-1.5 rounded-full bg-outline-variant/30" />
                <span className="flex items-center gap-1 shrink-0">
                  <Star className="w-4 h-4 text-tertiary fill-tertiary" />
                  <span className="font-medium text-on-surface text-base">{profile.rating?.toFixed(1) || '0.0'}</span>
                  <span className="text-[10px] text-on-surface/50 uppercase font-mono tracking-widest mt-0.5">({profile.reviewCount || 0})</span>
                </span>
              </Typography.Body>
            </div>
          </div>

          <div className="mt-6 border-t border-outline-variant/10 pt-4 relative group">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsEditModalOpen(true)}
              className="absolute -top-2 right-0 transition-opacity h-8"
            >
              <Edit3 className="w-3.5 h-3.5 mr-2" />
              {t("edit_bio", { defaultValue: "Edit Bio" })}
            </Button>
            <Typography.Body className="text-sm text-on-surface/80 leading-relaxed max-w-3xl italic">
              "{displayBio}"
            </Typography.Body>
            <div className="mt-4 flex flex-wrap gap-2">
              {(profile.languagesSpoken || []).map(lang => (
                <Badge key={lang} variant="outline" className="text-[10px] bg-surface-container/50">{lang}</Badge>
              ))}
            </div>
          </div>
        </div>
      </div>

      <EditGuideTranslationsModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        profile={profile}
        onSave={handleSaveProfile}
        isPending={isUpdatingProfile}
      />
    </>
  )
}
