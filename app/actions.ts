"use server";

import { refresh } from "next/cache";
import { supabase } from "@/lib/supabase";
import { parseTaskForm } from "@/lib/task";

export type ActionResult = { ok: true } | { ok: false; error: string };

const SAVE_ERROR = "保存できませんでした。時間をおいて再度お試しください";
const DELETE_ERROR = "削除できませんでした。時間をおいて再度お試しください";

export async function createTask(formData: FormData): Promise<ActionResult> {
  const parsed = parseTaskForm(formData);
  if (!parsed.ok) {
    return parsed;
  }

  const { error } = await supabase.from("tasks").insert(parsed.input);
  if (error) {
    console.error(`[Supabase] タスクの追加に失敗: ${error.message}`);
    return { ok: false, error: SAVE_ERROR };
  }

  refresh();
  return { ok: true };
}

export async function updateTask(
  id: string,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = parseTaskForm(formData);
  if (!parsed.ok) {
    return parsed;
  }

  const { data, error } = await supabase
    .from("tasks")
    .update(parsed.input)
    .eq("id", id)
    .select("id");
  if (error) {
    console.error(`[Supabase] タスクの更新に失敗: ${error.message}`);
    return { ok: false, error: SAVE_ERROR };
  }

  refresh();
  // 対象の行がなくても Supabase はエラーを返さない
  if (data.length === 0) {
    return {
      ok: false,
      error: "タスクが見つかりません。すでに削除された可能性があります",
    };
  }
  return { ok: true };
}

export async function deleteTask(id: string): Promise<ActionResult> {
  const { error } = await supabase.from("tasks").delete().eq("id", id);
  if (error) {
    console.error(`[Supabase] タスクの削除に失敗: ${error.message}`);
    return { ok: false, error: DELETE_ERROR };
  }

  refresh();
  return { ok: true };
}
