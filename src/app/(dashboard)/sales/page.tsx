import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { SalesView } from "@/features/sales/SalesView";

export default function SalesPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      }
    >
      <SalesView />
    </Suspense>
  );
}
