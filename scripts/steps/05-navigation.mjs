import { graphql, isLive, log } from "../lib/shopify-client.mjs";

const MENUS_QUERY = `
  query GetMenus {
    menus(first: 10) {
      nodes { id handle title }
    }
  }
`;

const MENU_UPDATE = `
  mutation UpdateMenu($id: ID!, $title: String!, $handle: String!, $items: [MenuItemUpdateInput!]!) {
    menuUpdate(id: $id, title: $title, handle: $handle, items: $items) {
      menu { id handle }
      userErrors { field message }
    }
  }
`;

function collectionSlug(name) {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function setupNavigation(collections, pages) {
  const mainItems = [
    { title: "Accueil", type: "FRONTPAGE" },
    ...Object.keys(collections).map((title) => ({
      title,
      type: "HTTP",
      url: `/collections/${collectionSlug(title)}`,
    })),
    { title: "FAQ", type: "HTTP", url: "/pages/faq" },
    { title: "Contact", type: "HTTP", url: "/pages/contact" },
  ];

  const footerItems = pages
    .filter((p) => ["a-propos", "livraison-retours", "politique-de-confidentialite", "conditions-generales-de-vente", "mentions-legales"].includes(p.handle))
    .map((p) => ({ title: p.title, type: "HTTP", url: `/pages/${p.handle}` }));

  log("navigation", `Menu principal: ${mainItems.length} liens. Menu footer: ${footerItems.length} liens.`);

  if (!isLive) {
    log("navigation", "[dry-run] Aucun appel API - apercu des menus ci-dessus.");
    return;
  }

  const { menus } = await graphql(MENUS_QUERY);
  const mainMenu = menus.nodes.find((m) => m.handle === "main-menu");
  const footerMenu = menus.nodes.find((m) => m.handle === "footer");

  if (mainMenu) {
    await graphql(MENU_UPDATE, {
      id: mainMenu.id,
      title: mainMenu.title,
      handle: mainMenu.handle,
      items: mainItems,
    });
    log("navigation", "Menu principal mis a jour.");
  } else {
    log("navigation", "Attention: menu 'main-menu' introuvable, mise a jour ignoree.");
  }

  if (footerMenu) {
    await graphql(MENU_UPDATE, {
      id: footerMenu.id,
      title: footerMenu.title,
      handle: footerMenu.handle,
      items: footerItems,
    });
    log("navigation", "Menu footer mis a jour.");
  } else {
    log("navigation", "Attention: menu 'footer' introuvable, mise a jour ignoree.");
  }
}
