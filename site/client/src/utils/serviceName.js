// A service's name as the redesign writes it in headings and sentences: sentence case
// ("Personal training", "Competition preparation"), whatever case the CMS name is in.
export function serviceTitle(name) {
  const [first = '', ...rest] = String(name || '').trim().split(/\s+/)
  return [first, ...rest.map((w) => w.toLowerCase())].join(' ')
}
