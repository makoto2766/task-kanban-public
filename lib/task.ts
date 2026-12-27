export const TASK_STATUSES = [
  { value: "todo", label: "未着手" },
  { value: "in_progress", label: "進行中" },
  { value: "done", label: "完了" },
] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number]["value"];

export type Task = {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
};

export type TaskInput = Omit<Task, "id">;

// 上限は tasks テーブルの check 制約と揃える
export const TITLE_MAX_LENGTH = 100;
export const DESCRIPTION_MAX_LENGTH = 1000;

type ParseResult =
  | { ok: true; input: TaskInput }
  | { ok: false; error: string };

function readText(formData: FormData, name: string): string {
  const value = formData.get(name);
  // フォーム送信で改行が CRLF になり、入力欄の maxLength と文字数がずれるのを防ぐ
  return typeof value === "string" ? value.replace(/\r\n/g, "\n").trim() : "";
}

export function parseTaskForm(formData: FormData): ParseResult {
  const title = readText(formData, "title");
  const description = readText(formData, "description");
  const statusValue = readText(formData, "status");
  const status = TASK_STATUSES.find(({ value }) => value === statusValue);

  if (!title) {
    return { ok: false, error: "タイトルを入力してください" };
  }
  if (title.length > TITLE_MAX_LENGTH) {
    return {
      ok: false,
      error: `タイトルは${TITLE_MAX_LENGTH}文字以内で入力してください`,
    };
  }
  if (description.length > DESCRIPTION_MAX_LENGTH) {
    return {
      ok: false,
      error: `説明は${DESCRIPTION_MAX_LENGTH}文字以内で入力してください`,
    };
  }
  if (!status) {
    return { ok: false, error: "ステータスが正しくありません" };
  }
  return { ok: true, input: { title, description, status: status.value } };
}
