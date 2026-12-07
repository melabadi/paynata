export const products = [
  { id: 'fiesta', name: 'Fiesta Donkey', category: 'Animals', price: 3800, color: '#e4d7fa', badge: 'Bestseller', best: true, size: '18 in tall', description: 'Our party mascot, dressed in a rainbow of tissue fringe with a swishy ribbon tail.' },
  { id: 'daisy', name: 'Daisy Daydream', category: 'Florals', price: 3200, color: '#ffe3a5', badge: 'New', best: true, size: '16 in wide', description: 'Soft white petals and a sunny little face. A garden party favorite that looks lovely hanging above the cake.' },
  { id: 'berry', name: 'Berry Sweet', category: 'Food & fun', price: 3400, color: '#f8d8df', badge: '', best: true, size: '17 in tall', description: 'A ripe red strawberry with paper seeds and a leafy green crown. Just the pick for a sweet celebration.' },
  { id: 'star', name: 'Lucky Star', category: 'Stars', price: 3000, color: '#ceebe5', badge: '', best: true, size: '17 in wide', description: 'A golden five-pointed star in layers of fluttery fringe, ready to shine over your party table.' },
  { id: 'rainbow', name: 'Over the Rainbow', category: 'Food & fun', price: 3600, color: '#d6e8f8', badge: '', best: false, size: '18 in wide', description: 'A happy arch of candy-colored stripes perched on two fluffy paper clouds.' },
  { id: 'luna', name: 'Twilight Donkey', category: 'Animals', price: 3800, color: '#e8def5', badge: '', best: false, size: '18 in tall', description: 'Meet our dusk-loving donkey, all lilac, blue and mint with a ribbon mane to match.' },
  { id: 'flutter', name: 'Flutter By', category: 'Animals', price: 3300, color: '#f5d9ec', badge: 'New', best: false, size: '17 in wide', description: 'Big pink paper wings, scalloped fringe and polka dots make this butterfly extra sweet.' },
  { id: 'moon', name: 'Moonbeam', category: 'Stars', price: 3100, color: '#dce8f8', badge: 'New', best: false, size: '16 in wide', description: 'A crescent moon in lavender and buttery yellow with a sleepy little smile.' },
  { id: 'cupcake', name: 'Party Sprinkle', category: 'Food & fun', price: 3500, color: '#fde1d5', badge: '', best: false, size: '17 in tall', description: 'A fluffy pink frosting swirl topped with colorful paper sprinkles and a cherry.' },
  { id: 'mushroom', name: 'Toadstool Picnic', category: 'Food & fun', price: 3400, color: '#f5e1c8', badge: '', best: false, size: '17 in tall', description: 'A rosy red mushroom with polka dots, frilly paper gills and a little woodland charm.' },
  { id: 'cactus', name: 'Prickly Party', category: 'Florals', price: 3200, color: '#d8eee0', badge: '', best: false, size: '17 in tall', description: 'A happily prickly green cactus tucked in a tiny flower-speckled terracotta pot.' },
  { id: 'rocket', name: 'Blast Off', category: 'Stars', price: 3600, color: '#e2def7', badge: 'New', best: false, size: '18 in tall', description: 'A lilac rocket ship trimmed in shiny-looking paper with two fluttery flame tails.' }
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
