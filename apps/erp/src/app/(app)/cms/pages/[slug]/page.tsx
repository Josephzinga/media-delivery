import { PageSlugManager } from "@/components/pages/page-slug-manager";

export default async function PageSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <PageSlugManager slug={slug} />;
}
