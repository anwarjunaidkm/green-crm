import EditOrder from "@/components/Orders/EditOrder";

interface EditOrderPageProps {
  params: Promise<{ id: string }> | { id: string };
}

export const metadata = {
  title: "Edit Order | GreenVedha CRM",
  description: "Edit order details in GreenVedha CRM",
};

export default async function EditOrderPage({ params }: EditOrderPageProps) {
  const resolvedParams = await Promise.resolve(params);
  return <EditOrder orderId={resolvedParams.id} />;
}
