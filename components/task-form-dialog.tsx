"use client";

import { useId, type SubmitEvent } from "react";
import { LoaderCircleIcon } from "lucide-react";
import { createTask, updateTask } from "@/app/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { useDialogAction } from "@/components/use-dialog-action";
import {
  DESCRIPTION_MAX_LENGTH,
  TASK_STATUSES,
  TITLE_MAX_LENGTH,
  type Task,
} from "@/lib/task";

type TaskFormDialogProps = {
  // 省略すると新規追加になる
  task?: Task;
  onClose: () => void;
};

export function TaskFormDialog({ task, onClose }: TaskFormDialogProps) {
  const formId = useId();
  const { error, isPending, run } = useDialogAction(onClose);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    // form の action に渡すと、エラー時にも入力がリセットされてしまう
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    run(() => (task ? updateTask(task.id, formData) : createTask(formData)));
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onClose()}
      // 外側の誤クリックで入力内容が消えないようにする
      disablePointerDismissal
    >
      <DialogContent showCloseButton={false} className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{task ? "タスクを編集" : "新しいタスク"}</DialogTitle>
          <DialogDescription>
            {task
              ? "内容を変更できます。ステータスを変えると列を移動します。"
              : "タスクの内容とステータスを入力してください。"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex min-w-0 flex-col gap-4">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor={`${formId}-title`}>タイトル</FieldLabel>
              <Input
                id={`${formId}-title`}
                name="title"
                required
                maxLength={TITLE_MAX_LENGTH}
                defaultValue={task?.title}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor={`${formId}-description`}>説明</FieldLabel>
              <Textarea
                id={`${formId}-description`}
                name="description"
                maxLength={DESCRIPTION_MAX_LENGTH}
                defaultValue={task?.description}
                className="max-h-[40vh] min-h-24"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor={`${formId}-status`}>ステータス</FieldLabel>
              <NativeSelect
                id={`${formId}-status`}
                name="status"
                defaultValue={task?.status}
                className="w-full"
              >
                {TASK_STATUSES.map(({ value, label }) => (
                  <NativeSelectOption key={value} value={value}>
                    {label}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Field>
            <FieldError>{error}</FieldError>
          </FieldGroup>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              キャンセル
            </DialogClose>
            <Button type="submit" disabled={isPending}>
              {isPending && (
                <LoaderCircleIcon
                  data-icon="inline-start"
                  className="animate-spin"
                />
              )}
              {task ? "保存" : "追加"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
