import React from 'react';
import { useTranslations } from 'next-intl';
import { Typography } from '@/src/components/shared/ui/Typography';
import { CalendarDays, Clock, MapPin, Wallet } from 'lucide-react';

export function GuideInfo({ profile }) {
  const t = useTranslations("Guides.profile");
  if (!profile) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
      <div className="bg-surface-container/60 p-4 rounded-xl border border-outline-variant/10 flex flex-col gap-3">
        <div className="flex items-center gap-2 text-on-surface/40">
          <CalendarDays size={14} className="text-tertiary" />
          <span className="text-[9px] uppercase font-mono tracking-widest">{t('days')}</span>
        </div>
        <div className="flex flex-wrap gap-1">
          {(profile.workDays || []).length > 0 ? (
            profile.workDays.sort((a,b) => a-b).map((d) => (
              <span key={d} className="px-1.5 py-0.5 rounded bg-surface-container-highest/50 border border-outline-variant/5 text-[10px] font-mono text-on-surface-variant uppercase">
                {t(`weekdays.${d}`)}
              </span>
            ))
          ) : (
            <span className="text-[10px] text-on-surface/30 italic">{t('not_set')}</span>
          )}
        </div>
      </div>

      <div className="bg-surface-container/60 p-4 rounded-xl border border-outline-variant/10 flex flex-col gap-3">
        <div className="flex items-center gap-2 text-on-surface/40">
          <Clock size={14} className="text-tertiary" />
          <span className="text-[9px] uppercase font-mono tracking-widest">{t('shifts')}</span>
        </div>
        <div>
          <p className="font-mono text-xs text-on-surface">
            {profile.shiftStart || '09:00'} - {profile.shiftEnd || '17:00'}
          </p>
          <p className="text-[8px] text-on-surface/30 uppercase tracking-tighter">{profile.timezone}</p>
        </div>
      </div>

      <div className="bg-surface-container/60 p-4 rounded-xl border border-outline-variant/10 flex flex-col gap-3">
        <div className="flex items-center gap-2 text-on-surface/40">
          <MapPin size={14} className="text-tertiary" />
          <span className="text-[9px] uppercase font-mono tracking-widest">{t('cities')}</span>
        </div>
        <p className="text-xs text-on-surface truncate font-medium">
          {profile.availableCities?.join(', ') || t('all_regions')}
        </p>
      </div>

      <div className="bg-surface-container/60 p-4 rounded-xl border border-outline-variant/10 flex flex-col gap-3">
        <div className="flex items-center gap-2 text-on-surface/40">
          <Wallet size={14} className="text-tertiary" />
          <span className="text-[9px] uppercase font-mono tracking-widest">{t('earnings')}</span>
        </div>
        <p className="text-sm font-mono text-tertiary font-bold">
          EGP {(profile.totalEarnings || 0).toLocaleString()}
        </p>
      </div>
    </div>
  );
}
