import { isLive, log } from "./lib/shopify-client.mjs";
import { customizeTheme } from "./steps/01-theme.mjs";
import { createPages } from "./steps/02-pages.mjs";
import { createCollections } from "./steps/03-collections.mjs";
import { createProducts } from "./steps/04-products.mjs";
import { setupNavigation } from "./steps/05-navigation.mjs";

async function main() {
  log("setup", `Mode: ${isLive ? "LIVE (appels reels a l'Admin API)" : "DRY-RUN (simulation, aucun appel API)"}`);

  await customizeTheme();
  const pages = await createPages();
  const collections = await createCollections();
  await createProducts(collections);
  await setupNavigation(collections, pages);

  log("setup", "Termine. Les produits sont crees en DRAFT: verifiez fiches/prix/images avant de les publier.");
}

main().catch((err) => {
  console.error(`[setup] Echec: ${err.message}`);
  process.exit(1);
});
