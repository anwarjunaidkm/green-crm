import EditCustomer from "@/components/Customers/EditCustomer";

interface EditCustomerPageProps {
  params: Promise<{ id: string }> | { id: string };
}

export const metadata = {
  title: "Edit Customer | GreenVedha CRM",
  description: "Edit customer details in GreenVedha CRM",
};

export default async function EditCustomerPage({
  params,
}: EditCustomerPageProps) {
  const resolvedParams = await Promise.resolve(params);
  return <EditCustomer customerId={resolvedParams.id} />;
}
