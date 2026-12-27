import { Skeleton } from "@/components/ui/skeleton";
import { TASK_STATUSES } from "@/lib/task";

export function TaskBoardSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">読み込み中...</span>
      <div aria-hidden>
        <div className="mb-6 flex items-center justify-between">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-9 w-32" />
        </div>
        <div className="grid items-start gap-4 md:grid-cols-3">
          {TASK_STATUSES.map(({ value }) => (
            <div
              key={value}
              className="flex flex-col gap-3 rounded-2xl border bg-muted/50 p-3"
            >
              <Skeleton className="h-5 w-24 bg-foreground/10" />
              <Skeleton className="h-20 rounded-xl bg-foreground/5" />
              <Skeleton className="h-20 rounded-xl bg-foreground/5" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
