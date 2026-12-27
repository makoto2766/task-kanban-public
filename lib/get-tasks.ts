import { io } from "next/cache";
import { supabase } from "@/lib/supabase";
import type { Task } from "@/lib/task";

export type TasksResult = { ok: true; tasks: Task[] } | { ok: false };

export async function getTasks(): Promise<TasksResult> {
  // ビルド時の一覧が静的シェルに埋め込まれないよう、リクエスト時に取得する
  await io();

  const { data, error } = await supabase
    .from("tasks")
    .select("id, title, description, status")
    .order("created_at")
    .order("id")
    .overrideTypes<Task[], { merge: false }>();

  if (error) {
    console.error(`[Supabase] タスクの取得に失敗: ${error.message}`);
    return { ok: false };
  }
  return { ok: true, tasks: data };
}
