import React from "react";
import HomeNavbar from "@/src/components/shared/layout/HomeNavbar";
import Footer from "@/src/components/shared/layout/Footer";
import GuideDirectoryClient from "@/src/modules/guides/components/discover/GuideDirectoryClient";

export default function GuidesScreen() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <HomeNavbar />
      <main className="flex-1 pt-[88px]">
        <GuideDirectoryClient />
      </main>
      <Footer />
    </div>
  );
}
