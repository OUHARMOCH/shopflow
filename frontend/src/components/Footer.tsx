import { Link } from 'react-router-dom';

const shopLinks = [
  ['Audio', '/catalogue?category=audio'],
  ['Informatique', '/catalogue?category=informatique'],
  ['Objets connectés', '/catalogue?category=objets-connectes'],
  ['Promotions', '/catalogue?promo=true'],
] as const;

const helpLinks = [
  ['Suivre ma commande', '/compte'],
  ['Livraison et retours', '/catalogue'],
  ['Moyens de paiement', '/catalogue'],
  ['Nous contacter', '/catalogue'],
] as const;

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <span className="logo logo--light">Shop<span>Flow</span></span>
          <p>High-tech et accessoires livrés en 48 h partout au Maroc, avec paiement sécurisé ou à la livraison.</p>
        </div>
        <nav aria-label="Boutique">
          <h2>Boutique</h2>
          {shopLinks.map(([label, to]) => <Link key={label} to={to}>{label}</Link>)}
        </nav>
        <nav aria-label="Aide">
          <h2>Aide</h2>
          {helpLinks.map(([label, to]) => <Link key={label} to={to}>{label}</Link>)}
        </nav>
        <form className="newsletter" onSubmit={(e) => e.preventDefault()}>
          <label htmlFor="newsletter-email">Recevoir les bons plans</label>
          <div>
            <input id="newsletter-email" type="email" placeholder="votre@email.com" autoComplete="email" />
            <button type="submit" className="btn btn--light">S'inscrire</button>
          </div>
        </form>
      </div>
      <p className="site-footer__legal">
        © {new Date().getFullYear()} ShopFlow · Projet de fin d'études, Master Ingénierie Logicielle, Université Ibn Zohr Agadir
      </p>
    </footer>
  );
}
