import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
export async function GET(_request:Request,{params}:{params:Promise<{assetId:string}>}) {
  const {assetId}=await params;
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user)return NextResponse.json({error:'Connexion requise.'},{status:401});
  const {data:asset}=await supabase.from('product_assets').select('id,product_id,asset_type,storage_path').eq('id',assetId).maybeSingle();
  if(!asset || !['main_file','poster','video'].includes(asset.asset_type))return NextResponse.json({error:'Fichier introuvable.'},{status:404});
  const {data:purchase}=await supabase.from('purchases').select('id').eq('user_id',user.id).eq('product_id',asset.product_id).is('revoked_at',null).maybeSingle();
  if(!purchase)return NextResponse.json({error:'Achat confirmé requis.'},{status:403});
  await supabase.from('product_download_events').insert({user_id:user.id,product_asset_id:asset.id});
  const {data,error}=await supabase.storage.from('product-private').createSignedUrl(asset.storage_path,600,{download:true});
  if(error||!data?.signedUrl)return NextResponse.json({error:'Téléchargement momentanément indisponible.'},{status:503});
  return NextResponse.redirect(data.signedUrl,{status:302,headers:{'Cache-Control':'private, no-store'}});
}