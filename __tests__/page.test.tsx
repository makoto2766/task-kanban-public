import { afterEach, beforeEach, expect, test, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import Home from "@/app/page";
import { createFakeTasksApi } from "./helpers/fake-tasks-api";

const { api, refreshMock } = await vi.hoisted(async () => {
  const { createFakeTasksApi: createApi } = await import(
    "./helpers/fake-tasks-api"
  );
  return {
    api: createApi() as ReturnType<typeof createFakeTasksApi>,
    refreshMock: vi.fn<() => void>(),
  };
});

vi.mock("@/lib/supabase", async () => {
  const { createClient } = await import("@supabase/supabase-js");
  return {
    supabase: createClient("https://example.supabase.co", "sb_publishable_test", {
      global: { fetch: api.fetch },
    }),
  };
});

vi.mock("next/cache", () => ({ io: async () => {}, refresh: refreshMock }));

beforeEach(() => {
  api.reset();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  refreshMock.mockReset();
});

async function openPage() {
  const view = await act(async () => render(<Home />));
  // 本番では refresh() がサーバーの再描画を起こす
  refreshMock.mockImplementation(() => view.rerender(<Home />));
}

const column = (name: string) => within(screen.getByRole("region", { name }));
const clickButton = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));
const fillIn = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const waitForUpdatedBoard = () =>
  waitFor(() => {
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(screen.queryByText("読み込み中...")).toBeNull();
  });

test("トップページを開いた場合、見出しと3つの列が表示される", async () => {
  await openPage();

  expect(
    screen.getByRole("heading", { level: 1, name: "タスクカンバン" }),
  ).toBeDefined();
  expect(
    screen.getAllByRole("region").map((region) => region.ariaLabel),
  ).toEqual(["未着手", "進行中", "完了"]);
});

test("タスクが登録済みの場合、ステータスに対応する列に表示される", async () => {
  api.add({ title: "設計", description: "画面を考える", status: "todo" });
  api.add({ title: "実装", status: "in_progress" });
  api.add({ title: "調査", status: "done" });

  await openPage();

  expect(column("未着手").getByText("設計")).toBeDefined();
  expect(column("未着手").getByText("画面を考える")).toBeDefined();
  expect(column("進行中").getByText("実装")).toBeDefined();
  expect(column("完了").getByText("調査")).toBeDefined();
});

test("タスクが0件の場合、各列に空であることが表示される", async () => {
  await openPage();

  expect(screen.getAllByText("タスクはありません")).toHaveLength(3);
});

test("一覧の取得に失敗した場合、エラーメッセージが表示される", async () => {
  api.setFailure("error");

  await openPage();

  expect(screen.getByRole("alert").textContent).toContain(
    "タスクを読み込めませんでした",
  );
});

test("タスクを追加した場合、ダイアログが閉じて一覧に表示される", async () => {
  await openPage();

  clickButton("タスクを追加");
  fillIn("タイトル", "買い物");
  fillIn("説明", "牛乳を買う");
  clickButton("追加");
  await waitForUpdatedBoard();

  expect(column("未着手").getByText("買い物")).toBeDefined();
  expect(column("未着手").getByText("牛乳を買う")).toBeDefined();
});

test("空白だけのタイトルで追加した場合、エラーを表示して入力を保持する", async () => {
  await openPage();

  clickButton("タスクを追加");
  fillIn("タイトル", "   ");
  fillIn("説明", "消えないメモ");
  clickButton("追加");

  expect((await screen.findByRole("alert")).textContent).toBe(
    "タイトルを入力してください",
  );
  expect(screen.getByLabelText<HTMLTextAreaElement>("説明").value).toBe(
    "消えないメモ",
  );
  expect(api.list()).toHaveLength(0);
});

test("追加をキャンセルした場合、タスクは登録されず、再度開くと入力が空になる", async () => {
  await openPage();

  clickButton("タスクを追加");
  fillIn("タイトル", "やめたタスク");
  clickButton("キャンセル");
  await waitForUpdatedBoard();

  expect(api.list()).toHaveLength(0);
  clickButton("タスクを追加");
  expect(screen.getByLabelText<HTMLInputElement>("タイトル").value).toBe("");
});

