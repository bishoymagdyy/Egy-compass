"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";
import { TablePaginationFooter } from "@/src/components/shared/ui/TablePaginationFooter";
import { ConfirmationDialog } from "@/src/components/shared/ui/ConfirmationDialog";

import { useUsers, useSuspendUser } from "../hooks/useUsers";
import { UserFilters } from "./list/UserFilters";
import { UserTable } from "./list/UserTable";
import { UserDetailModal } from "./details/UserDetailModal";

/**
 * Main User Management Module
 * Orchestrates filters, data fetching, and table display.
 */
export function UserList() {
  const t = useTranslations("Users");

  // State for filters
  const [filters, setFilters] = useState({
    page: 1,
    limit: 10,
    search: "",
  });

  // State for actions
  const [suspendDialog, setSuspendDialog] = useState({
    isOpen: false,
    user: null,
  });

  const [detailModal, setDetailModal] = useState({
    isOpen: false,
    userId: null,
  });

  // Hooks
  const { data, isLoading, isError, refetch } = useUsers(filters);
  const { mutate: toggleSuspension, isLoading: isSuspending } = useSuspendUser();

  const users = data?.results || [];
  const pagination = data?.pagination || {};
  const totalPages = pagination.totalPages || 1;

  // Handlers
  const handleSearchChange = (e) => {
    setFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }));
  };

  const handlePageChange = (page) => {
    setFilters((prev) => ({ ...prev, page }));
  };

  const openSuspendDialog = (user) => {
    setSuspendDialog({ isOpen: true, user });
  };

  const closeSuspendDialog = () => {
    setSuspendDialog({ isOpen: false, user: null });
  };

  const openDetailModal = (userId) => {
    setDetailModal({ isOpen: true, userId });
  };

  const closeDetailModal = () => {
    setDetailModal({ isOpen: false, userId: null });
  };

  const handleSuspendConfirm = () => {
    if (suspendDialog.user) {
      toggleSuspension(suspendDialog.user._id, {
        onSuccess: () => closeSuspendDialog(),
      });
    }
  };

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center p-20 text-center opacity-40">
        <Typography.Body>{t("error_fetch") || "Historical record retrieval failed."}</Typography.Body>
        <Button variant="link" onClick={() => refetch()} className="text-primary mt-2">
          {t("try_again") || "Try Again"}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search & Global Actions */}
      <UserFilters
        search={filters.search}
        onSearchChange={handleSearchChange}
        onRefetch={refetch}
      />

      {/* Main Data Table & Pagination */}
      <TableContainer>
        <UserTable
          users={users}
          isLoading={isLoading}
          onSuspend={openSuspendDialog}
          onView={openDetailModal}
        />
        {!isLoading && users.length > 0 && (
          <TablePaginationFooter
            pagination={pagination}
            onPageChange={handlePageChange}
            itemNameKey="table.users"
            namespace="Users"
          />
        )}
      </TableContainer>

      {/* Action Dialogs & Modals */}
      <UserDetailModal
        isOpen={detailModal.isOpen}
        onClose={closeDetailModal}
        userId={detailModal.userId}
      />

      <ConfirmationDialog
        isOpen={suspendDialog.isOpen}
        onClose={closeSuspendDialog}
        onConfirm={handleSuspendConfirm}
        title={suspendDialog.user?.isSuspended ? t("dialogs.unsuspend_title") : t("dialogs.suspend_title")}
        message={suspendDialog.user?.isSuspended ? t("dialogs.unsuspend_desc") : t("dialogs.suspend_desc")}
        confirmText={suspendDialog.user?.isSuspended ? t("actions.unsuspend") : t("actions.suspend")}
        cancelText={t("actions.cancel")}
        variant={suspendDialog.user?.isSuspended ? "primary" : "danger"}
        isLoading={isSuspending}
      />
    </div>
  );
}

function TableContainer({ children }) {
  return (
    <div className="border border-outline-variant/10 rounded-2xl overflow-hidden bg-surface-container-low shadow-sm flex flex-col">
      {children}
    </div>
  );
}
