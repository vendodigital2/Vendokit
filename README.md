# Vendokit

Application web progressive en français pour la vente de produits digitaux avec droit de revente, comprenant le fichier principal et un kit publicitaire de 5 affiches et 3 vidéos, les commandes personnalisées, les espaces client et administrateur.

## Technologies
- Next.js App Router, React, TypeScript strict, Tailwind CSS
- Supabase Auth, Postgres, Row Level Security et Storage
- Stripe Checkout en XOF, avec confirmation exclusivement par webhook signé
- Resend pour les e-mails transactionnels
- Vercel et GitHub

## Démarrage
1. Installer Node.js 22 ou supérieur.
2. Copier .env.example vers .env.local et renseigner les variables nécessaires.
3. Exécuter npm install puis npm run dev.
4. Vérifier avec npm run typecheck, npm run lint et npm test.

## Sécurité
- Les secrets Stripe, Supabase service role, Resend et CRON_SECRET restent exclusivement côté serveur.
- Aucun achat n'est accordé au retour navigateur : seul le webhook Stripe signé peut confirmer une commande.
- Les fichiers originaux et les livraisons sont stockés dans des buckets privés. Les liens de téléchargement sont signés et temporaires.
- Les politiques RLS isolent les données de chaque client et le rôle admin est attribué uniquement en base.
- Les produits gratuits ne donnent accès qu'après inscription et validation d'un produit publié explicitement gratuit.

## Déploiement
La branche main est liée au projet Vercel vendokit. Chaque commit déclenche un build de production. Les secrets doivent être ajoutés dans les variables d'environnement Vercel avant l'activation des paiements et des e-mails.

## Configuration externe encore requise
- STRIPE_SECRET_KEY et STRIPE_WEBHOOK_SECRET provenant du compte Stripe marchand.
- SUPABASE_SERVICE_ROLE_KEY dans les variables serveur Vercel pour le webhook.
- RESEND_API_KEY et EMAIL_FROM pour les e-mails.
- ADMIN_EMAIL pour attribuer le rôle administrateur en base.
- Identifiants OAuth Google si la connexion Google doit être activée.
