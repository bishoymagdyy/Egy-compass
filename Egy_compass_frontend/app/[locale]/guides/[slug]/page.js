import GuideProfileClient from "@/src/modules/guides/components/profile/GuideProfileClient";

export default async function GuideProfilePage({ params }) {
  // In Next.js 15, params is a Promise that must be awaited in Server Components
  const resolvedParams = await params;
  
  return <GuideProfileClient slug={resolvedParams.slug} />;
}
