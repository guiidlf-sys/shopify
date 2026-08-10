# shopify

Automatisation de la mise en place d'une boutique Shopify via l'Admin API : personnalisation du thème, création des pages, des collections, des produits, et de la navigation — plus une sélection de produits tendance (dropshipping, toutes niches) prête à l'emploi.

## Démarrage rapide

```bash
cp .env.example .env   # renseignez SHOPIFY_STORE_DOMAIN et SHOPIFY_ADMIN_ACCESS_TOKEN
npm run setup          # simulation (dry-run), sans appel API
npm run setup:live     # exécution réelle sur votre boutique
```

Voir [`docs/SETUP.md`](docs/SETUP.md) pour la configuration détaillée (scopes API requis, étapes exécutées) et [`docs/PRODUITS.md`](docs/PRODUITS.md) pour la recherche de produits.

## Structure

```
scripts/
  setup-store.mjs        orchestrateur principal
  lib/shopify-client.mjs client REST/GraphQL Admin API
  steps/
    01-theme.mjs          personnalisation du thème (couleurs, police, logo)
    02-pages.mjs           création des pages (à propos, contact, FAQ, ...)
    03-collections.mjs     création des collections par niche
    04-products.mjs        création des produits (statut DRAFT)
    05-navigation.mjs      mise à jour des menus principal et footer
data/
  theme-settings.json      réglages de thème à appliquer
  pages.json                contenu des pages standard
  products.json             sélection de produits tendance (toutes niches)
docs/
  SETUP.md                  guide de configuration
  PRODUITS.md                recherche de produits et sources
```
