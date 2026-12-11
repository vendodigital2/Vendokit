# Décisions techniques Vendokit

- Interface entièrement en français, mobile-first, monnaie XOF affichée en FCFA sans décimales.
- Les achats et téléchargements ne sont jamais disponibles hors connexion.
- Les originaux sont stockés dans des buckets privés ; les aperçus seuls sont publics.
- Le rôle administrateur est contrôlé en base et côté serveur ; le client ne peut pas modifier son rôle.
- Les accès aux achats sont accordés uniquement après confirmation vérifiée par webhook du prestataire de paiement.
- Les produits gratuits nécessitent une inscription et un produit publié explicitement marqué gratuit.
- Aucun produit, avis, compteur ou chiffre d'affaires de démonstration n'est créé.
- La structure de paiement reste isolée pour permettre le changement de prestataire ; le cahier initial mentionne SaaSPay, la demande ultérieure du propriétaire indique Stripe à la phase de paiement. La compatibilité réelle de Stripe avec le pays du compte marchand et la devise XOF devra être vérifiée avant activation.
