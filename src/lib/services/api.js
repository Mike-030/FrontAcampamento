import { get } from 'svelte/store';
import { browser } from '$app/environment';
import { goto } from '$app/navigation';
import { token as authToken, setLogout } from '$lib/stores/auth.js';

export const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
export const BACKEND_ORIGIN = API_URL.replace(/\/api\/?$/, '');

/**
 * Resolve caminho relativo de imagem/mídia salvo no Laravel (ex: "storage/photos/...")
 * @param {string | null | undefined} path
 * @returns {string}
 */
export function resolveMediaUrl(path) {
	if (!path) return '';
	if (/^(https?:)?\/\//i.test(path) || path.startsWith('data:') || path.startsWith('blob:')) {
		return path;
	}
	const cleanPath = String(path).replace(/^\/+/, '');
	return `${BACKEND_ORIGIN}/${cleanPath}`;
}

/**
 * Formata valor monetário em BRL sem espaços indevidos (ex: "R$ 150,00")
 * @param {number | string | null | undefined} value
 * @returns {string}
 */
export function formatCurrency(value) {
	const numeric = Number.parseFloat(String(value ?? 0));
	if (Number.isNaN(numeric) || numeric <= 0) return 'Gratuito';
	return `R$ ${numeric.toFixed(2).replace('.', ',')}`;
}

/**
 * Wrapper centralizado de fetch com Authorization automática e tratamento global de 401
 * @param {string} pathOrUrl
 * @param {RequestInit & { auth?: boolean, tokenOverride?: string | null }} [options]
 * @returns {Promise<Response>}
 */
export async function apiFetch(pathOrUrl, options = {}) {
	const { auth = true, tokenOverride = null, headers: customHeaders = {}, ...rest } = options;

	const url = /^https?:\/\//i.test(pathOrUrl)
		? pathOrUrl
		: `${API_URL}${pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`}`;

	const activeToken = tokenOverride ?? get(authToken);
	const headers = new Headers(customHeaders);

	if (!headers.has('Accept')) {
		headers.set('Accept', 'application/json');
	}

	if (auth && activeToken && !headers.has('Authorization')) {
		headers.set('Authorization', `Bearer ${activeToken}`);
	}

	const response = await fetch(url, {
		...rest,
		headers,
	});

	if (response.status === 401 && auth && activeToken) {
		setLogout();
		if (browser) {
			goto('/');
		}
	}

	return response;
}
