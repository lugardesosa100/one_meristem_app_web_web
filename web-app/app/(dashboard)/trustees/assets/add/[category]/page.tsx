import { notFound } from "next/navigation";
import { AddAssetContent } from "@/components/dashboard/pages/add-asset-content";
import { assetCategories } from "@/components/dashboard/trustees/asset-form-data";
import type { AssetCategory } from "@/components/dashboard/trustees/types";

interface AddAssetPageProps {
  params: Promise<{ category: string }>;
}

export async function generateStaticParams() {
  return assetCategories.map((category) => ({ category: category.id }));
}

export default async function AddAssetPage({ params }: AddAssetPageProps) {
  const { category } = await params;
  const match = assetCategories.find((c) => c.id === category);

  if (!match) {
    notFound();
  }

  return <AddAssetContent category={category as AssetCategory} />;
}
