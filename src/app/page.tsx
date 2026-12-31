import Link from "next/link";
import { currentUser, isOwner } from "@/lib/session";
import { db } from "@/lib/supabase";

export const dynamic = "force-dynamic";
export default async function Home() {
 const user = await currentUser();
 const owner = await isOwner();
 let products:any[] = [];
 if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
   const {data} = await db.from("products").select("*").eq("published",true).order("created_at",{ascending:false});
   products = data || [];
 }
 return <main>
  <nav><Link className="brand" href="/">UNDERWATER<span> RESOURCES</span></Link><div className="navright">
   {user ? <><span className="user">@{user.username}</span>{owner && <Link href="/admin">Panel admin</Link>}<a href="/api/auth/logout">Salir</a></> : <a className="btn small" href="/api/auth/discord">Entrar con Discord</a>}
  </div></nav>
  <section className="hero"><div className="eyebrow">DIGITAL RESOURCE MARKETPLACE</div><h1>Build your server.<br/><em>Make it yours.</em></h1><p>Recursos seleccionados para FiveM, sistemas y herramientas para tu comunidad.</p><a className="btn" href="#catalog">Explorar recursos <b>↗</b></a><div className="heroTag">FIVEM / DEVELOPMENT / TOOLS</div></section>
  <section id="catalog" className="catalog"><div className="sectionhead"><div><div className="eyebrow">CATÁLOGO</div><h2>Recursos disponibles</h2></div><span>{products.length} PRODUCTOS</span></div>
   {products.length ? <div className="products">{products.map(p=><article className="product" key={p.id}><div className="productimage">{p.image_url?<img src={p.image_url} alt={p.name}/>:<span>UW / RESOURCE</span>}</div><div className="productbody"><small>{p.category || "FIVEM RESOURCE"}</small><h3>{p.name}</h3><p>{p.description}</p><div className="buyrow"><strong>{p.price ? `$${Number(p.price).toFixed(2)}` : "Gratis"}</strong>{p.download_url?<a href={p.download_url} target="_blank" rel="noreferrer">Obtener ↗</a>:<span>Próximamente</span>}</div></div></article>)}</div> : <div className="empty">Aún no hay productos publicados. Vuelve pronto.</div>}
  </section>
  <section className="tools"><div><div className="eyebrow">DEVELOPER TOOL</div><h2>Lua source utility</h2><p>Valida y minifica archivos Lua para preparar tus scripts.</p></div><Link className="btn outline" href="/lua">Abrir herramienta ↗</Link></section>
  <footer>© {new Date().getFullYear()} UNDERWATER RESOURCES <span>Made for creators.</span></footer>
 </main>;
}