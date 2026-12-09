import { useShopResource } from './shop-api.js';

export function MaximeCounter() {
  const counter = useShopResource('/api/maxime-counter', 15000);
  return <section className="maxime-counter wrap" aria-labelledby="maxime-title" lang="fr">
    <h2 id="maxime-title">Une piñata pour Maxime</h2>
    <p>Pour chaque piñata achetée, une de plus pour Maxime !</p>
    <div className="maxime-total" role="status" aria-atomic="true">
      {counter.error ? <p>Compteur indisponible. <button className="text-link" onClick={counter.reload}>Réessayer</button></p>
        : counter.data ? <><strong>{counter.data.total.toLocaleString('fr-CA')}</strong><span>{counter.data.total === 1 ? 'piñata pour Maxime' : 'piñatas pour Maxime'}</span></>
          : <p>Chargement du compteur…</p>}
    </div>
    <p className="maxime-note">Compteur collectif depuis son activation. Geste symbolique, sans envoi réel.</p>
  </section>;
}
