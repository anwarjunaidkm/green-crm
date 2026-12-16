import UpdateOrderStatusContainer from "@/Containers/OrderContainer/UpdateOrderStatusContainer";

interface PageProps {
  params: Promise<{ id: string }> | { id: string };
}

export const metadata = {
  title: "Update Order Status | GreenVedha CRM",
  description: "Update order status and schedule follow-up in GreenVedha CRM",
};

export default async function UpdateOrderStatusPage({ params }: PageProps) {
  const resolvedParams = await Promise.resolve(params);
  return <UpdateOrderStatusContainer orderId={resolvedParams.id} />;
}
