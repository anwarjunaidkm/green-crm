import CustomerListContainer from "@/Containers/CustomerContainer/CustomerListContainer";

export const metadata = {
  title: "Customers | GreenVedha CRM",
  description: "View and manage customer directory in GreenVedha CRM",
};

export default function CustomersPage() {
  return <CustomerListContainer />;
}
