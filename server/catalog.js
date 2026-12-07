export const products = [
  { id: 'fiesta', name: 'Fiesta Donkey', category: 'Animals', price: 3800, color: '#e4d7fa', badge: 'Bestseller', best: true, size: '18 in tall', description: 'Our party mascot, dressed in a rainbow of tissue fringe with a swishy ribbon tail.' },
  { id: 'daisy', name: 'Daisy Daydream', category: 'Florals', price: 3200, color: '#ffe3a5', badge: 'New', best: true, size: '16 in wide', description: 'Soft white petals and a sunny little face. A garden party favorite that looks lovely hanging above the cake.' },
  { id: 'berry', name: 'Berry Sweet', category: 'Food & fun', price: 3400, color: '#f8d8df', badge: '', best: true, size: '17 in tall', description: 'A ripe red strawberry with paper seeds and a leafy green crown. Just the pick for a sweet celebration.' },
  { id: 'star', name: 'Lucky Star', category: 'Stars', price: 3000, color: '#ceebe5', badge: '', best: true, size: '17 in wide', description: 'A golden five-pointed star in layers of fluttery fringe, ready to shine over your party table.' },
  { id: 'rainbow', name: 'Over the Rainbow', category: 'Food & fun', price: 3600, color: '#d6e8f8', badge: '', best: false, size: '18 in wide', description: 'A happy arch of candy-colored stripes perched on two fluffy paper clouds.' },
  { id: 'luna', name: 'Twilight Donkey', category: 'Animals', price: 3800, color: '#e8def5', badge: '', best: false, size: '18 in tall', description: 'Meet our dusk-loving donkey, all lilac, blue and mint with a ribbon mane to match.' }
];

export function quoteOrder(items) {
  if (!Array.isArray(items) || !items.length || items.length > products.length) {
    throw new Error('Your bag must contain at least one valid piñata.');
  }
  const seen = new Set();
  const subtotal = items.reduce((sum, item) => {
    const product = products.find(({ id }) => id === item?.id);
    if (!product || seen.has(item.id) || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 20) {
      throw new Error('Please choose between 1 and 20 of each available piñata.');
    }
    seen.add(item.id);
    return sum + product.price * item.quantity;
  }, 0);
  const shipping = subtotal >= 6000 ? 0 : 500;
  return { subtotal, shipping, total: subtotal + shipping };
}
