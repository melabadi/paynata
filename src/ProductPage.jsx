import { useEffect, useState } from 'react';
import { ProductArt } from './Art.jsx';
import { money } from './shop-api.js';

const icon = (name, size = 19) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
  {name === 'bag' ? <><path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></> :
    name === 'heart' ? <path d="M20 5.7c-2.6-2.6-6.1-1.5-8 1.1-2-2.6-5.5-3.7-8-1.1-2.5 2.5-2 6.2.5 8.7l7.5 6.6 7.5-6.6c2.5-2.5 3-6.2.5-8.7Z"/> :
      name === 'left' ? <path d="m15 18-6-6 6-6M9 12h11"/> :
        name === 'plus' ? <path d="M12 5v14m-7-7h14"/> : <path d="M5 12h14"/>}
</svg>;

export function ProductPage({ product, products, brand, quantityInBag, saved, onSave, onAdd }) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    document.title = `${product.name} | Paynata`;
    return () => { document.title = 'Paynata | The Piñata Shop'; };
  }, [product]);
  const related = products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 3);
  return <>
    <header className="site-header wrap">
      <a href="/" aria-label="Paynata home">{brand}</a>
      <nav className="product-nav" aria-label="Main navigation">
        <a href="/#shop">Shop all</a>
        <a href={`/?panel=account#shop`}>My account</a>
      </nav>
      <div className="product-page-actions">
        <a className="saved-button round" aria-label={`View saved piñatas (${saved.length})`} href="/?view=saved#shop">{icon('heart')}{saved.length > 0 && <i/>}</a>
        <a className="bag-button" href="/?panel=bag#shop">{icon('bag', 18)} Bag <span>{quantityInBag}</span></a>
      </div>
    </header>
    <main className="product-page wrap">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><a href="/#shop">Piñatas</a><span>/</span><a href={`/?category=${encodeURIComponent(product.category)}#shop`}>{product.category}</a><span>/</span><span aria-current="page">{product.name}</span></nav>
      <section className="product-detail" aria-labelledby="product-title">
        <div className="product-detail-art" style={{ backgroundColor: product.color }}>
          <ProductArt id={product.id}/>
          {product.badge && <span className={`badge ${product.badge === 'New' ? 'new' : ''}`}>{product.badge}</span>}
        </div>
        <div className="product-detail-copy">
          <div className="eyebrow"><span/>{product.category} · HANDMADE WITH LOVE</div>
          <h1 id="product-title">{product.name}</h1>
          <p className="detail-size">{product.size} · Ships ready to fill</p>
          <p className="detail-description">{product.description}</p>
          <p className="detail-price">{money(product.price)}</p>
          <div className="product-buy-row">
            <div className="quantity" aria-label="Quantity">
              <button aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => { setQuantity(q => q - 1); setAdded(false); setError(''); }}>{icon('minus', 15)}</button>
              <span aria-live="polite">{quantity}</span>
              <button aria-label="Increase quantity" disabled={quantity >= 20} onClick={() => { setQuantity(q => q + 1); setAdded(false); setError(''); }}>{icon('plus', 15)}</button>
            </div>
            <button className="primary product-add" onClick={() => {
              const success = onAdd(product, quantity);
              setAdded(success);
              setError(success ? '' : `You can have up to 20 ${product.name} in your bag.`);
            }}>{added ? <>{icon('check')} Added to bag</> : <>Add to bag · {money(product.price * quantity)} {icon('bag', 18)}</>}</button>
          </div>
          {added && <p role="status" className="added-message"><span>{quantity} {product.name}{quantity > 1 ? 's' : ''} in your bag.</span><a href="/?panel=bag#shop">View bag <span aria-label={`${quantityInBag} items`}>({quantityInBag})</span></a></p>}
          {error && <p role="alert" className="error">{error}</p>}
          <div className="product-perks"><p>{icon('check', 17)}Handmade with cheerful layers of tissue fringe</p><p>{icon('check', 17)}Ships unfilled, ready for your party treats</p><p>{icon('check', 17)}Free shipping when your bag reaches $60</p></div>
          <button className={`detail-save ${saved.includes(product.id) ? 'is-saved' : ''}`} aria-pressed={saved.includes(product.id)} onClick={() => onSave(product)}>{icon('heart', 18)}{saved.includes(product.id) ? 'Saved to your favorites' : 'Save to favorites'}</button>
        </div>
      </section>
      {related.length > 0 && <section className="related-products" aria-labelledby="related-title">
        <div className="eyebrow"><span/> MORE TO LOVE</div><h2 id="related-title">More {product.category.toLowerCase()} piñatas</h2>
        <div className="related-grid">{related.map(p => <a key={p.id} className="related-card" href={`/products/${p.id}`}><div className="related-art" style={{ backgroundColor: p.color }}><ProductArt id={p.id}/></div><div><h3>{p.name}</h3><span>{money(p.price)}</span></div></a>)}</div>
      </section>}
    </main>
    <footer className="wrap"><a href="/#shop">{brand}</a><span>Handmade for happy hangs.</span><a className="text-link" href="/#shop">Shop all piñatas</a></footer>
  </>;
}
