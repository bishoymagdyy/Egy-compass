"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useParams } from "next/navigation";
import { 
  Save, 
  Info,
  Globe,
  MapPin,
  Image as ImageIcon,
  History,
} from "lucide-react";
import { useRouter } from "@/src/i18n/navigation";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";
import { Card } from "@/src/components/shared/ui/Card";
import { Skeleton } from "@/src/components/shared/ui/Skeleton";
import { landmarkSchema } from "@/src/modules/landmarks/validators/landmarks.schema";
import { useLandmark, useUpdateLandmark } from "@/src/modules/landmarks/hooks/useLandmarks";
import { BasicInfoForm } from "@/src/modules/landmarks/components/form/BasicInfoForm";
import { TranslationsSection } from "@/src/modules/landmarks/components/form/TranslationsSection";
import { LocationSection } from "@/src/modules/landmarks/components/form/LocationSection";
import { ImagesForm } from "@/src/modules/landmarks/components/form/ImagesForm";
import { LandmarkSectionHeader } from "@/src/modules/landmarks/components/form/LandmarkSectionHeader";
import { LandmarkFormHeader } from "@/src/modules/landmarks/components/form/LandmarkFormHeader";

/**
 * Edit Landmark Page
 * "Preserving Historical Integrity"
 */
export default function EditLandmarkPage() {
  const t = useTranslations("Landmarks.form");
  const router = useRouter();
  const { id } = useParams();
  
  // Fetch landmark data
  const { data: landmark, isLoading: isFetching, isError } = useLandmark(id);
  const { mutate: updateLandmark, isPending } = useUpdateLandmark();

  // Initialize Form
  const { 
    register, 
    handleSubmit, 
    formState: { errors, isDirty }, 
    setValue, 
    reset,
    watch 
  } = useForm({
    resolver: zodResolver(landmarkSchema)
  });

  // Hydrate form when data is loaded
  useEffect(() => {
    if (landmark) {
      // Ensure all 3 translations exist even if backend only has some
      const baseTranslations = [
        { languageCode: "EN", localizedName: "", localizedDescription: "" },
        { languageCode: "AR", localizedName: "", localizedDescription: "" },
        { languageCode: "FR", localizedName: "", localizedDescription: "" }
      ];
      
      const mergedTranslations = baseTranslations.map(base => {
        const existing = landmark.translations?.find(t => t.languageCode === base.languageCode);
        return existing || base;
      });

      reset({
        ...landmark,
        translations: mergedTranslations
      });
    }
  }, [landmark, reset]);

  const onSubmit = (data) => {
    updateLandmark({ id, payload: buildLandmarkPayload(data) }, {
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

  if (isFetching) return <EditLoadingSkeleton />;
  if (isError) return <EditErrorState onRetry={() => router.refresh()} />;

  return (
    <form onSubmit={handleSubmit(onSubmit, onInvalidSubmit)} className="grow w-full max-w-[1400px] mx-auto flex flex-col space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-16">
      <LandmarkFormHeader
        modeLabel="Registry Update"
        title={t("edit_title")}
        discardLabel="Cancel"
        submitLabel={t("submit_update")}
        submitDisabled={isPending || !isDirty}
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
          Curation Console
        </Typography.HeaderMono>
        <Typography.Headline level={3} className="text-2xl md:text-3xl font-serif italic text-primary mb-2">
          Refine Landmark Record
        </Typography.Headline>
        <Typography.Body className="text-sm opacity-65 max-w-3xl">
          Update identity, location, multilingual content, and media while preserving archival consistency.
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
                <Typography.Body className="text-[10px] leading-relaxed opacity-65 uppercase tracking-wide">
                  Changes are versioned. Save updates only after confirming translated names and coordinates.
                </Typography.Body>
              </div>
           </Card>
        </div>
      </div>
    </form>
  );
}

function EditLoadingSkeleton() {
    return (
        <div className="space-y-8 p-4 md:p-8">
            <div className="flex items-center gap-4">
                <Skeleton className="h-10 w-10 rounded-xl" />
                <div>
                   <Skeleton className="h-4 w-24 mb-2" />
                   <Skeleton className="h-8 w-48" />
                </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-8 space-y-8">
                    <Skeleton className="h-72 w-full rounded-2xl" />
                    <Skeleton className="h-96 w-full rounded-2xl" />
                </div>
                <div className="lg:col-span-4">
                    <Skeleton className="h-[500px] w-full rounded-2xl" />
                </div>
            </div>
        </div>
    );
}

function EditErrorState({ onRetry }) {
    return (
        <div className="grow flex flex-col items-center justify-center p-20 text-center opacity-40">
           <Typography.Body>Historical record transmission failed.</Typography.Body>
           <Button variant="link" onClick={onRetry} className="text-primary mt-2">Try Again</Button>
        </div>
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
