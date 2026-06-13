"use client";

import { useState, useRef } from "react";
import { toast } from "sonner";
import { UploadCloud, X, Loader2 } from "lucide-react";
import { uploadToCloud } from "../../utils/upload";

export function ImageUploader({ 
  onSuccess,   // Callback returning the URL: (url) => void 
  folder = "/egy-compass", 
  defaultImage = null,
  showPreview = true
}) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(defaultImage);
  const fileInputRef = useRef(null);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    
    try {
      // Calls the extracted utility function directly
      const url = await uploadToCloud(file, folder);
      
      if (showPreview) {
        setPreview(url);
      }
      toast.success("Image uploaded successfully!");
      if (onSuccess) onSuccess(url);
      
    } catch (err) {
      toast.error(err.message || "Failed to upload image. Please try again.");
    } finally {
      setUploading(false);
      // Reset input so the same file can be selected again if removed
      if (fileInputRef.current) fileInputRef.current.value = ""; 
    }
  };

  const clearImage = () => {
    setPreview(null);
    if (onSuccess) onSuccess("");
  };

  return (
    <div className="w-full">
      {!preview || !showPreview ? (
        <div className="relative flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-outline-variant/30 rounded-xl bg-surface-container-high hover:bg-surface-container-highest transition-colors cursor-pointer group">
          
          {/* Native HTML file input replacing the bulky ImageKit Context provider */}
          <input
            type="file"
            accept="image/png, image/jpeg, image/webp"
            onChange={handleFileChange}
            ref={fileInputRef}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            disabled={uploading}
          />

          <div className="flex flex-col items-center justify-center pt-5 pb-6 text-on-surface/60 group-hover:text-primary transition-colors">
            {uploading ? (
              <>
                <Loader2 className="w-10 h-10 mb-3 animate-spin text-primary" />
                <p className="mb-2 text-sm font-semibold">Uploading to cloud...</p>
              </>
            ) : (
              <>
                <UploadCloud className="w-10 h-10 mb-3" />
                <p className="mb-2 text-sm font-semibold">Click or drag image to upload</p>
                <p className="text-xs opacity-70">PNG, JPG, WebP up to 5MB</p>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="relative w-full h-48 rounded-xl overflow-hidden border border-outline-variant/20 group bg-surface-container-high">
          <img 
            src={preview} 
            alt="Uploaded Preview" 
            className="w-full h-full object-cover transition-transform group-hover:scale-105" 
          />
          
          <div className="absolute inset-0 bg-background/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={(e) => { e.preventDefault(); clearImage(); }}
              className="bg-error/20 text-error hover:bg-error hover:text-white p-3 rounded-full transition-colors flex items-center gap-2 text-sm font-medium z-20"
            >
              <X className="w-5 h-5" />
              Remove
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
