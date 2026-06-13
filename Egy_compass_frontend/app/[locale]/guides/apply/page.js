import ApplyGuideModule from "@/src/modules/guides/components/ApplyGuideModule";
import HomeNavbar from "@/src/components/shared/layout/HomeNavbar";
import Footer from "@/src/components/shared/layout/Footer";

export const metadata = {
  title: "Become a Guide | Egy-Compass",
  description: "Apply to become a certified tour guide on Egy-Compass.",
};

export default function ApplyGuidePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <HomeNavbar />
      <main className="flex-1 w-full pt-32 pb-12 px-4">
        <ApplyGuideModule />
      </main>
      <Footer />
    </div>
  );
}
