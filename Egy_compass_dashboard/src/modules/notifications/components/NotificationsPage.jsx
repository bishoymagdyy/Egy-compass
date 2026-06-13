"use client";

import React, { useState } from "react";
import { TablePaginationFooter } from "@/src/components/shared/ui/TablePaginationFooter";
import { 
  useNotifications, 
  useMarkNotificationRead,
  useMarkAllNotificationsRead 
} from "@/src/modules/notifications/hooks/useNotifications";
import { notificationsService } from "../services/notifications.service";
import { toast } from "sonner";
import { NotificationsHeader } from "./NotificationsHeader";
import { NotificationsFilter } from "./NotificationsFilter";
import { NotificationsList } from "./NotificationsList";

/**
 * NotificationsPage - Full notifications list page
 */
export default function NotificationsPage() {
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const limit = 15;
  
  // Build query params
  const queryParams = {
    page,
    limit,
    ...(filter === "unread" && { isRead: "false" }),
    ...(filter === "read" && { isRead: "true" }),
  };
  
  const { data, isLoading, isError, refetch } = useNotifications(queryParams);
  const { mutate: markAsRead, isPending: isMarkingRead } = useMarkNotificationRead();
  const { mutate: markAllRead, isPending: isMarkingAll } = useMarkAllNotificationsRead();
  const [isCreatingTest, setIsCreatingTest] = useState(false);
  
  const notifications = data?.results || [];
  const pagination = data?.pagination || {};
  const totalPages = pagination?.totalPages || 1;
  const unreadCount = data?.unreadCount || 0;

  const createTestNotification = async () => {
    setIsCreatingTest(true);
    try {
      const result = await notificationsService.createTestNotification();
      if (result.success) {
        toast.success('Test notification created!');
        refetch();
      } else {
        toast.error(result.message || 'Failed to create notification');
      }
    } catch (error) {
      toast.error('Failed to create test notification');
    } finally {
      setIsCreatingTest(false);
    }
  };
  
  const handlePageChange = (newPage) => {
    setPage(newPage);
  };
  
  const handleFilterChange = (value) => {
    if (value) {
      setFilter(value);
      setPage(1);
    }
  };
  
  const handleMarkAsRead = (id) => {
    if (!isMarkingRead) {
      markAsRead(id);
    }
  };

  return (
    <main className="grow flex flex-col space-y-4 md:space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 p-4 md:p-0">
      <NotificationsHeader
        unreadCount={unreadCount}
        onMarkAllRead={() => markAllRead()}
        isMarkingAllRead={isMarkingAll}
        onCreateTest={createTestNotification}
        isCreatingTest={isCreatingTest}
      />
      
      <NotificationsFilter
        filter={filter}
        onFilterChange={handleFilterChange}
        unreadCount={unreadCount}
      />
      
      <div className="grow">
        <NotificationsList
          notifications={notifications}
          isLoading={isLoading}
          isError={isError}
          onRetry={() => refetch()}
          onRead={handleMarkAsRead}
          filterState={filter}
        />
      </div>
      
      {/* Pagination */}
      {!isLoading && !isError && totalPages > 1 && (
        <div className="py-4 md:py-8 flex justify-center w-full">
          <TablePaginationFooter 
            pagination={pagination} 
            onPageChange={handlePageChange}
            itemNameKey="table.notifications"
            namespace="Notifications"
          />
        </div>
      )}
    </main>
  );
}