import fs from "fs";
import path from "path";
import type { StoreDatabase } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");

const DEFAULT_DB: StoreDatabase = {
  users: [
    {
      id: "usr_demo_admin",
      discordId: "100000000000000001",
      username: "CodexOwner",
      avatar: "",
      role: "admin",
      createdAt: "2026-01-01T00:00:00.000Z",
    },
  ],
  products: [
    {
      id: "prod_base_unlimited",
      name: "Base Unlimited",
      slug: "base-unlimited",
      category: "MTA",
      tag: "Combos",
      price: 152.5,
      oldPrice: 250,
      discountPct: 39,
      badge: "POPULAR",
      description: "Base completa optimizada para MTA:SA con inventario, facciones, garajes y panel administrativo.",
      videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
      downloadUrl: "#download-base-unlimited",
      isOffer: true,
      createdAt: "2026-02-01T00:00:00.000Z",
    },
    {
      id: "prod_som_automotivo",
      name: "Som Automotivo",
      slug: "som-automotivo",
      category: "MTA",
      tag: "Eventos",
      price: 59.17,
      oldPrice: 97,
      discountPct: 39,
      description: "Sistema de audio vehicular sincronizado en tiempo real con ecualizador y control por comando.",
      downloadUrl: "#download-som-automotivo",
      isOffer: true,
      createdAt: "2026-02-02T00:00:00.000Z",
    },
    {
      id: "prod_tutorial",
      name: "Tutorial",
      slug: "tutorial",
      category: "MTA",
      tag: "Login",
      price: 30.5,
      oldPrice: 50,
      discountPct: 39,
      description: "Cámara cinemática de bienvenida y tutorial interactivo para nuevos jugadores en tu servidor.",
      downloadUrl: "#download-tutorial",
      isOffer: true,
      createdAt: "2026-02-03T00:00:00.000Z",
    },
    {
      id: "prod_id_gerenciamento",
      name: "Sistema de ID + Gerenciamento",
      slug: "sistema-id-gerenciamento",
      category: "MTA",
      tag: "Policia",
      price: 36.6,
      oldPrice: 60,
      discountPct: 39,
      badge: "Nuevo",
      description: "Gestión integral de IDs, sanciones, historial y permisos para staff y cuerpos policiales.",
      downloadUrl: "#download-id-gerenciamento",
      isOffer: true,
      createdAt: "2026-02-04T00:00:00.000Z",
    },
    {
      id: "prod_assalto_loja",
      name: "Assalto a loja",
      slug: "assalto-a-loja",
      category: "MTA",
      tag: "Roubo",
      price: 15.0,
      oldPrice: 30,
      discountPct: 50,
      badge: "CUPON 2027",
      description: "Sistema de robo a tiendas configurable con alerta policial, logs a Discord y temporizador.",
      downloadUrl: "#download-assalto-loja",
      isOffer: false,
      createdAt: "2026-02-05T00:00:00.000Z",
    },
    {
      id: "prod_anticheat_mtax",
      name: "Anti-Cheat MTAX",
      slug: "anti-cheat-mtax",
      category: "MTAX",
      tag: "Productos",
      price: 45.0,
      oldPrice: 70,
      discountPct: 35,
      badge: "Beta",
      description: "Protección avanzada contra inyecciones, executors y manipulaciones en servidores MTAX.",
      downloadUrl: "#download-anticheat-mtax",
      isOffer: false,
      createdAt: "2026-02-06T00:00:00.000Z",
    },
  ],
  coupons: [
    {
      code: "CODEX10",
      discountPct: 10,
      active: true,
      uses: 0,
      createdAt: "2026-01-15T00:00:00.000Z",
    },
    {
      code: "2027",
      discountPct: 50,
      active: true,
      uses: 0,
      createdAt: "2026-01-15T00:00:00.000Z",
    },
  ],
  plans: [
    {
      id: "plan_starter",
      name: "Plan Starter Mensual",
      monthlyPrice: 19.99,
      description: "Acceso mensual a scripts esenciales de la tienda con actualizaciones incluidas.",
      scriptIds: ["prod_tutorial", "prod_assalto_loja"],
      active: true,
    },
    {
      id: "plan_pro",
      name: "Plan Pro Mensual",
      monthlyPrice: 49.99,
      description: "Incluye scripts de policía, audio vehicular, gestión de IDs y soporte prioritario.",
      scriptIds: ["prod_som_automotivo", "prod_tutorial", "prod_id_gerenciamento"],
      active: true,
    },
    {
      id: "plan_unlimited",
      name: "Plan Unlimited Mensual",
      monthlyPrice: 89.99,
      description: "Acceso mensual a todo el catálogo de scripts de CodexMarket + Anti-Cheat.",
      scriptIds: [
        "prod_base_unlimited",
        "prod_som_automotivo",
        "prod_tutorial",
        "prod_id_gerenciamento",
        "prod_assalto_loja",
        "prod_anticheat_mtax",
      ],
      active: true,
    },
  ],
  orders: [],
  licenses: [],
  subscriptions: [],
  reviews: [
    {
      id: "rev_1",
      userId: "usr_demo_admin",
      username: "CodexOwner",
      rating: 5,
      comment: "Excelente rendimiento y entregas rápidas en CodexMarket.",
      createdAt: "2026-03-01T00:00:00.000Z",
    },
  ],
  settings: {
    discordWebhookUrl: process.env.DISCORD_WEBHOOK_URL || "",
    paypalEmail: process.env.NEXT_PUBLIC_PAYPAL_EMAIL || "contacto.rdmanuel@gmail.com",
    discordInvite: process.env.NEXT_PUBLIC_DISCORD_INVITE || "https://discord.gg/cFWFFSZKM",
  },
};

export function readDb(): StoreDatabase {
  try {
    if (!fs.existsSync(DB_PATH)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DB, null, 2), "utf8");
      return structuredClone(DEFAULT_DB);
    }
    const raw = fs.readFileSync(DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<StoreDatabase>;
    return {
      ...structuredClone(DEFAULT_DB),
      ...parsed,
      settings: {
        ...DEFAULT_DB.settings,
        ...(parsed.settings || {}),
      },
    };
  } catch {
    return structuredClone(DEFAULT_DB);
  }
}

export function writeDb(db: StoreDatabase): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf8");
}

export async function sendDiscordLog(
  webhookUrl: string | undefined,
  title: string,
  description: string,
  fields: { name: string; value: string; inline?: boolean }[] = []
): Promise<void> {
  const url = (webhookUrl || process.env.DISCORD_WEBHOOK_URL || "").trim();
  if (!url || !url.startsWith("https://discord.com/api/webhooks/")) return;
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: "CodexMarket Logs",
        embeds: [
          {
            title,
            description,
            color: 0xdc143c,
            fields,
            timestamp: new Date().toISOString(),
            footer: { text: "CodexMarket MTA:SA" },
          },
        ],
      }),
    });
  } catch {
    // ignore webhook network errors
  }
}
