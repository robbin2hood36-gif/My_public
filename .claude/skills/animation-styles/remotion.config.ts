import { existsSync } from "node:fs";
import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setMuted(true); // the films are silent

// Local addition: use the cloud container's preinstalled browser when present
// (Remotion's own download host is blocked there). No effect elsewhere.
const cloudBrowser = "/opt/pw-browsers/chromium";
if (existsSync(cloudBrowser)) {
  Config.setBrowserExecutable(cloudBrowser);
  Config.setChromeMode("chrome-for-testing"); // full Chrome reads the proxy certificate store
}
