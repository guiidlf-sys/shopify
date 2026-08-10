import { readFileSync } from "node:fs";
import { restGet, restPut, isLive, log } from "../lib/shopify-client.mjs";

const overrides = JSON.parse(
  readFileSync(new URL("../../data/theme-settings.json", import.meta.url))
);
delete overrides._comment;

export async function customizeTheme() {
  log("theme", `Personnalisation du theme actif avec ${Object.keys(overrides).length} reglages (couleurs, typographie, logo).`);

  if (!isLive) {
    log("theme", "Mode simulation (dry-run) - aucun appel API. Utilisez --live pour appliquer.");
    log("theme", `Apercu des reglages: ${JSON.stringify(overrides, null, 2)}`);
    return;
  }

  const { themes } = await restGet("/themes.json");
  const mainTheme = themes.find((t) => t.role === "main");
  if (!mainTheme) throw new Error("Aucun theme actif (role=main) trouve sur la boutique.");

  const { asset } = await restGet(
    `/themes/${mainTheme.id}/assets.json?asset[key]=config/settings_data.json`
  );
  const current = JSON.parse(asset.value);
  current.current = { ...(current.current || {}), ...overrides };

  await restPut(`/themes/${mainTheme.id}/assets.json`, {
    asset: {
      key: "config/settings_data.json",
      value: JSON.stringify(current),
    },
  });

  log("theme", `Theme "${mainTheme.name}" (id ${mainTheme.id}) mis a jour.`);
}
