import { defineCommand } from "citty";
import { loadApps } from "../lib/config.ts";
import { fetchRemoteApps } from "../lib/remote.ts";

export interface ListedApp {
  name: string;
  workspace: string;
  appId: string;
  distribution: string;
  hasToken: boolean;
}

/**
 * Keep locally imported apps visible even when Slack no longer includes them
 * on the app-management page (for example, externally managed or legacy apps).
 */
export function mergeApps(
  remoteApps: Awaited<ReturnType<typeof fetchRemoteApps>>,
  localApps: ReturnType<typeof loadApps>,
): ListedApp[] {
  const listed: ListedApp[] = remoteApps.map((remote) => {
    const local = localApps.find((app) => app.app_id === remote.appId);
    return {
      ...remote,
      hasToken: !!local?.bot_token,
    };
  });

  const remoteIds = new Set(remoteApps.map((app) => app.appId));
  for (const local of localApps) {
    if (remoteIds.has(local.app_id)) continue;
    listed.push({
      name: local.name,
      workspace: local.workspace,
      appId: local.app_id,
      distribution: "Local only",
      hasToken: !!local.bot_token,
    });
  }

  return listed;
}

export const listCommand = defineCommand({
  meta: {
    name: "list",
    description: "List Slack apps from api.slack.com",
  },
  args: {
    json: {
      type: "boolean",
      description: "Output as JSON",
      default: false,
    },
  },
  async run({ args }) {
    const remoteApps = await fetchRemoteApps();
    const localApps = loadApps();

    const merged = mergeApps(remoteApps, localApps);

    if (merged.length === 0) {
      console.log("No apps found.");
      return;
    }

    if (args.json) {
      console.log(JSON.stringify(merged, null, 2));
      return;
    }

    console.log(
      `${"App ID".padEnd(17)}${"Name".padEnd(21)}${"Workspace".padEnd(16)}${"Token".padEnd(8)}Distribution`,
    );
    console.log("\u2500".repeat(80));
    for (const app of merged) {
      console.log(
        `${app.appId.padEnd(17)}${app.name.padEnd(21)}${app.workspace.padEnd(16)}${(app.hasToken ? "yes" : "-").padEnd(8)}${app.distribution}`,
      );
    }
  },
});
