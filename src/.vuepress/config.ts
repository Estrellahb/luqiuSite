import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { defineUserConfig } from "vuepress";

import theme from "./theme.js";

const fixSlimsearchWorkerPlugin = {
  name: "fix-slimsearch-worker",
  async onGenerated(app: { dir: { dest: (file?: string) => string } }) {
    const workerPath = path.join(app.dir.dest(), "slimsearch.worker.v2.js");
    try {
      const raw = await readFile(workerPath, "utf-8");
      const fixed = raw
        .replace(
          /^import\{isPlainObject as (\w+)\}from["']vuepress\/shared["'];/,
          "const $1=t=>Object.prototype.toString.call(t)===\"[object Object]\";",
        )
        .replaceAll("__SLIMSEARCH_SORT_STRATEGY__", "\"max\"")
        .replace(/export\{\};\s*(?=\/\/# sourceMappingURL=|$)/, "");

      if (fixed !== raw) {
        await writeFile(workerPath, fixed, "utf-8");
      }
    } catch {
      // Ignore if slimsearch worker is not generated
    }
  },
};

export default defineUserConfig({
  base: "/",

  lang: "zh-CN",
  title: "陆秋",
  description: "陆秋的个人博客，记录技术笔记、编程经验、生活分享与追番推荐。涵盖 VuePress 建站、服务器部署、前端开发、日常折腾与 ACGN 杂谈。",

  head: [
    ["link", { rel: "icon", href: "/favicon.ico" }],
    ["link", { rel: "icon", type: "image/png", sizes: "16x16", href: "/favicon-16x16.png" }],
    [
      "link",
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Comfortaa:wght@300;400&display=swap",
      },
    ],
  ],

  theme,

  plugins: [fixSlimsearchWorkerPlugin],

  // 和 PWA 一起启用
  // shouldPrefetch: false,
});
