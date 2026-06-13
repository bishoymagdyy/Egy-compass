import LandmarkDetailClient from "@/src/modules/explore/components/LandmarkDetailClient";

export default async function LandmarkDetailPage({ params }) {
  // In Next.js 15, params is a Promise that must be awaited in Server Components
  const resolvedParams = await params;
  
  return <LandmarkDetailClient slug={resolvedParams.slug} />;
}
