import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';
import { getStripe } from '@/lib/payments/stripe';
import { emailLayout,sendTransactionalEmail } from '@/lib/email';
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
 if(rpc.data==='confirmed'){
  let userId:string|undefined;let title='Commande Vendokit';let amount=Number(session.amount_total||0);
  if(orderId){const {data}=await supabase.from('orders').select('user_id,total_fcfa,order_items(products(title))').eq('id',orderId).maybeSingle();userId=data?.user_id;amount=Number(data?.total_fcfa||amount);title=(data?.order_items as any)?.[0]?.products?.title||title;}
  else if(customOrderId){const {data}=await supabase.from('custom_orders').select('user_id,title,price_fcfa').eq('id',customOrderId).maybeSingle();userId=data?.user_id;amount=Number(data?.price_fcfa||amount);title=data?.title||title;}
  if(orderId){
   const {data:commissions}=await supabase.from('referrals').select('referrer_id,commission_fcfa').eq('order_id',orderId);
   for(const commission of commissions||[]){
    await supabase.from('notifications').insert({user_id:commission.referrer_id,type:'referral_commission_pending',title:'Commission de parrainage enregistrée',body:'Une commission de '+new Intl.NumberFormat('fr-FR').format(commission.commission_fcfa)+' FCFA est en attente de validation.'});
   }
  }
  if(userId){
   await supabase.from('notifications').insert({user_id:userId,type:'payment_confirmed',title:'Paiement confirmé',body:'Ton paiement de '+new Intl.NumberFormat('fr-FR').format(amount)+' FCFA est confirmé.'});
   const {data:userData}=await supabase.auth.admin.getUserById(userId);
   if(userData.user?.email)await sendTransactionalEmail({to:userData.user.email,subject:'Paiement confirmé — Vendokit',html:emailLayout('Paiement confirmé','<p>Ta commande <strong>'+title+'</strong> est confirmée.</p><p>Montant : <strong>'+new Intl.NumberFormat('fr-FR').format(amount)+' FCFA</strong></p><p>Retrouve ton espace client pour suivre ta commande.</p>')});
   const adminEmail=process.env.ADMIN_EMAIL;
   if(adminEmail)await sendTransactionalEmail({to:adminEmail,subject:'Nouvelle vente — Vendokit',html:emailLayout('Nouvelle vente','<p>Commande : <strong>'+title+'</strong></p><p>Montant : <strong>'+new Intl.NumberFormat('fr-FR').format(amount)+' FCFA</strong></p>')});
  }
 }
 return NextResponse.json({received:true,result:rpc.data});
}