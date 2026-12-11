import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getSiteUrl,getStripe } from '@/lib/payments/stripe';
const schema=z.object({type:z.enum(['poster','video','other']),title:z.string().trim().min(3).max(120),description:z.string().trim().min(10).max(5000),audience:z.string().max(500).default(''),style:z.string().max(500).default(''),whatsapp:z.string().trim().min(7).max(25),deadline:z.string().optional().default('')});
export async function POST(request:Request){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();
 if(!user)return NextResponse.json({error:'Connexion requise.'},{status:401});
 let stripe:ReturnType<typeof getStripe>;let siteUrl:string;
 try{stripe=getStripe();siteUrl=getSiteUrl();}catch{return NextResponse.json({error:'Le paiement Stripe n’est pas encore configuré.'},{status:503});}
 const parsed=schema.safeParse(await request.json());if(!parsed.success)return NextResponse.json({error:'Vérifie les champs du formulaire.'},{status:400});
 const {type,title,description,audience,style,whatsapp,deadline}=parsed.data;
 const {data:priceSetting}=await supabase.from('site_settings').select('value').eq('key','custom_order_price').maybeSingle();
 const orderPrice=Number(priceSetting?.value??1000);
 const {data:order,error}=await supabase.from('custom_orders').insert({user_id:user.id,request_type:type,title,description,target_audience:audience,style,whatsapp,desired_deadline:deadline||null,price_fcfa:orderPrice,status:'pending_payment'}).select('id,price_fcfa').single();
 if(error||!order)return NextResponse.json({error:'Impossible de créer la commande.'},{status:400});
 try{
  const session=await stripe.checkout.sessions.create({mode:'payment',payment_method_types:['card'],line_items:[{price_data:{currency:'xof',unit_amount:Number(order.price_fcfa),product_data:{name:'Commande personnalisée Vendokit — '+title}},quantity:1}],client_reference_id:order.id,metadata:{custom_order_id:order.id,user_id:user.id},success_url:siteUrl+'/paiement/verification?session_id={CHECKOUT_SESSION_ID}',cancel_url:siteUrl+'/paiement/annule?custom_order_id='+order.id});
  if(!session.url)throw new Error('Stripe checkout URL missing');
  await supabase.rpc('create_stripe_custom_order_session',{p_custom_order_id:order.id,p_session_id:session.id});
  return NextResponse.json({id:order.id,checkout_url:session.url},{status:201});
 }catch{return NextResponse.json({error:'Commande créée mais session Stripe indisponible. Contacte le support avant de recommencer.',id:order.id},{status:502});}
}