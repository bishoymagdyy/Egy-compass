"use client";

import React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { 
  CalendarCheck, 
  CalendarX, 
  CreditCard, 
  Route, 
  RouteIcon, 
  UserPlus, 
  UserMinus,
  Bell,
  MapPin,
  Clock,
  CheckCircle2
} from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { cn } from "@/src/utils/cn";

const NOTIFICATION_ICONS = {
  BOOKING_CREATED: CalendarCheck,
  BOOKING_CANCELLED: CalendarX,
  PAYMENT_SUCCESS: CreditCard,
  ITINERARY_CONFIRMED: Route,
  ITINERARY_CANCELLED: RouteIcon,
  GUIDE_ASSIGNED: UserPlus,
  GUIDE_APPROVED: UserPlus,
  GUIDE_REJECTED: UserMinus,
  NEW_ASSIGNMENT: MapPin,
  ASSIGNMENT_CANCELLED: MapPin,
};

const NOTIFICATION_COLORS = {
  BOOKING_CREATED: "text-success bg-success/10",
  BOOKING_CANCELLED: "text-error bg-error/10",
  PAYMENT_SUCCESS: "text-success bg-success/10",
  ITINERARY_CONFIRMED: "text-primary bg-primary/10",
  ITINERARY_CANCELLED: "text-warning bg-warning/10",
  GUIDE_ASSIGNED: "text-primary bg-primary/10",
  GUIDE_APPROVED: "text-success bg-success/10",
  GUIDE_REJECTED: "text-error bg-error/10",
  NEW_ASSIGNMENT: "text-primary bg-primary/10",
  ASSIGNMENT_CANCELLED: "text-warning bg-warning/10",
};

function getRelativeTime(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);
  
  if (diffInSeconds < 60) return "Just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
  
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function getNotificationLink(notification) {
  if (!notification.referenceId || !notification.referenceType) return null;
  
  const baseLinks = {
    TourBooking: "/profile/bookings",
    Itinerary: "/itineraries",
    TourGuideProfile: "/guides",
  };
  
  return baseLinks[notification.referenceType] 
    ? `${baseLinks[notification.referenceType]}/${notification.referenceId}`
    : null;
}

/**
 * NotificationItem - Single notification row component
 */
export function NotificationItem({ notification, onRead, variant = "default" }) {
  const t = useTranslations("Notifications");
  
  const IconComponent = NOTIFICATION_ICONS[notification.type] || Bell;
  const colorClass = NOTIFICATION_COLORS[notification.type] || "text-primary bg-primary/10";
  const link = getNotificationLink(notification);
  
  // Get localized title and body from translation keys
  const getContent = () => {
    const titleKey = `types.${notification.type}`;
    const translatedTitle = t(titleKey);
    const title = translatedTitle === titleKey ? notification.title : translatedTitle;
    
    // For body, try translation key like "bodies.BOOKING_CREATED", fallback to DB body
    const bodyKey = `bodies.${notification.type}`;
    const translatedBody = t(bodyKey);
    const body = translatedBody === bodyKey ? notification.body : translatedBody;
    
    return { title, body };
  };
  
  const { title, body } = getContent();
  
  const handleClick = () => {
    if (!notification.isRead && onRead) {
      onRead(notification._id);
    }
  };

  const content = (
    <div 
      className={cn(
        "flex items-start gap-2 sm:gap-3 p-2 sm:p-3 rounded-lg sm:rounded-xl transition-all duration-200",
        notification.isRead 
          ? "bg-transparent hover:bg-surface-container" 
          : "bg-surface-container-high hover:bg-surface-container-high/80",
        variant === "compact" && "p-2"
      )}
    >
      {/* Icon */}
      <div className={cn(
        "w-8 h-8 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center shrink-0",
        colorClass
      )}>
        <IconComponent className="w-4 h-4 sm:w-5 sm:h-5" />
      </div>
      
      {/* Content */}
      <div className="flex-1 min-w-0">
        <Typography.Body className={cn(
          "text-xs sm:text-sm font-medium leading-tight",
          !notification.isRead && "text-primary"
        )}>
          {title}
        </Typography.Body>
        
        {variant !== "compact" && (
          <Typography.Body className="text-[10px] sm:text-xs text-on-surface/60 mt-0.5 sm:mt-1 line-clamp-1 sm:line-clamp-2">
            {body}
          </Typography.Body>
        )}
        
        <div className="flex items-center gap-1.5 sm:gap-2 mt-1 sm:mt-2">
          <Clock className="w-2.5 sm:w-3 h-2.5 sm:h-3 text-on-surface/40" />
          <Typography.HeaderMono className="text-[8px] sm:text-[9px] text-on-surface/40">
            {getRelativeTime(notification.createdAt)}
          </Typography.HeaderMono>
        </div>
      </div>
      
      {/* Mark as read indicator for unreads */}
      {!notification.isRead && (
        <div className="flex items-center gap-1.5 shrink-0 opacity-40 group-hover:opacity-100 hover:opacity-100 transition-opacity text-primary">
          <Typography.Body className="text-[9px] uppercase tracking-wider font-bold hidden sm:block">
            {t("mark_read") || "Mark Read"}
          </Typography.Body>
          <CheckCircle2 className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
        </div>
      )}
    </div>
  );

  if (link) {
    return (
      <Link 
        href={link} 
        className="block"
        onClick={handleClick}
      >
        {content}
      </Link>
    );
  }

  return (
    <div className="cursor-pointer" onClick={handleClick}>
      {content}
    </div>
  );
}