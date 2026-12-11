# Vendokit

Application web progressive de vente de produits digitaux avec droit de revente et kit publicitaire (5 affiches + 3 vidéos).

## Stack
- Next.js App Router, React, TypeScript strict
- Tailwind CSS
- Supabase Auth, Postgres, Row Level Security et Storage
- SaaSPay pour les paiements (serveur uniquement)
- Resend pour les e-mails transactionnels
- Déploiement Vercel depuis GitHub

## Démarrage
1. Installer Node.js 22 ou supérieur.
2. Copier .env.example vers .env.local et renseigner les clés.
3. Exécuter npm install puis npm run dev.
4. Vérifier avec npm run typecheck, npm run lint et npm test.

Les secrets Supabase service role, SaaSPay, Resend et CRON_SECRET sont réservés au serveur. Aucun paiement ni produit fictif ne doit être affiché.
