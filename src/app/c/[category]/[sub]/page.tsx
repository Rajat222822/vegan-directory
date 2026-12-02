import { CategoryView, categoryMetadata } from "@/components/CategoryView";

export async function generateMetadata({ params }: PageProps<"/c/[category]/[sub]">) {
  const { category, sub } = await params;
  return categoryMetadata(category, sub);
}

export default async function SubCategoryPage({ params, searchParams }: PageProps<"/c/[category]/[sub]">) {
  const { category, sub } = await params;
  return <CategoryView slug={category} subSlug={sub} searchParams={await searchParams} />;
}
