"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { UserCheck, UserX, Eye } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/src/components/shared/ui/Table";
import { Badge } from "@/src/components/shared/ui/Badge";
import { Avatar } from "@/src/components/shared/ui/Avatar";
import { Skeleton } from "@/src/components/shared/ui/Skeleton";
import { cn } from "@/src/utils/cn";

export function UserTable({ users, isLoading, onSuspend, onView }) {
  const t = useTranslations("Users");

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t("table.name")}</TableHead>
          <TableHead>{t("table.email")}</TableHead>
          <TableHead className="text-center">{t("table.status")}</TableHead>
          <TableHead className="hidden md:table-cell">{t("table.joined")}</TableHead>
          <TableHead className="text-end">{t("table.actions")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {isLoading ? (
          [...Array(5)].map((_, i) => (
            <TableRow key={i}>
              <TableCell><Skeleton className="h-10 w-48" /></TableCell>
              <TableCell><Skeleton className="h-4 w-40" /></TableCell>
              <TableCell><Skeleton className="h-6 w-20 mx-auto" /></TableCell>
              <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-24" /></TableCell>
              <TableCell><Skeleton className="h-8 w-8 ms-auto" /></TableCell>
            </TableRow>
          ))
        ) : users.length === 0 ? (
          <TableRow>
            <TableCell colSpan={5} className="h-48 text-center opacity-40 italic">
              {t("empty")}
            </TableCell>
          </TableRow>
        ) : (
          users.map((user) => (
            <TableRow key={user._id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <Avatar 
                    src={user.profileImage} 
                    name={`${user.firstName} ${user.lastName}`}
                    className="w-10 h-10 border border-outline-variant/10 group-hover:border-primary/30 transition-colors shrink-0"
                  />
                  <div className="flex flex-col">
                    <Typography.Body className="font-semibold text-sm">
                      {user.firstName} {user.lastName}
                    </Typography.Body>
                  </div>
                </div>
              </TableCell>
              <TableCell className="break-all">
                <Typography.Body className="text-sm opacity-60">
                  {user.email}
                </Typography.Body>
              </TableCell>
              <TableCell className="text-center">
                <Badge 
                  variant={user.isSuspended ? "error" : "success"}
                  className="uppercase text-[9px] tracking-widest font-bold px-2 py-0.5 whitespace-nowrap"
                >
                  {user.isSuspended ? t("status.suspended") : t("status.active")}
                </Badge>
              </TableCell>
              <TableCell className="hidden md:table-cell whitespace-nowrap">
                <Typography.Body className="text-xs font-mono opacity-40">
                  {new Date(user.createdAt).toLocaleDateString()}
                </Typography.Body>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className={cn(
                      "h-8 w-8 transition-colors",
                      user.isSuspended ? "text-success hover:bg-success/10" : "text-error hover:bg-error/10"
                    )}
                    onClick={() => onSuspend(user)}
                    title={user.isSuspended ? t("actions.unsuspend") : t("actions.suspend")}
                  >
                    {user.isSuspended ? <UserCheck className="w-4 h-4" /> : <UserX className="w-4 h-4" />}
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-on-surface/40 hover:text-primary"
                    onClick={() => onView(user.slug || user._id)}
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
