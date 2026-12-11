import Stripe from 'stripe';
let stripe:Stripe|undefined;
export function getStripe():Stripe {
 const key=process.env.STRIPE_SECRET_KEY;
 if(!key)throw new Error('STRIPE_NOT_CONFIGURED');
 if(!stripe)stripe=new Stripe(key);
 return stripe;
}
export function getSiteUrl():string {
 const value=process.env.NEXT_PUBLIC_SITE_URL;
 if(!value)throw new Error('SITE_URL_NOT_CONFIGURED');
 return value.replace(/\/$/,'');
}