test("タスクを編集した場合、変更後の内容が一覧に表示される", async () => {
  api.add({ title: "旧タイトル", description: "旧説明" });
  await openPage();

  clickButton("「旧タイトル」を編集");
  expect(screen.getByLabelText<HTMLInputElement>("タイトル").value).toBe(
    "旧タイトル",
  );
  expect(screen.getByLabelText<HTMLTextAreaElement>("説明").value).toBe(
    "旧説明",
  );
  fillIn("タイトル", "新タイトル");
  clickButton("保存");
  await waitForUpdatedBoard();

  expect(column("未着手").getByText("新タイトル")).toBeDefined();
  expect(screen.queryByText("旧タイトル")).toBeNull();
});

test("ステータスを進めてから戻した場合、タスクが列の間を往復する", async () => {
  api.add({ title: "往復", status: "todo" });
  await openPage();

  for (const [status, name] of [
    ["in_progress", "進行中"],
    ["done", "完了"],
    ["in_progress", "進行中"],
    ["todo", "未着手"],
  ]) {
    clickButton("「往復」を編集");
    fillIn("ステータス", status);
    clickButton("保存");
    await waitForUpdatedBoard();

    expect(column(name).getByText("往復")).toBeDefined();
    expect(screen.getAllByText("往復")).toHaveLength(1);
  }
});

test("編集をEscキーでキャンセルした場合、タスクは変更されない", async () => {
  api.add({ title: "そのまま" });
  await openPage();

  clickButton("「そのまま」を編集");
  fillIn("タイトル", "変更しない");
  fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
  await waitForUpdatedBoard();

  expect(column("未着手").getByText("そのまま")).toBeDefined();
});

test("編集中に他の人がタスクを削除していた場合、見つからないことを表示する", async () => {
  const task = api.add({ title: "消えたタスク" });
  await openPage();

  clickButton("「消えたタスク」を編集");
  api.remove(task.id);
  clickButton("保存");

  expect((await screen.findByRole("alert")).textContent).toBe(
    "タスクが見つかりません。すでに削除された可能性があります",
  );
});

test("削除ボタンを押した場合、確認ダイアログが表示され、まだ削除されない", async () => {
  api.add({ title: "消すタスク" });
  await openPage();

  clickButton("「消すタスク」を削除");

  expect(screen.getByRole("alertdialog").textContent).toContain("消すタスク");
  expect(api.list()).toHaveLength(1);
});

test("削除を確定した場合、対象のタスクだけが一覧から消える", async () => {
  api.add({ title: "消すタスク" });
  api.add({ title: "残すタスク" });
  await openPage();

  clickButton("「消すタスク」を削除");
  clickButton("削除する");
  await waitForUpdatedBoard();

  expect(screen.queryByText("消すタスク")).toBeNull();
  expect(column("未着手").getByText("残すタスク")).toBeDefined();
});

test("削除をキャンセルした場合、タスクが一覧に残る", async () => {
  api.add({ title: "残すタスク" });
  await openPage();

  clickButton("「残すタスク」を削除");
  clickButton("キャンセル");
  await waitForUpdatedBoard();

  expect(column("未着手").getByText("残すタスク")).toBeDefined();
  expect(api.list()).toHaveLength(1);
});

test.each(["error", "offline"] as const)(
  "保存先の障害（%s）で追加・編集・削除に失敗した場合、エラーを表示してダイアログを閉じない",
  async (mode) => {
    api.add({ title: "既存" });
    await openPage();
    api.setFailure(mode);

    clickButton("タスクを追加");
    fillIn("タイトル", "失敗する");
    clickButton("追加");
    expect((await screen.findByRole("alert")).textContent).toContain(
      "保存できませんでした",
    );
    clickButton("キャンセル");
    await waitForUpdatedBoard();

    clickButton("「既存」を編集");
    clickButton("保存");
    expect((await screen.findByRole("alert")).textContent).toContain(
      "保存できませんでした",
    );
    clickButton("キャンセル");
    await waitForUpdatedBoard();

    clickButton("「既存」を削除");
    clickButton("削除する");
    expect((await screen.findByRole("alert")).textContent).toContain(
      "削除できませんでした",
    );
    expect(api.list()).toHaveLength(1);
  },
);
