import Link from "next/link";
import { notFound } from "next/navigation";

import { loadLibrary } from "@/lib/data";

import { PromoteForm } from "../../promote-form";
import { Notice } from "../../notice";
import { Timeline } from "../../timeline";
import { Status } from "../../status";

export default async function DiffPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const library = await loadLibrary({ page: "diff", id });
  if (library.offline) return <main><Notice library={library} /></main>;
  const replay = library.replays.find((item) => item.id === id);
  if (!replay) notFound();
  const source = library.runs.find((item) => item.id === replay.source_run_id);
  return (
    <main>
      <Notice library={library} />
      <p>
        <Link href={source ? `/runs/${source.id}` : "/"}>Back</Link>
      </p>
      <h1>Trajectory</h1>
      <p>
        <Status value={replay.verdict} />
      </p>
      <p className="meta">
        change: {replay.changeset.kind}
        {replay.changeset.prompt_file ? ` ${replay.changeset.prompt_file}` : ""}
        {replay.changeset.model ? ` ${replay.changeset.model}` : ""}
        {replay.changeset.tool_name ? ` ${replay.changeset.tool_name} → ${replay.changeset.tool_entrypoint}` : ""}
      </p>
      {replay.changeset.prompt_text != null ? (
        <details><summary>Replacement prompt</summary><pre>{replay.changeset.prompt_text}</pre></details>
      ) : null}
      <section className="diff">
        <h2>Tool changes</h2>
        {replay.diff.tool_diffs.length === 0 ? <p>No recorded tool calls.</p> : null}
        {replay.diff.tool_diffs.map((item, index) => (
          <article className={item.op} key={`${item.op}-${index}`}>
            <div>{item.op}</div>
            <div>{item.detail}</div>
          </article>
        ))}
      </section>
      <div className="columns">
        <section>
          <h2>Original run</h2>
          <p>{replay.diff.final_text_source ?? "—"}</p>
          {source ? <details><summary>Original steps</summary><Timeline steps={source.steps} /></details>
            : <p className="meta">Original trace unavailable.</p>}
        </section>
        <section>
          <h2>Replay</h2>
          <p>{replay.diff.final_text_replay ?? "—"}</p>
          <details><summary>Replay steps</summary><Timeline steps={replay.run.steps} /></details>
        </section>
      </div>
      {replay.notes.length > 0 ? <p className="meta">{replay.notes.join(" ")}</p> : null}
      {library.demo ? <p><Link href="/suite">View regression suite</Link></p> : null}
      {!library.demo && replay.verdict === "fixed" && source ? <PromoteForm replayId={replay.id} /> : null}
      {!library.demo && replay.verdict !== "fixed" ? (
        <p className="meta">Only a fixed replay can be promoted.</p>
      ) : null}
    </main>
  );
}
