import Link from "next/link";
import { notFound } from "next/navigation";

import { loadLibrary } from "@/lib/data";

import { ReplayForm } from "../../replay-form";
import { Notice } from "../../notice";
import { Status } from "../../status";
import { Timeline } from "../../timeline";

export default async function RunPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const library = await loadLibrary({ page: "run", id });
  if (library.offline) return <main><Notice library={library} /></main>;
  const run = library.runs.find((item) => item.id === id);
  if (!run) notFound();
  const replays = library.replays.filter((item) => item.source_run_id === run.id);
  return (
    <main>
      <Notice library={library} />
      <p>
        <Link href="/">Runs</Link>
      </p>
      <h1>{run.name}</h1>
      <p>
        <Status value={run.status} /> <span className="meta">{run.agent}</span>
      </p>
      {run.failure_reason ? <p className="callout">{run.failure_reason}</p> : null}
      {run.unexpected_tools.length > 0 ? (
        <p className="meta">unexpected tools: {run.unexpected_tools.join(", ")}</p>
      ) : null}
      <h2>Recorded steps</h2>
      <Timeline steps={run.steps} />
      <h2>Saved replays</h2>
      {replays.length === 0 ? (
        <p>No replay has been saved for this run.</p>
      ) : (
        <div className="list">
          {replays.map((replay) => (
            <p key={replay.id}>
              <Link href={`/diff/${replay.id}`}>Compare with the {replay.verdict.replaceAll("_", " ")} replay</Link>{" "}
              <span className="meta">{replay.changeset.kind} · {new Date(replay.created_at).toISOString()}</span>
            </p>
          ))}
        </div>
      )}
      {!library.demo && (run.status === "failure" || run.status === "error") ? (
        <ReplayForm runId={run.id} />
      ) : null}
    </main>
  );
}
