import React from "react";
import { User, Languages, Clock, Landmark } from "lucide-react";
import { Link } from "@/src/i18n/navigation";
import { useTranslations } from "next-intl";
import { Typography } from "@/src/components/shared/ui/Typography";

export default function GuideProfileBio({ guide, t }) {
  const name = guide.name || t("default_name", { defaultValue: "Tour Guide" });
  const firstName = name.split(" ")[0];
  const tLang = useTranslations("Languages");
  const tCity = useTranslations("Cities");

  return (
    <div className="lg:col-span-2 flex flex-col gap-10">
      {/* About */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <User size={16} className="text-primary" />
          <Typography.HeaderMono className="text-[11px] uppercase tracking-[0.3em] font-bold text-primary">
            {t("about_name", { name: firstName, defaultValue: `About ${firstName}` })}
          </Typography.HeaderMono>
        </div>
        <Typography.Body className="text-lg text-on-surface-variant leading-relaxed">
          {guide.bio || t("empty_bio", { defaultValue: "This guide hasn't added a bio yet." })}
        </Typography.Body>
      </section>

      {/* Languages */}
      {guide.languagesSpoken?.length > 0 && (
        <section className="pt-10 border-t border-outline-variant/10">
          <div className="flex items-center gap-2 mb-4">
            <Languages size={16} className="text-primary" />
            <Typography.HeaderMono className="text-[11px] uppercase tracking-[0.3em] font-bold text-primary">
              {t("languages", { defaultValue: "Languages Spoken" })}
            </Typography.HeaderMono>
          </div>
          <div className="flex flex-wrap gap-3">
            {guide.languagesSpoken.map((lang) => (
              <span key={lang} className="px-5 py-2.5 rounded-xl bg-surface-container-high text-on-surface font-semibold border border-outline-variant/10 shadow-sm">
                {tLang(lang)}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Availability / Cities */}
      {guide.availableCities?.length > 0 && (
        <section className="pt-10 border-t border-outline-variant/10">
          <div className="flex items-center gap-2 mb-4">
            <Clock size={16} className="text-primary" />
            <Typography.HeaderMono className="text-[11px] uppercase tracking-[0.3em] font-bold text-primary">
              {t("available_in", { defaultValue: "Available In" })}
            </Typography.HeaderMono>
          </div>
          <div className="flex flex-wrap gap-3">
            {guide.availableCities.map((city) => (
              <span key={city} className="px-5 py-2.5 rounded-xl bg-primary/5 text-primary font-bold border border-primary/20">
                {tCity(city)}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Specialized Landmarks */}
      {guide.assignedLandmarks?.length > 0 && (
        <section className="pt-10 border-t border-outline-variant/10">
          <div className="flex items-center gap-2 mb-6">
            <Landmark size={16} className="text-primary" />
            <Typography.HeaderMono className="text-[11px] uppercase tracking-[0.3em] font-bold text-primary">
              {t("specialized_landmarks", { defaultValue: "Specialized Landmarks" })}
            </Typography.HeaderMono>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {guide.assignedLandmarks.map((landmark) => (
              <Link 
                key={landmark._id}
                href={`/explore/${landmark.slug}`}
                className="group flex items-center gap-4 p-3 rounded-2xl bg-surface-container-high hover:bg-primary/5 border border-outline-variant/10 hover:border-primary/30 transition-all duration-300"
              >
                <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-outline-variant/10">
                  <img 
                    src={landmark.heroImageUrl} 
                    alt={landmark.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
                <div className="flex flex-col min-w-0">
                  <h4 className="font-bold text-on-surface group-hover:text-primary transition-colors truncate">
                    {landmark.name}
                  </h4>
                  <div className="flex items-center gap-1 text-[10px] uppercase font-mono tracking-wider text-on-surface-variant/60">
                    {landmark.location?.city ? tCity(landmark.location.city) : ""}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
