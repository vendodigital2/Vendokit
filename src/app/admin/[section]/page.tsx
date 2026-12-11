import Link from 'next/link';
import { notFound,redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { ReferralStatus } from '@/components/referral-status';
import { ReviewModeration } from '@/components/review-moderation';
export const revalidate=0;
const sections:Record<string,{title:string,table:string,columns:string[]}> = {
 ventes:{title:'Ventes',table:'orders',columns:['id','user_id','status','total_fcfa','created_at']},
 clients:{title:'Clients',table:'profiles',columns:['id','full_name','phone','role','created_at']},
 paiements:{title:'Paiements',table:'payments',columns:['id','order_id','custom_order_id','status','amount_fcfa','provider_reference','created_at']},
 commandes:{title:'Commandes personnalisées',table:'custom_orders',columns:['id','title','request_type','status','price_fcfa','whatsapp','created_at']},
 coupons:{title:'Codes promo',table:'coupons',columns:['id','code','discount_type','discount_value','expires_at','uses','max_uses','active']},
 parrainage:{title:'Parrainage',table:'referrals',columns:['id','referrer_id','referred_id','order_id','commission_fcfa','status','created_at']},
 avis:{title:'Avis clients',table:'reviews',columns:['id','user_id','product_id','rating','body','status','created_at']},
 categories:{title:'Catégories',table:'categories',columns:['id','name','slug','sort_order','created_at']},
 reglages:{title:'Réglages',table:'site_settings',columns:['key','value','updated_at']},
 activite:{title:'Journal d’activité',table:'audit_log',columns:['id','admin_id','action','target_type','target_id','details','created_at']}
};
export default async function AdminSection({params}:{params:Promise<{section:string}>}) {
 const {section}=await params;const config=sections[section];if(!config)notFound();
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect('/connexion?next=/admin/'+section);
 const {data:profile}=await supabase.from('profiles').select('role,is_active').eq('id',user.id).maybeSingle();if(profile?.role!=='admin'||!profile.is_active)redirect('/');
 const orderColumn=section==='reglages'?'updated_at':'created_at';const {data,error}=await supabase.from(config.table).select(config.columns.join(',')).order(orderColumn,{ascending:false}).limit(100);
 const format=(v:any)=>v===null||v===undefined?'—':typeof v==='object'?JSON.stringify(v):String(v);
 return <main className="shell"><header className="header"><Link href="/admin" className="brand">Vendokit Admin</Link><Link href="/">Voir le site</Link></header><section className="features"><span className="eyebrow">ADMINISTRATION</span><h1>{config.title}</h1>{section==='coupons'?<p><Link className="cta" href="/admin/coupons/nouveau">Créer un code promo</Link></p>:null}{error?<p role="alert">Impossible de charger ces données.</p>:!data?.length?<p>Aucune donnée enregistrée pour le moment.</p>:<div style={{overflowX:'auto'}}><table style={{width:'100%',borderCollapse:'collapse',fontSize:14}}><thead><tr>{config.columns.map(c=><th key={c} style={{textAlign:'left',padding:12,borderBottom:'1px solid #e5eaf4'}}>{c}</th>)}</tr></thead><tbody>{data.map((row:any,i:number)=><tr key={String(row.id??row.key??i)}>{config.columns.map(c=><td key={c} style={{padding:12,borderBottom:'1px solid #eef1f6',maxWidth:260,overflowWrap:'anywhere'}}>{section==='commandes'&&c==='id'?<Link href={'/admin/commandes/'+row.id}>Ouvrir ↗</Link>:section==='parrainage'&&c==='status'?<ReferralStatus id={row.id} status={row.status}/>:section==='avis'&&c==='status'?<ReviewModeration id={row.id} status={row.status}/>:format(row[c])}</td>)}</tr>)}</tbody></table></div>}</section></main>;
}