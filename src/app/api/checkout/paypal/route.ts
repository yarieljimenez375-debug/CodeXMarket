import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { readDb, writeDb, sendDiscordLog } from "@/lib/store";
import type { OrderItem } from "@/lib/types";

export async function POST(req: NextRequest) {
  const session = getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Debes iniciar sesión para comprar." }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const itemsInput = Array.isArray(body.items) ? body.items : [];
  const planId = typeof body.planId === "string" ? body.planId : "";
  const couponCode = typeof body.couponCode === "string" ? body.couponCode.trim().toUpperCase() : "";
  const paypalOrderId = typeof body.paypalOrderId === "string" ? body.paypalOrderId.trim() : `PP-${Date.now()}`;

  const db = readDb();
  const paypalEmail = db.settings.paypalEmail || "contacto.rdmanuel@gmail.com";

  if (planId) {
    const plan = db.plans.find((p) => p.id === planId && p.active);
    if (!plan) return NextResponse.json({ error: "Plan no encontrado." }, { status: 404 });

    const sub = {
      id: `sub_${Date.now()}`,
      userId: session.id,
      planId: plan.id,
      planName: plan.name,
      monthlyPrice: plan.monthlyPrice,
      status: "ACTIVE" as const,
      renewsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      monthsActive: 1,
    };
    db.subscriptions.push(sub);

    // Grant access to scripts included in the plan
    for (const sid of plan.scriptIds) {
      const prod = db.products.find((p) => p.id === sid);
      if (prod && !db.licenses.some((l) => l.userId === session.id && l.productId === prod.id)) {
        db.licenses.push({
          id: `lic_${Date.now()}_${prod.id}`,
          userId: session.id,
          productId: prod.id,
          productName: prod.name,
          category: prod.category,
          serverIp: "",
          serverPort: "22003",
          updatedAt: new Date().toISOString(),
        });
      }
    }

    const order = {
      id: `ord_${Date.now()}`,
      userId: session.id,
      discordId: session.discordId,
      username: session.username,
      items: [{ productId: plan.id, name: `${plan.name} (Mensual)`, price: plan.monthlyPrice, qty: 1, category: "MTA" as const }],
      total: plan.monthlyPrice,
      discount: 0,
      paymentMethod: "PayPal" as const,
      paypalEmail,
      paypalOrderId,
      status: "PAID" as const,
      createdAt: new Date().toISOString(),
    };
    db.orders.unshift(order);
    writeDb(db);

    await sendDiscordLog(
      db.settings.discordWebhookUrl,
      "Nueva Suscripción PayPal (CodexMarket)",
      `Usuario **${session.username}** activó **${plan.name}**.`,
      [
        { name: "Monto Mensual", value: `$${plan.monthlyPrice.toFixed(2)} USD`, inline: true },
        { name: "PayPal Destino", value: paypalEmail, inline: true },
        { name: "Ref PayPal", value: paypalOrderId, inline: false },
      ]
    );
    return NextResponse.json({ ok: true, order, subscription: sub });
  }

  const resolvedItems: OrderItem[] = [];
  for (const it of itemsInput) {
    const prod = db.products.find((p) => p.id === it.productId);
    if (prod) {
      resolvedItems.push({
        productId: prod.id,
        name: prod.name,
        price: prod.price,
        qty: Math.max(1, Number(it.qty) || 1),
        category: prod.category,
      });
    }
  }

  if (resolvedItems.length === 0) {
    return NextResponse.json({ error: "El carrito está vacío." }, { status: 400 });
  }

  const subtotal = resolvedItems.reduce((acc, i) => acc + i.price * i.qty, 0);
  let discount = 0;
  let appliedCoupon: string | undefined;

  if (couponCode) {
    const coupon = db.coupons.find((c) => c.active && c.code.toUpperCase() === couponCode);
    if (coupon) {
      discount = Number(((subtotal * coupon.discountPct) / 100).toFixed(2));
      appliedCoupon = coupon.code;
      coupon.uses += 1;
    }
  }

  const total = Math.max(0, Number((subtotal - discount).toFixed(2)));

  const order = {
    id: `ord_${Date.now()}`,
    userId: session.id,
    discordId: session.discordId,
    username: session.username,
    items: resolvedItems,
    total,
    discount,
    couponCode: appliedCoupon,
    paymentMethod: "PayPal" as const,
    paypalEmail,
    paypalOrderId,
    status: "PAID" as const,
    createdAt: new Date().toISOString(),
  };
  db.orders.unshift(order);

  for (const item of resolvedItems) {
    const exists = db.licenses.some((l) => l.userId === session.id && l.productId === item.productId);
    if (!exists) {
      db.licenses.push({
        id: `lic_${Date.now()}_${item.productId}`,
        userId: session.id,
        productId: item.productId,
        productName: item.name,
        category: item.category,
        serverIp: "",
        serverPort: "22003",
        updatedAt: new Date().toISOString(),
      });
    }
  }

  writeDb(db);

  await sendDiscordLog(
    db.settings.discordWebhookUrl,
    "Nueva Compra PayPal (CodexMarket)",
    `Usuario **${session.username}** completó una compra.`,
    [
      { name: "Total", value: `$${total.toFixed(2)} USD`, inline: true },
      { name: "Cupón", value: appliedCoupon || "Ninguno", inline: true },
      { name: "PayPal Destino", value: paypalEmail, inline: true },
      { name: "Productos", value: resolvedItems.map((i) => `${i.name} x${i.qty}`).join(", "), inline: false },
    ]
  );

  return NextResponse.json({ ok: true, order });
}
