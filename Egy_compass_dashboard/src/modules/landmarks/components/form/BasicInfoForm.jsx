import React from "react";
import { useTranslations } from "next-intl";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Input } from "@/src/components/shared/ui/Input";
import { Badge } from "@/src/components/shared/ui/Badge";
import { X } from "lucide-react";
import { cn } from "@/src/utils/cn";
import { MultiSelect } from "@/src/components/shared/ui/MultiSelect";

const AVAILABLE_TAGS = [
  "history", "culture", "adventure", "luxury", "budget", "family", "nature",
  "food", "relaxation", "ancient", "islamic", "coptic", "pharaonic", "museum",
  "temple", "pyramid", "tomb", "unesco", "bazaar", "diving", "desert", "coastal",
  "mountain", "monument", "cruise"
];

export function BasicInfoForm({ register, errors, setValue, watch }) {
  const t = useTranslations("Landmarks.form");
  const tTags = useTranslations("Tags");
  const tags = watch("tags") || [];

  const handleTagsChange = (newTags) => {
    setValue("tags", newTags);
  };

  const tagOptions = AVAILABLE_TAGS.map(tag => ({
    value: tag,
    label: tTags.has?.(tag) ? tTags(tag) : tag
  }));

  return (
    <div className="space-y-7">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
        <div className="space-y-1.5">
          <Typography.Body className="text-[10px] font-mono uppercase tracking-[0.2em] opacity-40">
            {t("name_label")}
          </Typography.Body>
          <Input 
            {...register("name")}
            placeholder={t("name_placeholder")}
            className={cn(
              "h-11 bg-surface-container-high border-outline-variant/10 focus:border-primary/30",
              errors.name && "border-error/50 focus:border-error"
            )}
          />
          {errors.name && (
            <span className="text-[10px] text-error font-mono uppercase tracking-tight">
              {errors.name.message}
            </span>
          )}
        </div>

        <div className="space-y-1.5">
          <Typography.Body className="text-[10px] font-mono uppercase tracking-[0.2em] opacity-40">
            {t("price_label")}
          </Typography.Body>
          <Input 
            {...register("ticketPrice")}
            type="number"
            className="h-11 bg-surface-container-high border-outline-variant/10 focus:border-primary/30 font-mono"
          />
        </div>
      </div>

      <div className="space-y-1.5 z-50 relative">
        <Typography.Body className="text-[10px] font-mono uppercase tracking-[0.2em] opacity-40">
          {t("tags_label")}
        </Typography.Body>
        <MultiSelect 
          options={tagOptions}
          value={tags}
          onChange={handleTagsChange}
          placeholder={t("tags_placeholder")}
        />
      </div>

      <div className="space-y-1.5">
        <Typography.Body className="text-[10px] font-mono uppercase tracking-[0.2em] opacity-40">
          {t("hours_label")}
        </Typography.Body>
        <Input 
          {...register("openingHours")}
          placeholder={t("hours_placeholder")}
          className="h-11 bg-surface-container-high border-outline-variant/10 focus:border-primary/30"
        />
      </div>
    </div>
  );
}
