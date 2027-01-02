// Where a "book a visit" link goes. Northwest Arkansas pages open the Rogers
// calendar first; everything else opens /book on Bryant. Import-free on
// purpose: scripts/prerender.mjs loads it on its own.
export const ROGERS_BOOK_PATH = '/book?showroom=rogers';

export function bookPath(region?: string): string {
  return region === 'nwa' ? ROGERS_BOOK_PATH : '/book';
}
