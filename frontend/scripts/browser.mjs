// One place that decides which browser the check scripts drive.
//
// Locally that is the Edge already installed on the machine, so nobody has to
// download a second copy of Chromium to run a check. CI has no Edge, so the
// workflow sets PLAYWRIGHT_CHANNEL=chromium and gets the one it installed.
import { chromium } from "@playwright/test";

const channel = process.env.PLAYWRIGHT_CHANNEL ?? "msedge";

export function bukaBrowser() {
  // "chromium" is not a channel, it is the bundled build: passing it as one
  // makes Playwright look for an install that is not there.
  return chromium.launch({
    ...(channel === "chromium" ? {} : { channel }),
    // For trying the Docker stack on https://localhost, whose certificate
    // Caddy signs itself.
    args: process.env.IGNORE_CERT ? ["--ignore-certificate-errors"] : [],
  });
}
