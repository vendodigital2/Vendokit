import Link from 'next/link';
export default function CataloguePage() {
  return <main className="shell"><header className="header"><Link href="/" className="brand">Vendokit</Link><Link href="/">Accueil</Link></header><section className="features"><span className="eyebrow">CATALOGUE</span><h1>Les produits disponibles</h1><p>Aucun produit n’est publié pour le moment. Reviens bientôt.</p></section></main>;
}