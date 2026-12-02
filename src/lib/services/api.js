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
	if (!path || path === 'default.png') return '';
	if (/^https?:\/\//i.test(path) || path.startsWith('data:image/') || path.startsWith('blob:')) {
		return path;
	}
	if (/^[a-z][a-z0-9+.-]*:/i.test(path)) {
		return '';
	}
	const cleanPath = String(path).replace(/^\/+/, '');
	return `${BACKEND_ORIGIN}/${cleanPath}`;
}

/**
 * Formata data YYYY-MM-DD ou ISO em DD/MM/AAAA sem deslocamento de fuso horário (-1 dia no Brasil)
 * @param {string | null | undefined} dateStr
 * @returns {string}
 */
export function formatDateBR(dateStr) {
	if (!dateStr) return '-';
	const match = String(dateStr).trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
	if (match) {
		return `${match[3]}/${match[2]}/${match[1]}`;
	}
	const parsed = new Date(dateStr);
	return Number.isNaN(parsed.getTime()) ? String(dateStr) : parsed.toLocaleDateString('pt-BR');
}

/**
 * Converte string de data no início do dia local (00:00:00.000)
 * @param {string | null | undefined} raw
 * @returns {Date | null}
 */
export function parseLocalDateStart(raw) {
	if (!raw) return null;
	const match = String(raw).trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
	if (match) {
		return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 0, 0, 0, 0);
	}
	const d = new Date(raw);
	return Number.isNaN(d.getTime()) ? null : d;
}

/**
 * Converte string de data no fim do dia local (23:59:59.999)
 * @param {string | null | undefined} raw
 * @returns {Date | null}
 */
export function parseLocalDateEnd(raw) {
	if (!raw) return null;
	const match = String(raw).trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
	if (match) {
		return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 23, 59, 59, 999);
	}
	const d = new Date(raw);
	return Number.isNaN(d.getTime()) ? null : d;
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
