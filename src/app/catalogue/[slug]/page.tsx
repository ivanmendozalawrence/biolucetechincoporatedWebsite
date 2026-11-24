import React from "react";
import { notFound } from "next/navigation";
import { BIOLUCE_PRODUCTS, getProductBySlug } from "@/data/products";
import { ProductDetailView } from "@/components/ProductDetailView";

export function generateStaticParams() {
  return BIOLUCE_PRODUCTS.map((product) => ({
    slug: product.slug,
  }));
}

export default async function ProductSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) {
    notFound();
  }
  return <ProductDetailView product={product} />;
}
