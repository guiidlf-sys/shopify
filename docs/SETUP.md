# Guide de configuration

## 1. Créer une application personnalisée sur Shopify

1. Dans l'admin Shopify : **Paramètres > Applications et canaux de vente > Développer des applications**.
2. Créez une application, onglet **Configuration de l'API Admin**, activez ces scopes :
   - `write_products`, `read_products`
   - `write_content` (pages)
   - `write_online_store_navigation`, `read_online_store_navigation`
   - `write_themes`, `read_themes`
3. Installez l'application et copiez le **jeton d'accès Admin API**.

## 2. Configurer le projet

```bash
cp .env.example .env
```

Renseignez dans `.env` :
- `SHOPIFY_STORE_DOMAIN` : `votre-boutique.myshopify.com`
- `SHOPIFY_ADMIN_ACCESS_TOKEN` : le jeton copié à l'étape précédente

## 3. Lancer le script

```bash
# Simulation (aucun appel API, affiche ce qui serait créé)
npm run setup

# Exécution réelle sur la boutique
npm run setup:live
```

Le script exécute dans l'ordre :
1. **Thème** — personnalise les couleurs, la police et la largeur du logo du thème actif (`data/theme-settings.json`).
2. **Pages** — crée les pages standard : À propos, Contact, FAQ, Livraison & Retours, Politique de confidentialité, CGV, Mentions légales (`data/pages.json`).
3. **Collections** — crée une collection par niche de produits.
4. **Produits** — crée les produits de `data/products.json` en statut **DRAFT** (à relire et publier manuellement, notamment pour ajouter les visuels).
5. **Navigation** — met à jour le menu principal et le menu de pied de page avec les liens vers les collections et pages créées.

## Personnaliser

- `data/theme-settings.json` : les clés doivent correspondre au schéma `settings_schema.json` de votre thème (les valeurs par défaut ciblent des thèmes compatibles Dawn).
- `data/pages.json` : ajoutez, retirez ou modifiez les pages.
- `data/products.json` : la liste de départ (recherche de produits tendance) — ajoutez vos propres produits ou remplacez-les par vos fournisseurs.

## Limites connues

- Les images produits ne sont pas importées automatiquement (aucune source d'image fournie) : ajoutez-les manuellement ou via votre outil de sourcing (CJdropshipping, AliExpress, etc.) après l'exécution.
- Le choix d'un thème depuis le Theme Store n'est pas automatisable via l'Admin API ; installez votre thème au préalable, le script personnalise ensuite le thème déjà actif.
