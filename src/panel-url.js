export function panelUrl(href, name) {
  const url = new URL(href);
  if (name === 'account' || name === 'bag') url.searchParams.set('panel', name);
  else url.searchParams.delete('panel');
  return `${url.pathname}${url.search}${url.hash}`;
}
