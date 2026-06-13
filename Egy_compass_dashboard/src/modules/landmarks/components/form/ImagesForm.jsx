import React from "react";
import { useTranslations } from "next-intl";
import { Typography } from "@/src/components/shared/ui/Typography";
import { ImageUploader } from "@/src/components/shared/ImageUploader";
import { X, Images, Film } from "lucide-react";

export function ImagesForm({ register, setValue, watch }) {
  const t = useTranslations("Landmarks.form");
  const ts = useTranslations("Landmarks.form_sections");
  
  const heroImageUrl = watch("heroImageUrl");
  const galleryUrls = watch("galleryUrls") || [];

  const handleHeroSuccess = (url) => {
    setValue("heroImageUrl", url);
  };

  const handleGallerySuccess = (url) => {
    if (url && !galleryUrls.includes(url)) {
      setValue("galleryUrls", [...galleryUrls, url]);
    }
  };

  const removeGalleryImage = (index) => {
    setValue("galleryUrls", galleryUrls.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-7">
      {/* Hero Image Section */}
      <div className="space-y-3">
        <Typography.Body className="text-[10px] font-mono uppercase tracking-[0.2em] opacity-40 flex items-center gap-2">
            <Film className="w-3 h-3 text-primary" />
            {t("hero_label")}
        </Typography.Body>
        <div>
          <ImageUploader 
            onSuccess={handleHeroSuccess} 
            defaultImage={heroImageUrl}
            folder="/landmarks/heroes"
          />
        </div>
      </div>

      {/* Gallery Section */}
      <div className="space-y-3">
        <Typography.Body className="text-[10px] font-mono uppercase tracking-[0.2em] opacity-40 flex items-center gap-2">
            <Images className="w-3 h-3 text-primary" />
            {t("gallery_label")} (Max 10)
        </Typography.Body>

        {/* Selected gallery images shown in compact top strip */}
        {galleryUrls.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {galleryUrls.map((url, index) => (
              <div
                key={index}
                className="relative h-20 w-20 shrink-0 rounded-lg overflow-hidden border border-outline-variant/10 group"
              >
                <img
                  src={url}
                  alt="Gallery item"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <button
                  type="button"
                  onClick={() => removeGalleryImage(index)}
                  className="absolute top-1 right-1 p-1 bg-error/80 text-white rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-label="Remove gallery image"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Keep upload area separate and easy to access */}
        {galleryUrls.length < 10 ? (
          <ImageUploader
            onSuccess={handleGallerySuccess}
            folder="/landmarks/gallery"
            showPreview={false}
          />
        ) : (
          <Typography.Body className="text-[10px] text-primary/80 uppercase tracking-wider">
            {ts("gallery_limit")}
          </Typography.Body>
        )}
      </div>

      <Typography.Body className="text-[10px] opacity-50 uppercase tracking-wide leading-relaxed">
        {ts("media_instruction")}
      </Typography.Body>
    </div>
  );
}
