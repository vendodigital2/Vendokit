import type {Metadata,Viewport} from 'next';
import './globals.css';
import {ServiceWorkerRegister} from '@/components/service-worker-register';
import {InstallPrompt} from '@/components/install-prompt';
const siteUrl=process.env.NEXT_PUBLIC_SITE_URL||'https://vendokit-three.vercel.app';
export const metadata:Metadata={
 metadataBase:new URL(siteUrl),
 title:{default:'Vendokit — Le digital prêt à revendre',template:'%s | Vendokit'},
 description:'Achète tes produits digitaux avec un kit publicitaire prêt à publier : 5 affiches et 3 vidéos incluses.',
 applicationName:'Vendokit',
 manifest:'/manifest.webmanifest',
 icons:{icon:[{url:'/brand/favicon-32.png',sizes:'32x32',type:'image/png'}],apple:[{url:'/brand/apple-touch-icon.png',sizes:'180x180',type:'image/png'}]},
 appleWebApp:{capable:true,title:'Vendokit',statusBarStyle:'default'},
 openGraph:{type:'website',locale:'fr_FR',siteName:'Vendokit',title:'Vendokit — Le digital prêt à revendre',description:'Un produit digital et son kit publicitaire pour le promouvoir.'},
 twitter:{card:'summary',title:'Vendokit — Le digital prêt à revendre',description:'Un produit digital et son kit publicitaire pour le promouvoir.'},
};
export const viewport:Viewport={width:'device-width',initialScale:1,themeColor:'#1D4ED8'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="fr"><head><meta name="mobile-web-app-capable" content="yes"/></head><body><ServiceWorkerRegister/><InstallPrompt/>{children}</body></html>;}