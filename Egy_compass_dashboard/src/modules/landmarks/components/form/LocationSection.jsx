import React from "react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Input } from "@/src/components/shared/ui/Input";
import { Select } from "@/src/components/shared/ui/Select";
import { MapPin } from "lucide-react";

const LocationMapPicker = dynamic(
  () => import("./LocationMapPicker").then((mod) => mod.LocationMapPicker),
  { ssr: false }
);

export const EGYPT_CITIES = [
  "Cairo", "Giza", "Alexandria", "Luxor", "Aswan", "Fayoum", "Siwa",
  "Dakahlia", "Red_Sea", "Beheira", "Gharbia", "Ismailia", "Monufia", "Minya",
  "Qalyubia", "New_Valley", "Suez", "Assiut", "Beni_Suef", "Port_Said", "Damietta",
  "Sharkia", "South_Sinai", "Kafr_El_Sheikh", "Matrouh", "Qena", "North_Sinai", "Sohag"
];

export function LocationSection({ register, errors, setValue, watch }) {
  const t = useTranslations("Landmarks.form");
  const ts = useTranslations("Landmarks.form_sections");
  const tc = useTranslations("Cities");
  const lat = Number(watch("location.lat"));
  const lng = Number(watch("location.lng"));
  const handlePick = (nextLat, nextLng) => {
    setValue("location.lat", Number(nextLat.toFixed(6)), { shouldDirty: true, shouldValidate: true });
    setValue("location.lng", Number(nextLng.toFixed(6)), { shouldDirty: true, shouldValidate: true });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-5">
          <div className="space-y-1.5">
            <Typography.Body className="text-[10px] font-mono uppercase tracking-[0.2em] opacity-40">
              {t("city_label")}
            </Typography.Body>
            <Select
              {...register("location.city")}
              className="h-11 bg-surface-container-high border-outline-variant/10 focus:border-primary/30"
            >
              <option value="">{t("city_label")}...</option>
              {EGYPT_CITIES.map((city) => (
                <option key={city} value={city}>{tc(city)}</option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Typography.Body className="text-[10px] font-mono uppercase tracking-[0.2em] opacity-40">
              {t("address_label")}
            </Typography.Body>
            <Input
              {...register("location.address")}
              placeholder={t("address_label")}
              className="h-11 bg-surface-container-high border-outline-variant/10 focus:border-primary/30"
            />
          </div>

          <div className="grid grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <Typography.Body className="text-[10px] font-mono uppercase tracking-[0.2em] opacity-40">
                {t("lat_label")}
              </Typography.Body>
              <Input
                {...register("location.lat")}
                type="number"
                step="any"
                className="h-11 bg-surface-container-high border-outline-variant/10 focus:border-primary/30 font-mono text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Typography.Body className="text-[10px] font-mono uppercase tracking-[0.2em] opacity-40">
                {t("lng_label")}
              </Typography.Body>
              <Input
                {...register("location.lng")}
                type="number"
                step="any"
                className="h-11 bg-surface-container-high border-outline-variant/10 focus:border-primary/30 font-mono text-xs"
              />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-outline-variant/10 bg-surface-container p-5 flex flex-col gap-4">
          <div>
            <Typography.HeaderMono className="text-[10px] uppercase tracking-[0.2em] opacity-40 mb-3">
              {ts("geospatial_snapshot")}
            </Typography.HeaderMono>
            <div className="aspect-[4/3] rounded-xl border border-outline-variant/10 overflow-hidden">
              <LocationMapPicker lat={lat} lng={lng} onPick={handlePick} />
            </div>
            <div className="mt-3 text-center">
              <Typography.Body className="text-xs opacity-60 flex items-center justify-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-primary" />
                {Number.isFinite(lat) && Number.isFinite(lng)
                  ? `${lat.toFixed(5)}, ${lng.toFixed(5)}`
                  : ts("map_instruction")}
              </Typography.Body>
            </div>
          </div>
          <Typography.Body className="text-[10px] opacity-50 leading-relaxed uppercase tracking-wide">
            {ts("map_instruction")}
          </Typography.Body>
        </div>
      </div>

      {(errors.location?.city || errors.location?.address || errors.location?.lat || errors.location?.lng) && (
        <div className="text-[10px] font-mono text-error uppercase tracking-wider">
          {ts("location_error")}
        </div>
      )}
    </div>
  );
}
