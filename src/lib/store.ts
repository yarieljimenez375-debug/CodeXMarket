
import fs from "fs";
import path from "path";
import type { DbSchema } from "./types";

const DB_PATH = path.join(process.cwd(), "data", "db.json");

const DEFAULT_DB: DbSchema = {
  users: [],
  products: [],
  plans: [],
  reviews: [],
  coupons: [],
  orders: [],
  subscriptions: [],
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
        users: [],
        products: [],
        plans: [],
        reviews: [],
        coupons: [],
        orders: [],
        subscriptions: [],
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
      coupons: Array.isArray(parsed.coupons) ? parsed.coupons : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      subscriptions: Array.isArray(parsed.subscriptions)
        ? parsed.subscriptions
        : [],
      settings: {
        ...DEFAULT_DB.settings,
        ...(parsed.settings || {}),
      },
    };
  } catch (error) {
    console.error("Error leyendo la base de datos:", error);

    return {
      ...DEFAULT_DB,
      users: [],
      products: [],
      plans: [],
      reviews: [],
      coupons: [],
      orders: [],
      subscriptions: [],
      settings: { ...DEFAULT_DB.settings },
    };
  }
}

export function writeDb(db: DbSchema): void {
  try {
    const dir = path.dirname(DB_PATH);

    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    fs.writeFileSync(
      DB_PATH,
      JSON.stringify(db, null, 2),
      "utf8"
    );
  } catch (error) {
    console.error("Error guardando la base de datos:", error);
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
            fields: Array.isArray(fields)
              ? fields.slice(0, 25).map((field) => ({
                  name: String(field.name).slice(0, 256),
                  value: String(field.value).slice(0, 1024),
                  inline: Boolean(field.inline),
                }))
              : [],
          },
        ],
      }
    : {
        content: String(webhookUrl || "").slice(0, 1900),
      };

  try {
    await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch (error) {
    console.error("Error enviando registro a Discord:", error);
  }
}
