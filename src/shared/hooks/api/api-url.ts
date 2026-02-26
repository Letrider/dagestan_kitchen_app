const baseUrl = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

export function buildApiUrl(path: string) {
	return `${baseUrl}${path}`;
}
