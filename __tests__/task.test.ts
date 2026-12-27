// @vitest-environment node
import { expect, test } from "vitest";
import { parseTaskForm } from "@/lib/task";

function buildForm(values: Record<string, string>): FormData {
  const formData = new FormData();
  for (const [name, value] of Object.entries(values)) {
    formData.set(name, value);
  }
  return formData;
}

const validValues = { title: "買い物", description: "牛乳", status: "todo" };

test("正しい入力の場合、前後の空白を除いた値を返す", () => {
  const result = parseTaskForm(
    buildForm({ title: " 買い物 ", description: " 牛乳 ", status: "done" }),
  );

  expect(result).toEqual({
    ok: true,
    input: { title: "買い物", description: "牛乳", status: "done" },
  });
});

test.each(["", "   ", "　"])(
  "タイトルが空または空白のみ（%j）の場合、エラーを返す",
  (title) => {
    expect(parseTaskForm(buildForm({ ...validValues, title }))).toEqual({
      ok: false,
      error: "タイトルを入力してください",
    });
  },
);

test.each([
  { length: 1, ok: true },
  { length: 100, ok: true },
  { length: 101, ok: false },
])("タイトルが$length文字の場合、okが$okになる", ({ length, ok }) => {
  const result = parseTaskForm(
    buildForm({ ...validValues, title: "あ".repeat(length) }),
  );

  expect(result.ok).toBe(ok);
});

test.each([
  { length: 0, ok: true },
  { length: 1000, ok: true },
  { length: 1001, ok: false },
])("説明が$length文字の場合、okが$okになる", ({ length, ok }) => {
  const result = parseTaskForm(
    buildForm({ ...validValues, description: "あ".repeat(length) }),
  );

  expect(result.ok).toBe(ok);
});

test("説明の改行がCRLFで送られた場合、LFの1文字として数える", () => {
  const result = parseTaskForm(
    buildForm({ ...validValues, description: `${"あ".repeat(998)}\r\nあ` }),
  );

  expect(result.ok).toBe(true);
});

test("未定義のステータスの場合、エラーを返す", () => {
  expect(
    parseTaskForm(buildForm({ ...validValues, status: "unknown" })),
  ).toEqual({ ok: false, error: "ステータスが正しくありません" });
});

test("項目が送られていない場合、例外を投げずにエラーを返す", () => {
  expect(parseTaskForm(new FormData()).ok).toBe(false);
});
