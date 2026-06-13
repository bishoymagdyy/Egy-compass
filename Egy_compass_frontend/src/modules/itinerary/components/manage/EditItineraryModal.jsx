import React, { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Edit3, X } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";
import { Input } from "@/src/components/shared/ui/Input";
import { MultiSelect } from "@/src/components/shared/ui/MultiSelect";
import { ImageUploader } from "@/src/components/shared/ImageUploader";
import { useUpdateItinerary } from "../../hooks/useItineraries";

const PREDEFINED_TAGS = [
  { value: "Ancient", label: "Ancient" },
  { value: "Pharaonic", label: "Pharaonic" },
  { value: "Islamic", label: "Islamic" },
  { value: "Coptic", label: "Coptic" },
  { value: "Modern", label: "Modern" },
  { value: "Museum", label: "Museum" },
  { value: "Temple", label: "Temple" },
  { value: "Tomb", label: "Tomb" },
  { value: "Pyramid", label: "Pyramid" },
  { value: "Nature", label: "Nature" },
  { value: "Adventure", label: "Adventure" },
  { value: "Relaxation", label: "Relaxation" },
  { value: "Family", label: "Family" },
  { value: "Couples", label: "Couples" },
  { value: "Luxury", label: "Luxury" }
];

export default function EditItineraryModal({ isOpen, onClose, itinerary }) {
  const t = useTranslations("Itineraries.Create"); // Reusing labels
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    tags: [],
    coverImageUrl: ""
  });

  // Pre-fill form when modal opens or itinerary changes
  useEffect(() => {
    if (itinerary && isOpen) {
      setFormData({
        title: itinerary.title || "",
        description: itinerary.description || "",
        tags: itinerary.tags || [],
        coverImageUrl: itinerary.coverImageUrl || ""
      });
    }
  }, [itinerary, isOpen]);

  const { mutate: updateItinerary, isLoading } = useUpdateItinerary({
    onSuccess: () => {
      onClose();
    }
  });

  if (!isOpen || !itinerary) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleTagsChange = (selectedValues) => {
    setFormData(prev => ({ ...prev, tags: selectedValues }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateItinerary({ id: itinerary._id, data: formData });
  };

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      
      {/* Modal Container */}
      <div className="relative w-full max-w-lg bg-surface-container-lowest rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-outline-variant/10 bg-surface-container-low">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <Edit3 size={20} />
            </div>
            <Typography.Headline level={3} className="text-xl font-bold">
              {t("edit_title", { defaultValue: "Edit Itinerary" })}
            </Typography.Headline>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-surface-variant transition-colors text-on-surface-variant">
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="space-y-1.5">
            <Typography.Body className="text-sm font-bold text-on-surface">
              {t("name_label", { defaultValue: "Trip Title" })} <span className="text-error">*</span>
            </Typography.Body>
            <Input
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. 3 Days in Historic Cairo"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Typography.Body className="text-sm font-bold text-on-surface">
              {t("desc_label", { defaultValue: "Description" })}
            </Typography.Body>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="A short overview of this trip..."
              className="w-full min-h-[100px] p-4 rounded-xl bg-surface-container border border-outline-variant/50 text-on-surface text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <Typography.Body className="text-sm font-bold text-on-surface">
              {t("tags_label", { defaultValue: "Tags" })}
            </Typography.Body>
            <MultiSelect
              value={formData.tags}
              onChange={(e) => handleTagsChange(e.target.value)}
              placeholder="Select themes..."
            >
              {PREDEFINED_TAGS.map((tag) => (
                <option key={tag.value} value={tag.value}>
                  {tag.label}
                </option>
              ))}
            </MultiSelect>
          </div>

          <div className="space-y-1.5">
            <Typography.Body className="text-sm font-bold text-on-surface">
              {t("cover_label", { defaultValue: "Cover Image" })}
            </Typography.Body>
            <ImageUploader
              defaultImage={formData.coverImageUrl}
              onSuccess={(url) => setFormData(prev => ({ ...prev, coverImageUrl: url }))}
              folder="/itineraries"
            />
          </div>

          {/* Footer actions */}
          <div className="flex items-center justify-end gap-3 pt-6 border-t border-outline-variant/10">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isLoading}>
              {t("save", { defaultValue: "Save Changes" })}
            </Button>
          </div>
        </form>

      </div>
    </div>
  );
}
