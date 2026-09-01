import { describe, expect, it } from "vitest";
import { mergeApps } from "../src/commands/list.ts";

describe("mergeApps", () => {
  it("keeps locally registered apps that are absent from Slack's app page", () => {
    const apps = mergeApps(
      [{
        name: "Remote app",
        workspace: "zigbang",
        appId: "A0REMOTE123",
        distribution: "Not distributed",
      }],
      [{
        name: "Legacy monitor",
        workspace: "zigbang",
        app_id: "A0LEGACY123",
        client_id: "1.2",
        client_secret: "secret",
        created_at: "2026-01-01T00:00:00Z",
        bot_token: "xoxb-token",
      }],
    );

    expect(apps).toEqual([
      {
        name: "Remote app",
        workspace: "zigbang",
        appId: "A0REMOTE123",
        distribution: "Not distributed",
        hasToken: false,
      },
      {
        name: "Legacy monitor",
        workspace: "zigbang",
        appId: "A0LEGACY123",
        distribution: "Local only",
        hasToken: true,
      },
    ]);
  });

  it("uses the remote metadata when an app exists in both sources", () => {
    const apps = mergeApps(
      [{
        name: "Current name",
        workspace: "zigbang",
        appId: "A0SAME123",
        distribution: "Publicly Distributed",
      }],
      [{
        name: "Old name",
        workspace: "zigbang",
        app_id: "A0SAME123",
        client_id: "1.2",
        client_secret: "secret",
        created_at: "2026-01-01T00:00:00Z",
        bot_token: "xoxb-token",
      }],
    );

    expect(apps).toEqual([{
      name: "Current name",
      workspace: "zigbang",
      appId: "A0SAME123",
      distribution: "Publicly Distributed",
      hasToken: true,
    }]);
  });
});
