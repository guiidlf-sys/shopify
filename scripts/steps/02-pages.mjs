import { readFileSync } from "node:fs";
import { restPost, isLive, log } from "../lib/shopify-client.mjs";

const pages = JSON.parse(readFileSync(new URL("../../data/pages.json", import.meta.url)));

export async function createPages() {
  log("pages", `Creation de ${pages.length} pages standard (a propos, contact, FAQ, livraison, mentions legales, ...).`);
  const created = [];

  for (const page of pages) {
    if (!isLive) {
      log("pages", `[dry-run] Page prete: "${page.title}" (/pages/${page.handle})`);
      created.push({ ...page, id: null });
      continue;
    }
    const { page: result } = await restPost("/pages.json", { page });
    log("pages", `Page creee: "${result.title}" (id ${result.id})`);
    created.push(result);
  }

  return created;
}
