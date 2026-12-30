import type { Library } from "@/lib/types";

export function Notice({ library }: { library: Library }) {
  if (library.offline) {
    return (
      <p className="offline" role="alert">
        {library.apiError ? (
          <><strong>Could not load this view.</strong> Check the output of <code>undoom serve</code> for errors and reload.</>
        ) : (
          <><strong>API unreachable.</strong> Start <code>undoom serve</code> and reload this page.</>
        )}
      </p>
    );
  }
  if (!library.demo) return null;
  return (
    <p className="banner">
      {process.env.NEXT_PUBLIC_DEMO === "1" ? (
        <><strong>Synthetic demo.</strong> Explore the recorded order lookup, replay and regression case.</>
      ) : <strong>Read-only API.</strong>}
    </p>
  );
}
