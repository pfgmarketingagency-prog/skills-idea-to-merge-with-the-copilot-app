const slugPattern = /^mona-[A-Za-z0-9]+$/;

export function normalizeUrl(value) {
  if (typeof value !== 'string') return null;

  const trimmed = value.trim();
  if (!trimmed) return null;

  const hasScheme = /^[a-z][a-z\d+.-]*:/i.test(trimmed);
  const candidate = hasScheme ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (!['http:', 'https:'].includes(parsed.protocol) || !parsed.hostname) return null;
    return parsed.href;
  } catch {
    return null;
  }
}

export function parseStoredBookmarks(serialized) {
  if (typeof serialized !== 'string' || serialized.trim() === '') return [];

  let parsed;
  try {
    parsed = JSON.parse(serialized);
  } catch {
    return [];
  }

  if (!Array.isArray(parsed)) return [];

  const bookmarks = [];
  const seenSlugs = new Set();

  for (const entry of parsed) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;

    const url = normalizeUrl(entry.url);
    if (typeof entry.slug !== 'string' || !slugPattern.test(entry.slug) || !url) continue;
    if (seenSlugs.has(entry.slug)) continue;

    seenSlugs.add(entry.slug);
    bookmarks.push({ url, slug: entry.slug });
  }

  return bookmarks;
}

export function formatBookmark({ url, slug }) {
  return `${url} :: ${slug}`;
}
