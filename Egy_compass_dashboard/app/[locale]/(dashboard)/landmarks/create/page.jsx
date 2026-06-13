"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import {
  Save,
  Info,
  Globe,
  MapPin,
  Image as ImageIcon,
  History
} from "lucide-react";
import { useRouter } from "@/src/i18n/navigation";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Card } from "@/src/components/shared/ui/Card";
import { landmarkSchema } from "@/src/modules/landmarks/validators/landmarks.schema";
import { useCreateLandmark } from "@/src/modules/landmarks/hooks/useLandmarks";
import { BasicInfoForm } from "@/src/modules/landmarks/components/form/BasicInfoForm";
import { TranslationsSection } from "@/src/modules/landmarks/components/form/TranslationsSection";
import { LocationSection } from "@/src/modules/landmarks/components/form/LocationSection";
import { ImagesForm } from "@/src/modules/landmarks/components/form/ImagesForm";
import { LandmarkSectionHeader } from "@/src/modules/landmarks/components/form/LandmarkSectionHeader";
import { LandmarkFormHeader } from "@/src/modules/landmarks/components/form/LandmarkFormHeader";

/**
 * Create Landmark Page
 * "Indexing a New Relic"
 */
export default function CreateLandmarkPage() {
  const t = useTranslations("Landmarks.form");
  const router = useRouter();
  const { mutate: createLandmark, isPending } = useCreateLandmark();

  // Initialize Form
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    setValue,
    watch
  } = useForm({
    resolver: zodResolver(landmarkSchema),
    defaultValues: {
      name: "",
      ticketPrice: 0,
      tags: [],
      openingHours: "",
      location: {
        city: "",
        country: "Egypt",
        address: "",
        lat: 26.8206,
        lng: 30.8025
      },
      translations: [
        { languageCode: "EN", localizedName: "", localizedDescription: "" },
        { languageCode: "AR", localizedName: "", localizedDescription: "" },
        { languageCode: "FR", localizedName: "", localizedDescription: "" }
      ],
      galleryUrls: [],
      multimedia: []
    }
  });

  const onSubmit = (data) => {
    createLandmark(buildLandmarkPayload(data), {
      onSuccess: () => {
        router.push("/landmarks");
      }
    });
  };

  const onInvalidSubmit = (formErrors) => {
    const messages = collectErrorMessages(formErrors);
    if (messages.length === 0) {
      toast.error("Please complete all required fields.");
      return;
    }

    toast.error(`Please fix the form: ${messages.slice(0, 4).join(" | ")}`);
  };

  // Prevent accidental navigation
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  return (
    <form onSubmit={handleSubmit(onSubmit, onInvalidSubmit)} className="grow w-full max-w-[1400px] mx-auto flex flex-col space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-16">
      <LandmarkFormHeader
        modeLabel="Archives Protocol"
        title={t("create_title")}
        discardLabel={t("discard")}
        submitLabel={t("submit_create")}
        submitDisabled={isPending}
        submitIcon={
          isPending ? (
            <History className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Save className="w-4 h-4 mr-2" />
          )
        }
      />

      <Card className="p-6 md:p-8 bg-gradient-to-br from-surface-container-low to-surface-container border-outline-variant/10">
        <Typography.HeaderMono className="text-[10px] uppercase tracking-[0.25em] opacity-50 mb-2">
          Landmark Registry
        </Typography.HeaderMono>
        <Typography.Headline level={3} className="text-2xl md:text-3xl font-serif italic text-primary mb-2">
          Create New Landmark Entry
        </Typography.Headline>
        <Typography.Body className="text-sm opacity-65 max-w-3xl">
          Register a new heritage site with accurate identity, translations, geospatial coordinates, and curated media assets.
        </Typography.Body>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">

          <Card className="p-6 md:p-8 bg-surface-container-low border-outline-variant/10 shadow-sm overflow-visible">
            <LandmarkSectionHeader
              icon={<Info className="w-4 h-4" />}
              title="Core Identity"
              subtitle="Primary identifiers for the landmark archive"
            />
            <BasicInfoForm
              register={register}
              errors={errors}
              setValue={setValue}
              watch={watch}
            />
          </Card>

          <Card className="p-6 md:p-8 bg-surface-container-low border-outline-variant/10 shadow-sm">
            <LandmarkSectionHeader
              icon={<Globe className="w-4 h-4" />}
              title={t("translations_title")}
              subtitle="Localized manuscripts for global explorers"
            />
            <TranslationsSection
              register={register}
              errors={errors}
              watch={watch}
            />
          </Card>

          <Card className="p-6 md:p-8 bg-surface-container-low border-outline-variant/10 shadow-sm">
            <LandmarkSectionHeader
              icon={<MapPin className="w-4 h-4" />}
              title={t("location_title")}
              subtitle="Spatial coordinates and navigational data"
            />
            <LocationSection
              register={register}
              errors={errors}
              setValue={setValue}
              watch={watch}
            />
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <Card className="p-6 bg-surface-container-low border-outline-variant/10 shadow-sm">
            <LandmarkSectionHeader
              icon={<ImageIcon className="w-4 h-4" />}
              title="Media Archives"
              subtitle="Visual preservation of the relic"
            />
            <ImagesForm
              register={register}
              setValue={setValue}
              watch={watch}
            />

            <div className="mt-6 p-4 bg-primary/5 border border-primary/10 rounded-xl">
              <div className="flex gap-3">
                <History className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <Typography.Body className="text-[11px] font-bold text-primary uppercase tracking-widest mb-1">Curation Policy</Typography.Body>
                  <Typography.Body className="text-[10px] leading-relaxed opacity-60">
                    All new entries undergo automated historical validation. Ensure coordinates are accurate to avoid navigational drift in the tourist portals.
                  </Typography.Body>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </form>
  );
}

function collectErrorMessages(errorNode, bucket = [], visited = new WeakSet()) {
  if (!errorNode) return bucket;
  if (typeof errorNode?.message === "string") {
    bucket.push(errorNode.message);
  }
  if (typeof errorNode !== "object" || errorNode === null) return bucket;
  if (visited.has(errorNode)) return bucket;
  visited.add(errorNode);

  Object.values(errorNode).forEach((value) => {
    if (value && typeof value === "object") {
      collectErrorMessages(value, bucket, visited);
    }
  });

  return Array.from(new Set(bucket));
}

function buildLandmarkPayload(data) {
  const translations = (data.translations || [])
    .map((entry) => ({
      languageCode: entry?.languageCode,
      localizedName: (entry?.localizedName || "").trim(),
      localizedDescription: (entry?.localizedDescription || "").trim(),
    }))
    .filter((entry) => entry.localizedName && entry.localizedDescription);

  return {
    ...data,
    heroImageUrl: data.heroImageUrl || undefined,
    openingHours: data.openingHours || undefined,
    tags: (data.tags || []).filter(Boolean),
    galleryUrls: (data.galleryUrls || []).filter(Boolean),
    translations,
  };
}
