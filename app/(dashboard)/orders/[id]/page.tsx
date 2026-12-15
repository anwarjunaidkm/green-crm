import OrderViewContainer from "@/Containers/OrderContainer/OrderViewContainer";

interface OrderViewPageProps {
  params: Promise<{ id: string }> | { id: string };
}

export const metadata = {
  title: "Order Details | GreenVedha CRM",
  description: "View order details in GreenVedha CRM",
};

export default async function OrderViewPage({ params }: OrderViewPageProps) {
  const resolvedParams = await Promise.resolve(params);
  return <OrderViewContainer orderId={resolvedParams.id} />;
}
