import type { Task } from "@/lib/task";

type StoredTask = Task & { created_at: string };

// Supabase の REST API（tasks テーブル）をメモリ上で再現する
export function createFakeTasksApi() {
  let rows: StoredTask[] = [];
  let sequence = 0;
  let failureMode: "none" | "error" | "offline" = "none";

  function add(input: Partial<Task> & { title: string }): StoredTask {
    sequence += 1;
    const row: StoredTask = {
      id: `00000000-0000-4000-8000-${String(sequence).padStart(12, "0")}`,
      description: "",
      status: "todo",
      created_at: new Date(sequence * 1000).toISOString(),
      ...input,
    };
    rows.push(row);
    return row;
  }

  const fetch: typeof globalThis.fetch = async (input, init) => {
    if (failureMode === "offline") {
      throw new TypeError("fetch failed");
    }
    if (failureMode === "error") {
      return Response.json({ message: "db error" }, { status: 400 });
    }

    const url = new URL(String(input));
    if (url.pathname !== "/rest/v1/tasks") {
      return Response.json({ message: "not found" }, { status: 404 });
    }

    const id = url.searchParams.get("id")?.replace(/^eq\./, "");
    const matched = rows.filter((row) => row.id === id);

    switch (init?.method) {
      case "POST":
        add(JSON.parse(String(init.body)));
        return new Response(null, { status: 201 });
      case "PATCH": {
        const changes: Partial<Task> = JSON.parse(String(init.body));
        rows = rows.map((row) => (row.id === id ? { ...row, ...changes } : row));
        return Response.json(matched.map((row) => ({ id: row.id })));
      }
      case "DELETE":
        rows = rows.filter((row) => row.id !== id);
        return new Response(null, { status: 204 });
      default:
        return Response.json(rows);
    }
  };

  return {
    fetch,
    add,
    list: (): readonly StoredTask[] => rows,
    remove: (id: string) => {
      rows = rows.filter((row) => row.id !== id);
    },
    setFailure: (mode: typeof failureMode) => {
      failureMode = mode;
    },
    reset: () => {
      rows = [];
      sequence = 0;
      failureMode = "none";
    },
  };
}
