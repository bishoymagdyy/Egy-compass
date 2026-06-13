import React from "react";
import { useTranslations } from "next-intl";
import { Zap, CreditCard, ShoppingBag, ShieldCheck, Edit3, Globe, Lock, Trash2 } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";
import LoginRequiredModal from "@/src/modules/explore/components/LoginRequiredModal";
import { ConfirmationDialog } from "@/src/components/shared/ui/ConfirmationDialog";

export default function ItinerarySummaryCard({ 
  itinerary, 
  isAuthenticated, 
  isOwner, 
  onBook, 
  onCancel, 
  onClone,
  onSmartStart,
  onEdit,
  onTogglePublic,
  onDelete,
  isBooking, 
  isCancelling,
  isCloning,
  isToggling,
  isDeleting
}) {
  const t = useTranslations("Itineraries.Detail");
  const [showLoginModal, setShowLoginModal] = React.useState(false);

  const subtotal = itinerary.totalSubtotal || 0;
  const discount = itinerary.totalDiscount || 0;
  const total = itinerary.totalEstimatedPrice || 0;

  const hasDiscount = discount > 0;
  const discountPercent = subtotal > 0 ? Math.round((discount / subtotal) * 100) : 0;

  const handleBookClick = () => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }
    onBook();
  };

  const handleCloneClick = () => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }
    onClone();
  };

  return (
    <div className="bg-surface-container rounded-3xl p-6 lg:p-8 border border-outline-variant/20 shadow-xl sticky top-[120px]">
      <Typography.Headline level={3} className="text-xl font-black text-on-surface mb-6 flex items-center gap-2">
        <ShoppingBag className="text-primary" size={20} />
        {t("summary", { defaultValue: "Booking Summary" })}
      </Typography.Headline>

      {/* Pricing Rows */}
      <div className="space-y-4 mb-4 border-b border-outline-variant/10 pb-6">
        <div className="flex justify-between items-center text-sm">
          <span className="text-on-surface-variant">{t("subtotal", { defaultValue: "Subtotal" })}</span>
          <span className="font-mono font-bold">{subtotal.toLocaleString()} EGP</span>
        </div>
        
        {hasDiscount && (
          <div className="flex justify-between items-center text-sm text-primary">
            <span className="flex items-center gap-1.5">
              <Zap size={14} />
              {t("discount", { defaultValue: "Package Discount" })} ({discountPercent}%)
            </span>
            <span className="font-mono font-bold">-{discount.toLocaleString()} EGP</span>
          </div>
        )}
      </div>



      {/* Total Row */}
      <div className="flex justify-between items-end mb-8">
        <span className="text-base font-bold text-on-surface uppercase tracking-widest">{t("total", { defaultValue: "Total" })}</span>
        <div className="text-right">
          <Typography.Headline level={2} className="text-3xl font-black text-on-surface">
            {total.toLocaleString()}
          </Typography.Headline>
          <span className="text-xs font-mono font-bold text-on-surface-variant uppercase tracking-widest">EGP</span>
        </div>
      </div>

      {/* Trust Badges */}
      <div className="flex items-center justify-center gap-4 mb-8 bg-surface-container-highest py-3 rounded-xl border border-outline-variant/10">
        <div className="flex items-center gap-1.5 text-[10px] uppercase font-mono font-bold tracking-widest text-on-surface-variant">
          <ShieldCheck size={14} className="text-primary" /> {t("secure", { defaultValue: "Secure" })}
        </div>
        <div className="flex items-center gap-1.5 text-[10px] uppercase font-mono font-bold tracking-widest text-on-surface-variant">
          <CreditCard size={14} className="text-primary" /> {t("easy_pay", { defaultValue: "Easy Pay" })}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3">
        {/* If Not Owner, can Book (Smart Start) */}
        {!isOwner && (
          <Button
            onClick={() => {
              if (!isAuthenticated) {
                setShowLoginModal(true);
                return;
              }
              onSmartStart();
            }}
            isLoading={isCloning}
            className="w-full text-sm h-14"
          >
            {t("book_this_trip", { defaultValue: "Book This Trip" })}
          </Button>
        )}

        {/* If Owner and Draft, can Book */}
        {isOwner && itinerary.status === "Draft" && (
          <Button
            onClick={handleBookClick}
            isLoading={isBooking}
            className="w-full text-sm h-14"
          >
            {t("book", { defaultValue: "Book Package" })}
          </Button>
        )}

        {isOwner && itinerary.status === "Confirmed" && (
          <ConfirmationDialog
            title={t("cancel_confirm_title", { defaultValue: "Cancel Package?" })}
            description={t("cancel_confirm_desc", { defaultValue: "This will cancel all associated bookings. Refund policies apply." })}
            onConfirm={onCancel}
            confirmText={t("cancel", { defaultValue: "Cancel Package" })}
            variant="destructive"
          >
            <Button
              variant="outline"
              isLoading={isCancelling}
              className="w-full text-error border-error/30 hover:bg-error hover:text-on-error"
            >
              {t("cancel", { defaultValue: "Cancel Package" })}
            </Button>
          </ConfirmationDialog>
        )}

        {/* If Owner, Manage Actions */}
        {isOwner && (
          <div className="pt-4 mt-4 border-t border-outline-variant/10 space-y-3">
            <Typography.Body className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-2 text-center lg:text-left">
              {t("manage_trip", { defaultValue: "Manage Trip" })}
            </Typography.Body>
            
            {itinerary.status === "Draft" && (
              <Button
                variant="outline"
                onClick={onEdit}
                className="w-full text-sm h-12"
              >
                <Edit3 size={16} className="mr-2" />
                {t("edit", { defaultValue: "Edit Details" })}
              </Button>
            )}

            {itinerary.status === "Confirmed" && (
              <Button
                variant="outline"
                onClick={onTogglePublic}
                isLoading={isToggling}
                className="w-full text-sm h-12"
              >
                {itinerary.isPublic ? (
                  <><Lock size={16} className="mr-2" /> {t("make_private", { defaultValue: "Make Private" })}</>
                ) : (
                  <><Globe size={16} className="mr-2" /> {t("make_public", { defaultValue: "Make Public" })}</>
                )}
              </Button>
            )}
            
            <ConfirmationDialog
              title={t("delete_confirm_title", { defaultValue: "Delete Itinerary?" })}
              description={t("delete_confirm_desc", { defaultValue: "This action cannot be undone." })}
              onConfirm={onDelete}
              confirmText={t("delete", { defaultValue: "Delete" })}
              variant="destructive"
            >
              <Button
                variant="outline"
                className="w-full text-error border-error/30 hover:bg-error hover:text-on-error h-12"
              >
                {isDeleting ? <span className="animate-spin text-lg">↻</span> : <><Trash2 size={16} className="mr-2" /> {t("delete", { defaultValue: "Delete Trip" })}</>}
              </Button>
            </ConfirmationDialog>
          </div>
        )}
      </div>

      {/* Login Modal */}
      {showLoginModal && (
        <LoginRequiredModal
          onClose={() => setShowLoginModal(false)}
          message={t("login_to_book", { defaultValue: "Please log in or create an account to book this itinerary package." })}
        />
      )}
    </div>
  );
}
