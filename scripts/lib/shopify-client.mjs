import { readFileSync, existsSync } from "node:fs";

function loadEnvFile(path) {
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim();
    if (!(key in process.env)) process.env[key] = value;
  }
}

loadEnvFile(new URL("../../.env", import.meta.url).pathname);

const STORE_DOMAIN = process.env.SHOPIFY_STORE_DOMAIN;
const ACCESS_TOKEN = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN;
const API_VERSION = process.env.SHOPIFY_API_VERSION || "2025-01";

export const isLive = process.argv.includes("--live");

export function assertCredentials() {
  if (!STORE_DOMAIN || !ACCESS_TOKEN) {
    throw new Error(
      "SHOPIFY_STORE_DOMAIN et SHOPIFY_ADMIN_ACCESS_TOKEN doivent etre definis (voir .env.example) pour lancer en mode --live."
    );
  }
}

async function shopifyFetch(path, options = {}) {
  assertCredentials();
  const res = await fetch(`https://${STORE_DOMAIN}/admin/api/${API_VERSION}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Access-Token": ACCESS_TOKEN,
      ...options.headers,
    },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`Shopify REST ${path} -> ${res.status}: ${JSON.stringify(body)}`);
  }
  return body;
}

export async function restGet(path) {
  return shopifyFetch(path, { method: "GET" });
}

export async function restPost(path, payload) {
  return shopifyFetch(path, { method: "POST", body: JSON.stringify(payload) });
}

export async function restPut(path, payload) {
  return shopifyFetch(path, { method: "PUT", body: JSON.stringify(payload) });
}

export async function graphql(query, variables = {}) {
  const body = await shopifyFetch("/graphql.json", {
    method: "POST",
    body: JSON.stringify({ query, variables }),
  });
  if (body.errors) {
    throw new Error(`Shopify GraphQL error: ${JSON.stringify(body.errors)}`);
  }
  const userErrors = findUserErrors(body.data);
  if (userErrors.length) {
    throw new Error(`Shopify GraphQL userErrors: ${JSON.stringify(userErrors)}`);
  }
  return body.data;
}

function findUserErrors(data) {
  const errors = [];
  for (const value of Object.values(data || {})) {
    if (value && Array.isArray(value.userErrors) && value.userErrors.length) {
      errors.push(...value.userErrors);
    }
  }
  return errors;
}

export function log(step, message) {
  console.log(`[${step}] ${message}`);
}
