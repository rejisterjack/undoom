import Link from "next/link";

import { Notice } from "../notice";
import { loadLibrary } from "@/lib/data";

export default async function SuitePage() {
  const library = await loadLibrary({ page: "suite" });
  return (
    <main>
      <Notice library={library} />
      <h1>Regression suite</h1>
      <p className="lede">
        Each case records the behavior that must stay fixed. Run <code>undoom test</code> to check your changes.
      </p>
      {library.offline ? null : library.cases.length === 0 ? (
        <p>No cases yet.</p>
      ) : (
        <div className="suite">
          {library.cases.map((item) => (
            <article key={item.name}>
              <h2>
                <Link href={`/diff/${item.replay_id}`}>{item.name}</Link>
              </h2>
              {item.expectation.absent_tools.length > 0 ? (
                <p>Forbidden calls · {item.expectation.absent_tools.join(", ")}</p>
              ) : null}
              {item.expectation.absent_tool_errors.length > 0 ? (
                <p>Tools that must avoid errors · {item.expectation.absent_tool_errors.join(", ")}</p>
              ) : null}
              {item.expectation.required_tool_sequence !== null ? (
                <p>Required order · {item.expectation.required_tool_sequence.join(" → ") || "No calls"}</p>
              ) : null}
              <p className="meta">
                {item.changeset.kind}
                {item.changeset.prompt_file ? ` · ${item.changeset.prompt_file}` : ""}
              </p>
              {item.expectation.failure_reason ? <p>{item.expectation.failure_reason}</p> : null}
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
