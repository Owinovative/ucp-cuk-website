const MEDIA_BASE = (import.meta.env.VITE_MEDIA_BASE_URL || '').replace(/\/$/, '');

export function mediaUrl(path: string): string {
  const clean = path.replace(/^\/?media\//, '').replace(/^\//, '');
  return MEDIA_BASE ? `${MEDIA_BASE}/${clean}` : `/media/${clean}`;
}
