import { Suspense } from "react";
import AddOrderContainer from "@/Containers/AddOrderContainer/AddOrderContainer";

export const metadata = {
  title: "Create Order | GreenVedha CRM",
  description: "Create a new order in GreenVedha CRM",
};

export default function AddOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[300px] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-green-200 border-t-[#176b32]" />
        </div>
      }
    >
      <AddOrderContainer />
    </Suspense>
  );
}
