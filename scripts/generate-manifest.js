import { writeFileSync } from "fs";

const target = process.env.TARGET_BROWSER || "chrome";

const HOMEPAGE_URL = "https://github.com/MarkSpace/MarkSpace"; // TODO: Replace with real URL
const VERSION = "0.0.1";
const ID = "markspace@yourdomain.com"; // TODO: Replace with real domain

const baseManifest = {
  action: {
    default_icon: {
      16: "images/icons/icon-16.png",
      32: "images/icons/icon-32.png",
      48: "images/icons/icon-48.png",
      64: "images/icons/icon-64.png",
      96: "images/icons/icon-96.png",
      128: "images/icons/icon-128.png",
      256: "images/icons/icon-256.png",
      512: "images/icons/icon-512.png",
    },
    default_title: "__MSG_popupDefaultTitle__",
    //** This is a localizable property */
    default_popup: "index.html#/popup",
  },
  author: "__MSG_author__",
  chrome_url_overrides: {
    //** This is a localizable property */
    newtab: "index.html#/newtab",
  },
  // content_security_policy: {} // Потрібно?
  description: "__MSG_extDesc__",
  default_locale: "en",
  homepage_url: HOMEPAGE_URL,
  icons: {
    16: "images/icons/icon-16.png",
    32: "images/icons/icon-32.png",
    48: "images/icons/icon-48.png",
    64: "images/icons/icon-64.png",
    96: "images/icons/icon-96.png",
    128: "images/icons/icon-128.png",
    256: "images/icons/icon-256.png",
    512: "images/icons/icon-512.png",
  },
  manifest_version: 3,
  name: "__MSG_extName__",
  short_name: "__MSG_shortName__",
  version: VERSION,
  host_permissions: ["https://t2.gstatic.com/*", "https://icons.duckduckgo.com/*"],
};

const browserSpecificSettings = {
  chrome: {
    background: {
      service_worker: "background.js",
      type: "module",
    },
    permissions: ["bookmarks", "storage", "unlimitedStorage", "favicon"],
    web_accessible_resources: [
      {
        resources: ["_favicon/*"],
        matches: ["<all_urls>"],
        extension_ids: ["*"],
      },
    ],
  },
  firefox: {
    background: {
      scripts: ["background.js"],
      type: "module",
    },
    browser_specific_settings: {
      gecko: {
        data_collection_permissions: {
          required: ["none"],
        },
        id: ID,
        strict_min_version: "121.0",
      },
    },
    permissions: ["bookmarks", "storage", "unlimitedStorage"],
  },
};

const manifest = { ...baseManifest, ...browserSpecificSettings[target] };
writeFileSync(`dist/${target}/browser/manifest.json`, JSON.stringify(manifest, null, 2));

console.log(`Manifest generated for ${target}`);
