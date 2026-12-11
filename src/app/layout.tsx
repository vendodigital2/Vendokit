import type { Metadata, Viewport } from 'next';
import './globals.css';
import { ServiceWorkerRegister } from '@/components/service-worker-register';

export const metadata: Metadata = {
  title: 'Vendokit — Le digital prêt à revendre',
  description: 'Achète tes produits digitaux avec un kit publicitaire prêt à publier : 5 affiches et 3 vidéos incluses.',
  applicationName: 'Vendokit',
  manifest: '/manifest.webmanifest',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#1D4ED8' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body><ServiceWorkerRegister />{children}</body></html>;
}