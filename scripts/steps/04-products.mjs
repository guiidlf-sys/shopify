import { readFileSync } from "node:fs";
import { graphql, isLive, log } from "../lib/shopify-client.mjs";

const products = JSON.parse(readFileSync(new URL("../../data/products.json", import.meta.url)));

const PRODUCT_CREATE = `
  mutation CreateProduct($input: ProductInput!) {
    productCreate(input: $input) {
      product {
        id
        title
        variants(first: 1) { nodes { id } }
      }
      userErrors { field message }
    }
  }
`;

const VARIANT_UPDATE = `
  mutation UpdateVariantPrice($productId: ID!, $variants: [ProductVariantsBulkInput!]!) {
    productVariantsBulkUpdate(productId: $productId, variants: $variants) {
      productVariants { id price compareAtPrice }
      userErrors { field message }
    }
  }
`;

const COLLECTION_ADD_PRODUCTS = `
  mutation AddToCollection($id: ID!, $productIds: [ID!]!) {
    collectionAddProducts(id: $id, productIds: $productIds) {
      collection { id }
      userErrors { field message }
    }
  }
`;

export async function createProducts(collections) {
  log("products", `Creation de ${products.length} produits (recherche de produits gagnants, toutes niches).`);

  for (const item of products) {
    if (!isLive) {
      log(
        "products",
        `[dry-run] Produit pret: "${item.title}" - ${item.price} EUR - collection "${item.collection}"`
      );
      continue;
    }

    const created = await graphql(PRODUCT_CREATE, {
      input: {
        title: item.title,
        descriptionHtml: `<p>${item.description}</p>`,
        tags: item.tags,
        status: "DRAFT",
      },
    });
    const product = created.productCreate.product;

    const variantId = product.variants.nodes[0].id;
    await graphql(VARIANT_UPDATE, {
      productId: product.id,
      variants: [
        {
          id: variantId,
          price: item.price,
          compareAtPrice: item.compareAtPrice,
        },
      ],
    });

    const collection = collections[item.collection];
    if (collection?.id) {
      await graphql(COLLECTION_ADD_PRODUCTS, {
        id: collection.id,
        productIds: [product.id],
      });
    }

    log("products", `Produit cree: "${product.title}" (${product.id}), statut DRAFT pour relecture avant publication.`);
  }
}
