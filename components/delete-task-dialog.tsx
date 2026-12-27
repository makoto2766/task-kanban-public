"use client";

import { LoaderCircleIcon, Trash2Icon } from "lucide-react";
import { deleteTask } from "@/app/actions";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { FieldError } from "@/components/ui/field";
import { useDialogAction } from "@/components/use-dialog-action";
import type { Task } from "@/lib/task";

type DeleteTaskDialogProps = {
  task: Task;
  onClose: () => void;
};

export function DeleteTaskDialog({ task, onClose }: DeleteTaskDialogProps) {
  const { error, isPending, run } = useDialogAction(onClose);

  return (
    <AlertDialog open onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive dark:bg-destructive/20">
            <Trash2Icon />
          </AlertDialogMedia>
          <AlertDialogTitle>タスクの削除</AlertDialogTitle>
          <AlertDialogDescription className="wrap-anywhere">
            「{task.title}」を削除しますか？この操作は取り消せません。
          </AlertDialogDescription>
        </AlertDialogHeader>
        <FieldError>{error}</FieldError>
        <AlertDialogFooter>
          <AlertDialogCancel>キャンセル</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isPending}
            onClick={() => run(() => deleteTask(task.id))}
          >
            {isPending && (
              <LoaderCircleIcon
                data-icon="inline-start"
                className="animate-spin"
              />
            )}
            削除する
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
