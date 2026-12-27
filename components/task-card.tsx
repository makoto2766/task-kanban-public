import { PencilIcon, Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Task } from "@/lib/task";

type TaskCardProps = {
  task: Task;
  onEdit: () => void;
  onDelete: () => void;
};

export function TaskCard({ task, onEdit, onDelete }: TaskCardProps) {
  return (
    <Card size="sm" className="shadow-xs transition-shadow hover:shadow-md">
      <CardHeader>
        <CardTitle className="min-w-0 pt-1 wrap-anywhere">
          <h3>{task.title}</h3>
        </CardTitle>
        {task.description && (
          <CardDescription className="col-span-full min-w-0 wrap-anywhere whitespace-pre-wrap">
            {task.description}
          </CardDescription>
        )}
        <CardAction className="row-span-1 flex text-muted-foreground">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`「${task.title}」を編集`}
            title="編集"
            onClick={onEdit}
          >
            <PencilIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`「${task.title}」を削除`}
            title="削除"
            onClick={onDelete}
            className="hover:bg-destructive/10 hover:text-destructive dark:hover:bg-destructive/20"
          >
            <Trash2Icon />
          </Button>
        </CardAction>
      </CardHeader>
    </Card>
  );
}
