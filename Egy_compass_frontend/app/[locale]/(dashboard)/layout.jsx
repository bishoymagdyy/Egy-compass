import HomeNavbar from "@/src/components/shared/layout/HomeNavbar";
import Footer from "@/src/components/shared/layout/Footer";

export default function TouristDashboardLayout({ children }) {
  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
      <HomeNavbar />
      <main className="flex-grow flex flex-col">
        {children}
      </main>
      <Footer />
    </div>
  );
}
