export const site = 'https://lupiq.io';
export const newTab = {target: '_blank', rel: 'noopener noreferrer'};

export function linkAttributes(href: string) {
  const url = URL.parse(href, site);
  return url && (url.protocol === 'http:' || url.protocol === 'https:') && url.origin !== site ? newTab : {};
}
