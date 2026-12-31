import fs from "fs";
import path from "path";
import type { DbSchema } from "./types";

const DB_PATH = path.join(process.cwd(), "data", "db.json");

const DEFAULT_DB: DbSchema = {
  users: [],
  products: [],
  plans: [],
  reviews: [],
  settings: {
    storeName: "CodexMarket",
    discordInvite: "https://discord.gg/cFWFFSZKM",
    paypalEmail: "contacto.rdmanuel@gmail.com",
    currency: "USD",
  },
};

export function readDb(): DbSchema {
  try {
    if (!fs.existsSync(DB_PATH)) {
      return { ...DEFAULT_DB, products: [], plans: [], reviews: [], users: [] };
    }
    const raw = fs.readFileSync(DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<DbSchema>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      products: Array.isArray(parsed.products) ? parsed.products : [],
      plans: Array.isArray(parsed.plans) ? parsed.plans : [],
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
      settings: { ...DEFAULT_DB.settings, ...(parsed.settings || {}) },
    };
  } catch {
    return { ...DEFAULT_DB, products: [], plans: [], reviews: [], users: [] };
  }
}

export function writeDb(db: DbSchema): void {
  try {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf8");
  } catch {
    // Serverless filesystem may be read-only; Supabase handles persistence in production
  }
}

export async function sendDiscordLog(message: string, webhookUrl?: string): Promise<void> {
  const url =
    webhookUrl ||
    process.env.DISCORD_WEBHOOK_URL ||
    process.env.DISCORD_LOG_WEBHOOK;
  if (!url) return;
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: String(message || "").slice(0, 1900) }),
    });
  } catch {
    // Ignore webhook network errors
  }
}
