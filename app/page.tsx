import type { Metadata } from "next";
import { Suspense } from "react";
import { SquareKanbanIcon } from "lucide-react";
import { TaskBoard } from "@/components/task-board";
import { TaskBoardSkeleton } from "@/components/task-board-skeleton";
import { getTasks } from "@/lib/get-tasks";

export const metadata: Metadata = {
  title: "タスクカンバン",
  description: "タスクをステータスごとに管理するカンバンボード",
};

export default function Home() {
  // await せずに渡し、見出しを先に表示して一覧をストリーミングする
  const tasksPromise = getTasks();

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-8 flex items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
          <SquareKanbanIcon aria-hidden className="size-5" />
        </div>
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            タスクカンバン
          </h1>
          <p className="text-sm text-muted-foreground">
            タスクをステータスごとに管理
          </p>
        </div>
      </header>
      <Suspense fallback={<TaskBoardSkeleton />}>
        <TaskBoard tasksPromise={tasksPromise} />
      </Suspense>
    </main>
  );
}
