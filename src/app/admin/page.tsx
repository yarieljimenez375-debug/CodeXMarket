import { redirect } from "next/navigation";
import Link from "next/link";
import { isOwner } from "@/lib/session";
import { db } from "@/lib/supabase";
export const dynamic="force-dynamic";
export default async function Admin() {
 if(!(await isOwner())) redirect("/");
 const {data}=await db.from("products").select("*").order("created_at",{ascending:false});
 return <main className="admin"><nav><Link className="brand" href="/">UNDERWATER RESOURCES</Link><Link href="/">← Tienda</Link></nav><div className="adminwrap"><div className="eyebrow">OWNER DASHBOARD</div><h1>Administrar productos</h1><p className="muted">Solo el usuario Discord autorizado puede publicar o eliminar productos.</p>
 <form className="panel" action="/api/products" method="post" encType="multipart/form-data"><h2>Subir producto</h2><label>Nombre<input name="name" required maxLength={90}/></label><label>Categoría<input name="category" placeholder="FiveM / MTA / UI"/></label><label>Descripción<textarea name="description" rows={3}/></label><div className="two"><label>Precio (USD)<input name="price" type="number" min="0" step="0.01" defaultValue="0"/></label><label>Archivo del producto<input name="file" type="file" required/></label></div><label>Imagen (opcional)<input name="image" type="file" accept="image/*"/></label><label>Enlace externo de descarga (opcional)<input name="download_url" type="url" placeholder="https://..."/></label><label className="check"><input name="published" type="checkbox" defaultChecked/> Publicar inmediatamente</label><button className="btn" type="submit">Guardar producto ↗</button></form>
 <h2 className="listtitle">Productos ({data?.length||0})</h2>{(data||[]).map(p=><div className="adminitem" key={p.id}><div><b>{p.name}</b><small>{p.published?"Publicado":"Borrador"} · {p.category}</small></div><form action="/api/products/delete" method="post"><input type="hidden" name="id" value={p.id}/><button className="danger">Eliminar</button></form></div>)}</div></main>;
}