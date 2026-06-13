import HomeNavbar from "@/src/components/shared/layout/HomeNavbar";
import HeroSectionCinematicScroll from "./components/HeroSectionCinematicScroll";
import HeroSectionRealMap from "./components/HeroSectionRealMap";
import HowItWorks from "./components/HowItWorks";
import TopDestinations from "./components/TopDestinations";
import AIShowcase from "./components/AIShowcase";
import FeaturedItineraries from "./components/FeaturedItineraries";
import GuideSpotlight from "./components/GuideSpotlight";
import JoinUs from "./components/JoinUs";
import Footer from "@/src/components/shared/layout/Footer";

export default function HomeModule() {
  return (
    <main className="bg-background text-foreground overflow-x-hidden min-h-screen">
      <HomeNavbar />
      <HeroSectionCinematicScroll />
      <HeroSectionRealMap />
      <HowItWorks />
      <TopDestinations />
      <AIShowcase />
      <FeaturedItineraries />
      <GuideSpotlight />
      <JoinUs />
      <Footer />
    </main>
  );
}
