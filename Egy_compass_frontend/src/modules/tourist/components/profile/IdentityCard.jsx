import React from "react";
import { User, ShieldCheck } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { uploadToCloud } from "@/src/utils/upload";
import { useUpdateAvatar } from "@/src/modules/auth/hooks/useAuth";
import { toast } from "sonner";

export function IdentityCard({ user, t }) {
  const { mutate: updateAvatar, isPending: isUploadingAvatar } = useUpdateAvatar();

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const loadingToast = toast.loading(t("uploading_avatar", { defaultValue: "Uploading new avatar..." }));
      const url = await uploadToCloud(file, "/egy-compass/avatars");
      toast.dismiss(loadingToast);
      updateAvatar(url);
    } catch (err) {
      toast.error(t("upload_error", { defaultValue: "Failed to upload image to cloud." }));
    }
  };

  const getInitials = () => {
    if (!user) return "TE";
    if (user.firstName && user.lastName) {
      return (user.firstName[0] + user.lastName[0]).toUpperCase();
    }
    if (user.firstName) {
      return user.firstName.substring(0, 2).toUpperCase();
    }
    return "TE";
  };

  return (
    <div className="bg-surface-container rounded-3xl p-6 md:p-8 border border-outline-variant/10 shadow-sm flex flex-col items-center text-center relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-[60px] pointer-events-none" />
      
      <div className="relative shrink-0 w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-surface-container-high shadow-xl overflow-hidden bg-surface-container-highest flex items-center justify-center z-10 group/avatar cursor-pointer mb-6">
        <input 
          type="file" 
          accept="image/png, image/jpeg, image/webp"
          onChange={handleAvatarUpload}
          disabled={isUploadingAvatar}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
          title="Change Profile Picture"
        />
        {isUploadingAvatar ? (
          <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        ) : user?.profileImage ? (
          <img 
            src={user.profileImage} 
            alt="Avatar" 
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover group-hover/avatar:opacity-50 transition-opacity" 
          />
        ) : (
          <span className="text-primary font-mono font-bold text-4xl tracking-widest group-hover/avatar:opacity-50 transition-opacity">
            {getInitials()}
          </span>
        )}
        
        {/* Hover Overlay */}
        {!isUploadingAvatar && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover/avatar:opacity-100 transition-opacity pointer-events-none">
            <span className="text-white text-xs font-bold tracking-widest uppercase">
              {t("upload", { defaultValue: "Upload" })}
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 mb-1">
        <Typography.HeaderMono className="text-[10px] text-primary tracking-widest uppercase px-2 py-1 bg-primary/10 rounded font-bold">
          {t("tourist", { defaultValue: "Tourist" })}
        </Typography.HeaderMono>
        <ShieldCheck className="w-4 h-4 text-success" />
      </div>
      
      <Typography.Headline level={2} className="font-serif italic text-2xl md:text-3xl text-on-surface mb-1">
        {user ? `${user.firstName} ${user.lastName || ''}` : "Explorer"}
      </Typography.Headline>
      
      <Typography.Body className="text-on-surface/60 text-sm">
        {user?.email || "No email available"}
      </Typography.Body>
    </div>
  );
}
