import Link from 'next/link';

export default function HomePage() {
  return <main className="shell">
    <header className="header"><Link href="/" className="brand">Vendokit</Link><nav><Link href="/catalogue">Catalogue</Link></nav></header>
    <section className="hero">
      <span className="eyebrow">LE DIGITAL PRÊT À REVENDRE</span>
      <h1>Ton prochain produit digital,<br/><span>avec son kit pour le vendre.</span></h1>
      <p>Choisis un produit digital et reçois tout ce qu’il faut pour commencer à le promouvoir : le fichier principal, 5 affiches et 3 vidéos publicitaires.</p>
      <Link className="cta" href="/catalogue">Découvrir le catalogue ↗</Link>
      <div className="included"><span>✓ 5 affiches incluses</span><span>✓ 3 vidéos incluses</span><span>✓ Accès après confirmation</span></div>
    </section>
    <section className="features"><h2>Pas seulement un fichier. Un kit complet.</h2><div className="cards">
      <article><b>Le produit principal</b><p>Le fichier digital que tu as choisi, accessible depuis ton espace après validation du paiement.</p></article>
      <article><b>5 affiches publicitaires</b><p>Cinq visuels distincts pour présenter le produit et le partager auprès de ton audience.</p></article>
      <article><b>3 vidéos promotionnelles</b><p>Trois vidéos pour varier tes publications et faire connaître ton offre.</p></article>
    </div></section>
    <footer>© {new Date().getFullYear()} Vendokit · <Link href="/conditions-generales">Conditions générales</Link> · <Link href="/confidentialite">Confidentialité</Link> · <Link href="/mentions-legales">Mentions légales</Link> · <Link href="/contact">Contact</Link></footer>
  </main>;
}