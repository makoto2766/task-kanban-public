import { InboxIcon } from "lucide-react";
import { TaskCard } from "@/components/task-card";
import { Badge } from "@/components/ui/badge";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { cn } from "@/lib/utils";
import type { Task, TaskStatus } from "@/lib/task";

const STATUS_DOT_CLASSES: Record<TaskStatus, string> = {
  todo: "bg-status-todo",
  in_progress: "bg-status-in-progress",
  done: "bg-status-done",
};

type TaskColumnProps = {
  status: TaskStatus;
  label: string;
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
};

export function TaskColumn({
  status,
  label,
  tasks,
  onEdit,
  onDelete,
}: TaskColumnProps) {
  return (
    <section
      aria-label={label}
      className="min-w-0 rounded-2xl border bg-muted/50 p-3"
    >
      <div className="mb-3 flex items-center gap-2 px-1">
        <span
          aria-hidden
          className={cn("size-2 rounded-full", STATUS_DOT_CLASSES[status])}
        />
        <h2 className="text-sm font-semibold">{label}</h2>
        <Badge variant="outline" className="ml-auto bg-background tabular-nums">
          {tasks.length}
          <span className="sr-only">件</span>
        </Badge>
      </div>
      {tasks.length === 0 ? (
        <Empty className="border py-8">
          <EmptyHeader>
            <EmptyMedia variant="icon" className="text-muted-foreground">
              <InboxIcon />
            </EmptyMedia>
            <EmptyTitle className="font-normal text-muted-foreground">
              タスクはありません
            </EmptyTitle>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {tasks.map((task) => (
            <li key={task.id}>
              <TaskCard
                task={task}
                onEdit={() => onEdit(task)}
                onDelete={() => onDelete(task)}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
