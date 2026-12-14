import EditProduct from "@/components/Products/EditProduct";

interface EditProductPageProps {
  params: Promise<{ id: string }> | { id: string };
}

export const metadata = {
  title: "Edit Product | GreenVedha CRM",
  description: "Edit product details in GreenVedha CRM",
};

export default async function EditProductPage({
  params,
}: EditProductPageProps) {
  const resolvedParams = await Promise.resolve(params);
  return <EditProduct productId={resolvedParams.id} />;
}
