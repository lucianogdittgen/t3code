import type { ContextWindowSnapshot } from "@t3tools/client-runtime/state/context-window";

import { formatContextWindowTokens } from "../../lib/contextWindow";
import { cn } from "../../lib/utils";

const BAR_CELLS = 10;

// The browser does not know the server's home directory, so abbreviate the usual home roots.
function abbreviateHome(path: string): string {
  return path.replace(/^\/(?:home|Users)\/[^/]+(?=\/|$)/, "~");
}

function contextColor(percent: number): string {
  if (percent >= 80) return "text-error-foreground";
  if (percent >= 50) return "text-warning-foreground";
  return "text-success-foreground";
}

/**
 * One terminal-style line under the composer: "model  dir (branch)  [bar] used/size",
 * matching the Claude Code status line script from the user's Nix config.
 */
export function ComposerStatusLine(props: {
  readonly modelLabel: string | null;
  readonly cwd: string | null;
  readonly branch: string | null;
  readonly contextWindow: ContextWindowSnapshot | null;
}) {
  const { modelLabel, cwd, branch, contextWindow } = props;
  const percent = contextWindow?.usedPercentage ?? null;
  const filled =
    percent === null ? 0 : Math.min(BAR_CELLS, Math.floor((Math.round(percent) + 5) / 10));

  if (modelLabel === null && cwd === null && contextWindow === null) return null;

  return (
    <div
      data-chat-composer-status-line="true"
      className="flex min-w-0 items-center gap-2 px-3 pt-1.5 font-mono text-xs"
    >
      {modelLabel ? (
        <span className="shrink-0 font-semibold text-guest-foreground">{modelLabel}</span>
      ) : null}
      {cwd ? (
        <span className="min-w-0 truncate font-semibold text-info-foreground">
          {abbreviateHome(cwd)}
        </span>
      ) : null}
      {branch ? (
        <span className="min-w-0 shrink truncate text-error-foreground">({branch})</span>
      ) : null}
      {percent !== null && contextWindow ? (
        <span className={cn("shrink-0 whitespace-nowrap", contextColor(Math.round(percent)))}>
          {"█".repeat(filled)}
          {"░".repeat(BAR_CELLS - filled)} {formatContextWindowTokens(contextWindow.usedTokens)}/
          {formatContextWindowTokens(contextWindow.maxTokens ?? null)}
        </span>
      ) : null}
    </div>
  );
}
