import React from "react";
import { getTranslations } from "next-intl/server";
import { UserList } from "@/src/modules/users/components/UserList";
import { Typography } from "@/src/components/shared/ui/Typography";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Users" });
  return {
    title: `${t("title")} | Egy-Compass`,
    description: t("subtitle"),
  };
}

export default async function UsersPage() {
  const t = await getTranslations("Users");

  return (
    <main className="grow flex flex-col space-y-6 md:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Page Header */}
      <div className="flex flex-col gap-1">
        <Typography.Headline level={1} className="text-3xl font-serif italic text-primary mb-1">
          {t("title")}
        </Typography.Headline>
        <Typography.Body className="opacity-60 text-sm">
          {t("subtitle")}
        </Typography.Body>
      </div>

      {/* User Management Content */}
      <UserList />
    </main>
  );
}
