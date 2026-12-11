import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getSiteUrl,getStripe } from '@/lib/payments/stripe';
const schema=z.object({product_id:z.string().uuid(),coupon_code:z.string().trim().max(80).optional()});
type OrderRow={order_id:string;total_fcfa:number;product_title:string};
export async function POST(request:Request){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)return NextResponse.json({error:'Connecte-toi avant de payer.'},{status:401});
 const parsed=schema.safeParse(await request.json());if(!parsed.success)return NextResponse.json({error:'Produit invalide.'},{status:400});
 let stripe:ReturnType<typeof getStripe>;let siteUrl:string;
 try{stripe=getStripe();siteUrl=getSiteUrl();}catch{return NextResponse.json({error:'Le paiement Stripe n’est pas encore configuré.'},{status:503});}
 const {data,error}=await supabase.rpc('create_stripe_order',{p_product_id:parsed.data.product_id,p_coupon_code:parsed.data.coupon_code||null});
 const order=(Array.isArray(data)?data[0]:data) as OrderRow|null;
 if(error||!order)return NextResponse.json({error:'Impossible de préparer la commande.'},{status:400});
 try{
  const session=await stripe.checkout.sessions.create({mode:'payment',payment_method_types:['card'],line_items:[{price_data:{currency:'xof',unit_amount:Number(order.total_fcfa),product_data:{name:order.product_title}},quantity:1}],client_reference_id:order.order_id,metadata:{order_id:order.order_id,user_id:user.id},success_url:siteUrl+'/paiement/verification?session_id={CHECKOUT_SESSION_ID}',cancel_url:siteUrl+'/paiement/annule?order_id='+order.order_id});
  if(!session.url)throw new Error('Stripe checkout URL missing');
  await supabase.rpc('attach_stripe_order_session',{p_order_id:order.order_id,p_session_id:session.id,p_checkout_url:session.url});
  return NextResponse.json({url:session.url});
 }catch{return NextResponse.json({error:'Impossible de démarrer le paiement Stripe.'},{status:502});}
}