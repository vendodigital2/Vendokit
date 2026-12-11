import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { ReviewForm } from '@/components/review-form';
export const revalidate=0;
export default async function ProductPage({params}:{params:Promise<{slug:string}>}) {
 const {slug}=await params;
 const supabase=await createClient();
 const {data:p}=await supabase.from('products').select('id,title,slug,description,price_fcfa,compare_at_fcfa,is_free,license_text,promotion_ends_at,cover_path').eq('slug',slug).eq('status','published').maybeSingle();
 if(!p)notFound();
 const cover=p.cover_path?supabase.storage.from('product-previews').getPublicUrl(p.cover_path).data.publicUrl:null;
 const {data:previews}=await supabase.from('product_assets').select('id,storage_path,mime_type,sort_order').eq('product_id',p.id).eq('asset_type','preview').order('sort_order');
 const {data:{user}}=await supabase.auth.getUser();
 const {data:reviews}=await supabase.from('reviews').select('id,rating,body,created_at').eq('product_id',p.id).eq('status','published').order('created_at',{ascending:false}).limit(20);
 let canReview=false;if(user){const {data:owned}=await supabase.from('purchases').select('id').eq('user_id',user.id).eq('product_id',p.id).is('revoked_at',null).maybeSingle();canReview=Boolean(owned);}
 return <main className="shell"><header className="header"><Link href="/" className="brand">Vendokit</Link><Link href="/catalogue">Catalogue</Link></header><section className="features"><span className="eyebrow">KIT PUBLICITAIRE INCLUS</span><h1>{p.title}</h1>{cover&&<img src={cover} alt={p.title} style={{width:'100%',maxWidth:560,aspectRatio:'4/3',objectFit:'cover',borderRadius:16}}/>}<p>{p.description}</p><h2>{p.is_free?'Gratuit':new Intl.NumberFormat('fr-FR').format(p.price_fcfa)+' FCFA'}</h2>{p.compare_at_fcfa&&<p><del>{new Intl.NumberFormat('fr-FR').format(p.compare_at_fcfa)} FCFA</del></p>}<div className="cards"><article><b>1 produit principal</b><p>Le fichier digital à revendre.</p></article><article><b>5 affiches</b><p>Cinq visuels publicitaires distincts.</p></article><article><b>3 vidéos</b><p>Trois vidéos de promotion.</p></article></div><h2>Licence de revente</h2><p>{p.license_text}</p>{previews?.length?<div className="cards">{previews.map(a=>{const url=supabase.storage.from('product-previews').getPublicUrl(a.storage_path).data.publicUrl;return <article key={a.id}>{a.mime_type?.startsWith('video/')?<video src={url} controls playsInline style={{width:'100%',borderRadius:12}}/>:<img src={url} alt={'Aperçu '+a.sort_order} style={{width:'100%',borderRadius:12}}/>}</article>;})}</div>:null}<p><Link className="cta" href={'/connexion?next='+encodeURIComponent('/acheter/'+p.slug)}>Continuer vers l’achat</Link></p><h2>Avis des acheteurs</h2>{reviews?.length?<div className="cards">{reviews.map(r=><article key={r.id}><b>{r.rating}/5</b><p>{r.body}</p><small>{new Date(r.created_at).toLocaleDateString('fr-FR')}</small></article>)}</div>:<p>Aucun avis publié pour le moment.</p>}{canReview?<ReviewForm productId={p.id}/>:null}</section></main>;
}