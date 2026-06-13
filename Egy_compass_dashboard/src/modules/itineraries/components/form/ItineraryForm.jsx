"use client";

import React from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Plus, Trash2 } from "lucide-react";
import { Input } from "@/src/components/shared/ui/Input";
import { Button } from "@/src/components/shared/ui/Button";
import { Select } from "@/src/components/shared/ui/Select";
import { MultiSelect } from "@/src/components/shared/ui/MultiSelect";
import {
  createItinerarySchema,
  updateItinerarySchema,
} from "@/src/modules/itineraries/validators/itineraries.schema";
import { ImageUploader } from "@/src/components/shared/ImageUploader";
import { ItineraryTranslations } from "./ItineraryTranslations";

const AVAILABLE_TAGS = [
  "history", "culture", "adventure", "luxury", "budget", "family", "nature",
  "food", "relaxation", "ancient", "islamic", "coptic", "pharaonic", "museum",
  "temple", "pyramid", "tomb", "unesco", "bazaar", "diving", "desert", "coastal",
  "mountain", "monument", "cruise"
];

export function ItineraryForm({
  mode = "create",
  onSubmit,
  landmarks = [],
  guides = [],
  isSubmitting = false,
  defaultValues,
}) {
  const t = useTranslations("Itineraries");
  const tTags = useTranslations("Tags");
  const schema = mode === "edit" ? updateItinerarySchema : createItinerarySchema;

  const tagOptions = AVAILABLE_TAGS.map(tag => ({
    value: tag,
    label: tTags.has?.(tag) ? tTags(tag) : tag
  }));

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: defaultValues || {
      title: "",
      description: "",
      tags: [],
      coverImageUrl: "",
      items: [
        {
          landmarkId: "",
          guideId: "",
          visitOrder: 1,
          durationMinutes: 120,
          specialRequests: "",
        },
      ],
    },
  });

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = form;

  const coverImageUrl = watch("coverImageUrl");

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  const submitHandler = (values) => {
    const normalized = {
      ...values,
      tags: values.tags || [],
      coverImageUrl: values.coverImageUrl || undefined,
      description: values.description || undefined,
      translations: values.translations ? values.translations.filter(t => t.localizedTitle || t.localizedDescription) : [],
      items: values.items.map((item, index) => ({
        ...item,
        visitOrder: Number(item.visitOrder || index + 1),
        durationMinutes: item.durationMinutes ? Number(item.durationMinutes) : undefined,
        specialRequests: item.specialRequests || undefined,
        guideId: item.guideId || undefined,
      })),
    };

    // Pass an explicit reset function with a fresh object to bypass any Next.js caching
    const explicitReset = () => {
      form.reset({
        title: "",
        description: "",
        tags: [],
        coverImageUrl: "",
        items: [
          {
            landmarkId: "",
            guideId: "",
            visitOrder: 1,
            durationMinutes: 120,
            specialRequests: "",
          },
        ],
      });
    };

    onSubmit?.(normalized, explicitReset);
  };

  return (
    <form onSubmit={handleSubmit(submitHandler)} className="space-y-6">
      <section className="rounded-xl border border-outline-variant/15 bg-surface-container-low p-4 md:p-6 space-y-4">
        <h2 className="text-base md:text-lg text-primary font-semibold mb-4">
          {t("form.basicTitle", { defaultValue: "Basic Information & Identity" })}
        </h2>

        <ItineraryTranslations register={register} errors={errors} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 relative z-50">
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-widest text-on-surface/60">
              {t("form.tags", { defaultValue: "Tags" })}
            </label>
            <Controller
              control={control}
              name="tags"
              render={({ field }) => (
                <MultiSelect
                  options={tagOptions}
                  value={field.value || []}
                  onChange={field.onChange}
                  placeholder={t("form.tagsPlaceholder", { defaultValue: "Select tags" })}
                />
              )}
            />
            {errors?.tags?.message && (
              <p className="text-[11px] text-error">{errors.tags.message}</p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs uppercase tracking-widest text-on-surface/60">
            {t("form.coverImage", { defaultValue: "Cover Image" })}
          </label>
          <ImageUploader
            folder="/itineraries"
            defaultImage={coverImageUrl}
            onSuccess={(url) => setValue("coverImageUrl", url, { shouldValidate: true })}
          />
        </div>
      </section>

      <section className="rounded-xl border border-outline-variant/15 bg-surface-container-low p-4 md:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base md:text-lg text-primary font-semibold">
            {t("form.stopsTitle", { defaultValue: "Itinerary Stops" })}
          </h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9"
            onClick={() =>
              append({
                landmarkId: "",
                guideId: "",
                visitOrder: fields.length + 1,
                durationMinutes: 120,
                specialRequests: "",
              })
            }
          >
            <Plus className="w-4 h-4 mr-1" />
            {t("form.addStop", { defaultValue: "Add stop" })}
          </Button>
        </div>

        <div className="space-y-3">
          {fields.map((field, index) => (
            <article
              key={field.id}
              className="rounded-lg border border-outline-variant/15 bg-surface-container p-3 md:p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs uppercase tracking-widest text-on-surface/50">
                  {t("form.stopNumber", { defaultValue: "Stop" })} {index + 1}
                </p>
                {fields.length > 1 && (
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="p-1.5 rounded-md text-error hover:bg-error/10"
                    aria-label={t("form.removeStop", { defaultValue: "Remove stop" })}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="md:col-span-2 space-y-2">
                  <label className="text-xs uppercase tracking-widest text-on-surface/60">
                    {t("form.landmark", { defaultValue: "Landmark" })}
                  </label>
                  <Controller
                    control={control}
                    name={`items.${index}.landmarkId`}
                    render={({ field }) => (
                      <Select
                        {...field}
                        placeholder={t("form.landmarkSelect", { defaultValue: "Select landmark" })}
                        className="w-full h-11"
                        onChange={(e) => field.onChange(e.target.value)}
                      >
                        <option value="">{t("form.landmarkSelect", { defaultValue: "Select landmark" })}</option>
                        {landmarks.map((landmark) => (
                          <option key={landmark._id} value={landmark._id}>
                            {landmark.name}
                          </option>
                        ))}
                      </Select>
                    )}
                  />
                  {errors?.items?.[index]?.landmarkId?.message && (
                    <p className="text-[11px] text-error">{errors.items[index].landmarkId.message}</p>
                  )}
                </div>

                <Input
                  type="number"
                  min={1}
                  label={t("form.visitOrder", { defaultValue: "Visit order" })}
                  {...register(`items.${index}.visitOrder`)}
                  error={errors?.items?.[index]?.visitOrder?.message}
                />
              </div>

              {/* Per-stop guide assignment */}
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-on-surface/60">
                  {t("form.guide", { defaultValue: "Assign Guide (optional)" })}
                </label>
                <Controller
                  control={control}
                  name={`items.${index}.guideId`}
                  render={({ field }) => (
                    <Select
                      {...field}
                      placeholder={t("form.guideNone", { defaultValue: "No guide (self-tour)" })}
                      className="w-full h-11"
                      onChange={(e) => field.onChange(e.target.value)}
                    >
                      <option value="">
                        {t("form.guideNone", { defaultValue: "No guide (self-tour)" })}
                      </option>
                      {guides.map((guide) => (
                        <option key={guide._id} value={guide._id}>
                          {guide.name} — ★ {guide.rating?.toFixed(1) ?? "N/A"} · {guide.hourlyRate ?? "?"} EGP/hr
                        </option>
                      ))}
                    </Select>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Input
                  type="number"
                  min={30}
                  max={600}
                  label={t("form.durationMinutes", { defaultValue: "Duration (minutes)" })}
                  {...register(`items.${index}.durationMinutes`)}
                  error={errors?.items?.[index]?.durationMinutes?.message}
                />
                <Input
                  label={t("form.specialRequests", { defaultValue: "Special requests" })}
                  placeholder={t("form.specialRequestsPlaceholder", { defaultValue: "Optional notes..." })}
                  {...register(`items.${index}.specialRequests`)}
                  error={errors?.items?.[index]?.specialRequests?.message}
                />
              </div>
            </article>
          ))}
        </div>
      </section>

      <div className="flex justify-end">
        <Button type="submit" size="sm" className="h-10 px-4" isLoading={isSubmitting}>
          {mode === "edit"
            ? t("form.saveChanges", { defaultValue: "Save changes" })
            : t("form.create", { defaultValue: "Create itinerary" })}
        </Button>
      </div>
    </form>
  );
}

function normalizeCommaList(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value.filter(Boolean);
  return String(value)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}
