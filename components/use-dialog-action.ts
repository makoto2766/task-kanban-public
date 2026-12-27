"use client";

import { useState, useTransition } from "react";
import type { ActionResult } from "@/app/actions";

// 成功したらダイアログを閉じ、失敗したら開いたままエラーを表示する
export function useDialogAction(onClose: () => void) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function run(action: () => Promise<ActionResult>) {
    setError(null);
    startTransition(async () => {
      const result = await action().catch(
        (): ActionResult => ({
          ok: false,
          error: "通信に失敗しました。接続を確認して再度お試しください",
        }),
      );
      startTransition(() => {
        if (result.ok) {
          onClose();
        } else {
          setError(result.error);
        }
      });
    });
  }

  return { error, isPending, run };
}
