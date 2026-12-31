import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import { readDb } from "@/lib/store";

export const dynamic = "force-dynamic";

export default function LuaPage() {
  const session = getSessionUser();
  if (!session) redirect("/");
  const db = readDb();
  const dbUser = db.users.find((u) => u.id === session.id || u.discordId === session.discordId);
  if ((dbUser?.role || session.role) !== "admin") redirect("/");

  return (
    <main>
      <nav>
        <Link className="brand" href="/admin">CODEXMARKET ADMIN</Link>
        <Link href="/admin">← Volver al Admin</Link>
      </nav>
      <section className="lua">
        <div className="eyebrow">ADMIN ONLY / LUA UTILITY</div>
        <h1>Lua source utility</h1>
        <p>Herramienta exclusiva para administradores.</p>
        <form action="/api/lua" method="post">
          <label>Pega tu código Lua
            <textarea name="source" rows={16} placeholder="-- Tu código Lua aquí..." required />
          </label>
          <button className="btn">Minificar y descargar</button>
        </form>
      </section>
    </main>
  );
}
