// @vitest-environment node
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { checkSupabaseConnection } from "@/lib/check-supabase-connection";

const fetchMock = vi.fn<typeof fetch>();
const infoSpy = vi.spyOn(console, "info");
const errorSpy = vi.spyOn(console, "error");

beforeEach(() => {
  fetchMock.mockReset();
  infoSpy.mockReset().mockImplementation(() => {});
  errorSpy.mockReset().mockImplementation(() => {});
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

test("Supabaseが正常に応答した場合、ログを出さない", async () => {
  fetchMock.mockResolvedValue(new Response("{}", { status: 200 }));

  await checkSupabaseConnection();

  expect(fetchMock).toHaveBeenCalledOnce();
  expect(infoSpy).not.toHaveBeenCalled();
  expect(errorSpy).not.toHaveBeenCalled();
});

test("APIキーが不正で401が返った場合、ステータス付きで接続失敗をログに出す", async () => {
  fetchMock.mockResolvedValue(new Response("{}", { status: 401 }));

  await checkSupabaseConnection();

  expect(errorSpy).toHaveBeenCalledWith("[Supabase] 接続失敗: HTTP 401");
  expect(infoSpy).not.toHaveBeenCalled();
});

test("ネットワークエラーの場合、例外を投げずに接続失敗をログに出す", async () => {
  fetchMock.mockRejectedValue(new Error("fetch failed"));

  await expect(checkSupabaseConnection()).resolves.toBeUndefined();

  expect(errorSpy).toHaveBeenCalledWith("[Supabase] 接続失敗: fetch failed");
});

test("URLの形式が不正な場合、例外を投げずに接続失敗をログに出す", async () => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "not-a-url");

  await expect(checkSupabaseConnection()).resolves.toBeUndefined();

  expect(errorSpy).toHaveBeenCalledWith(
    expect.stringContaining("[Supabase] 接続失敗"),
  );
  expect(fetchMock).not.toHaveBeenCalled();
});

test.each([
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
])("%sが空の場合、通信せずに設定を促すログを出す", async (key) => {
  vi.stubEnv(key, "");

  await checkSupabaseConnection();

  expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining(".env.local"));
  expect(fetchMock).not.toHaveBeenCalled();
});
