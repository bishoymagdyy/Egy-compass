import NotificationsPage from "@/src/modules/notifications/components/NotificationsPage";
import HomeNavbar from "@/src/components/shared/layout/HomeNavbar";
import Footer from "@/src/components/shared/layout/Footer";

export const metadata = {
  title: "Notifications | Egy-Compass",
  description: "View your recent notifications.",
};

export default function Page() {
  return (
    <div className="min-h-screen flex flex-col">
      <HomeNavbar />
      
      {/* 
        Add a pt-24 (padding top) so the content isn't hidden behind the fixed navbar.
        The flex-1 makes sure it expands to push the footer down.
      */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 pt-28 pb-12">
        <NotificationsPage />
      </main>

      <Footer />
    </div>
  );
}
