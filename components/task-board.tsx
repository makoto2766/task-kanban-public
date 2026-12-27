"use client";

import { use, useState } from "react";
import { CircleAlertIcon, PlusIcon } from "lucide-react";
import { DeleteTaskDialog } from "@/components/delete-task-dialog";
import { TaskColumn } from "@/components/task-column";
import { TaskFormDialog } from "@/components/task-form-dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { TasksResult } from "@/lib/get-tasks";
import { TASK_STATUSES, type Task } from "@/lib/task";

type OpenDialog =
  | { type: "create" }
  | { type: "edit"; task: Task }
  | { type: "delete"; task: Task };

type TaskBoardProps = {
  tasksPromise: Promise<TasksResult>;
};

export function TaskBoard({ tasksPromise }: TaskBoardProps) {
  const result = use(tasksPromise);
  const [openDialog, setOpenDialog] = useState<OpenDialog | null>(null);
  const closeDialog = () => setOpenDialog(null);

  if (!result.ok) {
    return (
      <Alert variant="destructive">
        <CircleAlertIcon />
        <AlertTitle>タスクを読み込めませんでした</AlertTitle>
        <AlertDescription>
          時間をおいてページを再読み込みしてください
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <>
      <div className="mb-6 flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground tabular-nums">
          全{result.tasks.length}件
        </p>
        <Button size="lg" onClick={() => setOpenDialog({ type: "create" })}>
          <PlusIcon data-icon="inline-start" />
          タスクを追加
        </Button>
      </div>
      <div className="grid items-start gap-4 md:grid-cols-3">
        {TASK_STATUSES.map(({ value, label }) => (
          <TaskColumn
            key={value}
            status={value}
            label={label}
            tasks={result.tasks.filter((task) => task.status === value)}
            onEdit={(task) => setOpenDialog({ type: "edit", task })}
            onDelete={(task) => setOpenDialog({ type: "delete", task })}
          />
        ))}
      </div>
      {openDialog?.type === "create" && <TaskFormDialog onClose={closeDialog} />}
      {openDialog?.type === "edit" && (
        <TaskFormDialog task={openDialog.task} onClose={closeDialog} />
      )}
      {openDialog?.type === "delete" && (
        <DeleteTaskDialog task={openDialog.task} onClose={closeDialog} />
      )}
    </>
  );
}
