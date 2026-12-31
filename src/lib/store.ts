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
    discordWebhookUrl: "",
    paypalEmail: "contacto.rdmanuel@gmail.com",
    currency: "USD",
  },
};

export interface DiscordEmbedField {
  name: string;
  value: string;
  inline?: boolean;
}

export function readDb(): DbSchema {
  try {
    if (!fs.existsSync(DB_PATH)) {
      return {
        ...DEFAULT_DB,
        products: [],
        plans: [],
        reviews: [],
        users: [],
        settings: { ...DEFAULT_DB.settings },
      };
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
    return {
      ...DEFAULT_DB,
      products: [],
      plans: [],
      reviews: [],
      users: [],
      settings: { ...DEFAULT_DB.settings },
    };
  }
}

export function writeDb(db: DbSchema): void {
  try {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf8");
  } catch {
    // En entornos serverless el filesystem puede ser de solo lectura; Supabase maneja la persistencia
  }
}

export async function sendDiscordLog(
  webhookUrl?: string,
  title?: string,
  description?: string,
  fields?: DiscordEmbedField[]
): Promise<void> {
  const url =
    webhookUrl ||
    process.env.DISCORD_WEBHOOK_URL ||
    process.env.DISCORD_LOG_WEBHOOK;
  if (!url) return;

  const isEmbed =
    typeof title === "string" ||
    typeof description === "string" ||
    Array.isArray(fields);

  const payload = isEmbed
    ? {
        embeds: [
          {
            title: String(title || "CodexMarket Log"),
            description: String(description || "").slice(0, 4000),
            color: 0xe11d38,
            fields: Array.isArray(fields) ? fields.slice(0, 25) : [],
          },
        ],
      }
    : {
        content: String(webhookUrl || "").slice(0, 1900),
      };

  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    // Ignorar fallos de red del webhook para no tumbar las rutas API
  }
}
