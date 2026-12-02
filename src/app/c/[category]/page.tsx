import { CategoryView, categoryMetadata } from "@/components/CategoryView";

export async function generateMetadata({ params }: PageProps<"/c/[category]">) {
  const { category } = await params;
  return categoryMetadata(category);
}

export default async function CategoryPage({ params, searchParams }: PageProps<"/c/[category]">) {
  const { category } = await params;
  return <CategoryView slug={category} searchParams={await searchParams} />;
}
