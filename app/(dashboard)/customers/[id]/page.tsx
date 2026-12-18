import CustomerViewContainer from "@/Containers/CustomerContainer/CustomerViewContainer";

interface CustomerViewPageProps {
  params: Promise<{ id: string }> | { id: string };
}

export const metadata = {
  title: "Customer Details | GreenVedha CRM",
  description: "View customer profile and order history in GreenVedha CRM",
};

export default async function CustomerViewPage({
  params,
}: CustomerViewPageProps) {
  const resolvedParams = await Promise.resolve(params);
  return <CustomerViewContainer customerId={resolvedParams.id} />;
}
