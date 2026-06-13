import React from "react";
import { User, ShieldCheck } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";

export default function GuideProfileHero({ guide, t }) {
  const name = guide.name || t("default_name", { defaultValue: "Tour Guide" });
  const profileImage = guide.userId?.profileImage;

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-8 sm:mb-10">
      <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full overflow-hidden border-4 border-surface-container-highest shrink-0 bg-surface-container shadow-xl">
        {profileImage ? (
          <img src={profileImage} alt={name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-on-surface-variant/30">
            <User size={48} />
          </div>
        )}
      </div>
      
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/20 bg-primary/5 w-fit">
          <span className="text-[10px] uppercase font-bold tracking-widest text-primary">
            {t("verified_expert", { defaultValue: "Verified Expert" })}
          </span>
          <ShieldCheck size={14} className="text-primary" />
        </div>
        <Typography.Headline level={1} className="text-4xl sm:text-5xl font-serif font-black text-on-surface leading-none">
          {name}
        </Typography.Headline>
      </div>
    </div>
  );
}
