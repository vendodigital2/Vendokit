import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Vendokit — Le digital prêt à revendre',
  description: 'Achète tes produits digitaux avec un kit publicitaire prêt à publier : 5 affiches et 3 vidéos incluses.',
  applicationName: 'Vendokit',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/favicon.png', apple: '/apple-touch-icon.png' },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#1D4ED8' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}</body></html>;
}