import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';
import { getStripe } from '@/lib/payments/stripe';
export const runtime='nodejs';
export async function POST(request:Request){
 const signature=request.headers.get('stripe-signature');const secret=process.env.STRIPE_WEBHOOK_SECRET;
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;const serviceKey=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!signature||!secret)return NextResponse.json({error:'Webhook Stripe non configuré.'},{status:503});
 if(!url||!serviceKey)return NextResponse.json({error:'Accès serveur Supabase non configuré.'},{status:503});
 let event:Stripe.Event;
 try{const body=await request.text();event=getStripe().webhooks.constructEvent(body,signature,secret);}catch{return NextResponse.json({error:'Signature Stripe invalide.'},{status:400});}
 if(event.type!=='checkout.session.completed'&&event.type!=='checkout.session.async_payment_succeeded')return NextResponse.json({received:true});
 const session=event.data.object as Stripe.Checkout.Session;
 if(session.payment_status!=='paid')return NextResponse.json({received:true,pending:true});
 const orderId=session.metadata?.order_id;const customOrderId=session.metadata?.custom_order_id;
 if(!orderId&&!customOrderId)return NextResponse.json({error:'Référence de commande absente.'},{status:400});
 const supabase=createClient(url,serviceKey,{auth:{autoRefreshToken:false,persistSession:false}});
 const args={p_event_id:event.id,p_payload:event as unknown as Record<string,unknown>,p_amount:session.amount_total??0,p_currency:session.currency??'',p_session_id:session.id};
 const rpc=orderId
  ? await supabase.rpc('confirm_stripe_order_payment',{...args,p_order_id:orderId})
  : await supabase.rpc('confirm_stripe_custom_order_payment',{...args,p_custom_order_id:customOrderId});
 if(rpc.error)return NextResponse.json({error:'Confirmation enregistrée en attente de réconciliation.'},{status:500});
 return NextResponse.json({received:true,result:rpc.data});
}