import fixture from "../fixtures/demo.json";
import type { CaseFile, Library, Replay, Run } from "./types";

const recorded = fixture as { runs: Run[]; replays: Replay[]; cases: CaseFile[] };
const demoMode = process.env.NEXT_PUBLIC_DEMO === "1";
const base = (process.env.NEXT_PUBLIC_UNDOOM_API ?? "http://127.0.0.1:8787").replace(/\/$/, "");

type View = { page: "runs" | "suite" } | { page: "run" | "diff"; id: string };

class ApiError extends Error {}

async function get<T>(path: string, allowMissing?: false): Promise<T>;
async function get<T>(path: string, allowMissing: true): Promise<T | null>;
async function get<T>(path: string, allowMissing = false): Promise<T | null> {
  const response = await fetch(`${base}/api/${path}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (response.status === 404 && allowMissing) return null;
  if (!response.ok) throw new ApiError();
  return response.json();
}

export async function loadLibrary(view: View = { page: "runs" }): Promise<Library> {
  if (demoMode) return { ...recorded, demo: true, offline: false };

  const library: Library = { runs: [], replays: [], cases: [], demo: false, offline: false };
  try {
    const meta = await get<{ demo: boolean }>("meta");
    library.demo = meta.demo;
    // The list endpoints cap recent entries. An older case must still open its exact replay.
    if (view.page === "runs") {
      library.runs = (await get<{ runs: Run[] }>("runs")).runs;
    } else if (view.page === "suite") {
      library.cases = (await get<{ cases: CaseFile[] }>("cases")).cases;
    } else if (view.page === "run") {
      const id = encodeURIComponent(view.id);
      const run = await get<Run>(`runs/${id}`, true);
      if (run) {
        library.runs = [run];
        library.replays = (await get<{ replays: Replay[] }>(`replays?source_run_id=${id}`)).replays;
      }
    } else if (view.page === "diff") {
      const replay = await get<Replay>(`replays/${encodeURIComponent(view.id)}`, true);
      if (replay) {
        library.replays = [replay];
        const source = await get<Run>(`runs/${encodeURIComponent(replay.source_run_id)}`, true);
        if (source) library.runs = [source];
      }
    }
    return library;
  } catch (error) {
    return { ...library, offline: true, apiError: error instanceof ApiError };
  }
}
