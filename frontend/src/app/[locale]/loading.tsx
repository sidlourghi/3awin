import { Skeleton } from "@/components/ui";

export default function Loading() {
  return <div className="space-y-3" aria-busy="true"><Skeleton className="h-10 w-1/2" /><Skeleton className="h-48 w-full" /></div>;
}
