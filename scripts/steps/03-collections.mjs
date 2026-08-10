import { readFileSync } from "node:fs";
import { graphql, isLive, log } from "../lib/shopify-client.mjs";

const products = JSON.parse(readFileSync(new URL("../../data/products.json", import.meta.url)));

const COLLECTION_CREATE = `
  mutation CreateCollection($input: CollectionInput!) {
    collectionCreate(input: $input) {
      collection { id title handle }
      userErrors { field message }
    }
  }
`;

export async function createCollections() {
  const names = [...new Set(products.map((p) => p.collection))];
  log("collections", `Creation de ${names.length} collections: ${names.join(", ")}`);

  const collections = {};
  for (const title of names) {
    if (!isLive) {
      log("collections", `[dry-run] Collection prete: "${title}"`);
      collections[title] = { id: null, title };
      continue;
    }
    const data = await graphql(COLLECTION_CREATE, { input: { title } });
    const collection = data.collectionCreate.collection;
    log("collections", `Collection creee: "${collection.title}" (${collection.id})`);
    collections[title] = collection;
  }

  return collections;
}
