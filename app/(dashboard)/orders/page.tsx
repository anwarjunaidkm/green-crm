import OrderListContainer from "@/Containers/OrderContainer/OrderListContainer";

export const metadata = {
  title: "Orders | GreenVedha CRM",
  description: "Manage and track all customer orders in GreenVedha CRM",
};

export default function OrdersPage() {
  return <OrderListContainer />;
}
