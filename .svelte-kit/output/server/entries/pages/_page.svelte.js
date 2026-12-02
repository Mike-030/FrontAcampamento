import "../../chunks/internal.js";
import { C as attr, a as ensure_array_like, c as store_get, i as derived, l as stringify, n as attr_style, o as head, t as attr_class, u as unsubscribe_stores, w as escape_html } from "../../chunks/server.js";
import { t as goto } from "../../chunks/client.js";
import { l as token } from "../../chunks/api.js";
import "../../chunks/stores.js";
import { n as Modal, r as LogoComunidadeSaoMiguel_default, t as Navbar } from "../../chunks/Navbar.js";
import { t as SaoMiguelArcanjo_default } from "../../chunks/SaoMiguelArcanjo.js";
//#region src/lib/Login.svelte
function Login($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		/**
		* Props do Modal de Login
		* @type {{ isOpen?: boolean, onClose?: () => void, onSuccess?: () => void }}
		*/
		let { isOpen = false, onClose = () => {}, onSuccess = () => goto("/dashboard") } = $$props;
		let cpf = "";
		let password = "";
		let loading = false;
		let rememberMe = false;
		/** @type {{ isOpen: boolean, type: string, message: string, onConfirm: (() => void) | null }} */
		let modalState = {
			isOpen: false,
			type: "error",
			message: "",
			onConfirm: null
		};
		function closeModal() {
			modalState.isOpen = false;
		}
		if (isOpen) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div tabindex="-1" class="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 backdrop-blur-md p-4 overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="login-modal-title"><div class="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto flex flex-col md:flex-row bg-bg-secondary border border-border-ui shadow-2xl rounded-[2.5rem] login-modal-enter svelte-3z0wmw"><button type="button"${attr("disabled", loading, true)} aria-label="Fechar login" class="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-bg-primary/80 backdrop-blur-sm border border-border-ui text-text-secondary hover:text-text-primary hover:border-brand flex items-center justify-center transition-all cursor-pointer active:scale-90 disabled:opacity-50"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button> <div class="hidden md:block md:w-5/12 relative bg-forest/10 min-h-[540px]"><img${attr("src", SaoMiguelArcanjo_default)} alt="São Miguel Arcanjo" class="absolute inset-0 w-full h-full object-cover"/> <div class="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent"></div> <div class="relative z-10 p-8 lg:p-10 flex flex-col justify-end h-full text-white"><h2 class="text-2xl lg:text-3xl font-black mb-3 leading-tight italic">Quem como Deus?<br/> <span class="text-3xl lg:text-4xl text-brand">Ninguém como Deus!</span></h2> <p class="text-white/80 text-sm lg:text-base max-w-xs">Portal destinado aos servos e campistas da Comunidade
                        São Miguel Arcanjo.</p></div></div> <div class="w-full md:w-7/12 p-6 sm:p-8 lg:p-10 flex flex-col justify-center items-center"><header class="text-center w-full mb-2"><div class="w-full flex justify-center mb-2"><img${attr("src", LogoComunidadeSaoMiguel_default)} alt="Logo Comunidade São Miguel" class="h-24 md:h-28 max-w-full drop- object-contain"/></div> <h1 id="login-modal-title" class="text-text-primary text-2xl sm:text-3xl font-black mb-1">Acesso</h1> <p class="text-text-secondary text-[10px] md:text-xs font-bold opacity-60 uppercase tracking-widest leading-none">Portal Comunidade São Miguel</p></header> <form class="w-full max-w-sm space-y-4 mt-5"><div class="space-y-1.5 text-left w-full"><label for="login-cpf" class="text-text-secondary text-[10px] font-bold uppercase tracking-widest ml-1">CPF</label> <input id="login-cpf"${attr("value", cpf)} type="text" required="" maxlength="14" class="w-full bg-bg-primary/60 border border-border-ui rounded-2xl p-3.5 text-text-primary focus:border-brand outline-none transition-all placeholder:text-text-secondary/60 shadow-sm" placeholder="000.000.000-00"/></div> <div class="space-y-1.5 text-left w-full"><label for="login-password" class="text-text-secondary text-[10px] font-bold uppercase tracking-widest ml-1">Senha</label> <div class="relative w-full"><input id="login-password"${attr("value", password)}${attr("type", "password")} required="" class="w-full bg-bg-primary/60 border border-border-ui rounded-2xl p-3.5 pr-12 text-text-primary focus:border-brand outline-none transition-all placeholder:text-text-secondary/60 shadow-sm" placeholder="••••••••"/> <button type="button"${attr("aria-label", "Mostrar senha")} class="absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary focus:outline-none transition-colors cursor-pointer">`);
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path><circle cx="12" cy="12" r="3"></circle></svg>`);
			$$renderer.push(`<!--]--></button></div></div> <div class="flex items-center gap-2 mt-1 ml-1"><input type="checkbox" id="login-remember"${attr("checked", rememberMe, true)} class="w-4 h-4 rounded border-border-ui text-brand focus:ring-brand accent-brand cursor-pointer"/> <label for="login-remember" class="text-text-secondary text-xs font-medium cursor-pointer select-none">Lembrar de mim</label></div> <div class="pt-2"><button type="submit"${attr("disabled", loading, true)} class="w-full bg-brand text-white p-4 rounded-2xl font-black uppercase tracking-widest hover:brightness-110 active:scale-95 transition-all cursor-pointer disabled:opacity-60">${escape_html("Entrar agora")}</button></div></form> <footer class="mt-6 text-center w-full"><button type="button" class="text-text-secondary text-sm hover:text-text-primary transition-all cursor-pointer">Novo por aqui? <span class="text-brand font-black hover:underline">Crie sua conta</span></button></footer></div></div></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		Modal($$renderer, {
			modalState,
			closeModal
		});
		$$renderer.push(`<!---->`);
	});
}
//#endregion
//#region src/lib/components/landing/PeriodCarouselGroup.svelte
function PeriodCarouselGroup($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		/**
		* Carrossel de Carrosséis por Período (Passados -> Atuais -> Futuros -> Passados)
		*
		* @type {{
		* id?: string,
		* title: string,
		* subtitle?: string,
		* itemLabelPlural: string,
		* pastItems?: any[],
		* currentItems?: any[],
		* futureItems?: any[],
		* loading?: boolean,
		* autoPlayMs?: number,
		* accentVariant?: 'camping'|'event'
		* }}
		*/
		let { id = "", title = "Acampamentos", subtitle = "", itemLabelPlural = "Acampamentos", pastItems = [], currentItems = [], futureItems = [], loading = false, autoPlayMs = 4500, accentVariant = "camping" } = $$props;
		let periods = derived(() => {
			/** @type {{ key: 'past'|'current'|'future', label: string, shortLabel: string, badge: string, items: any[] }[]} */
			const list = [];
			if (pastItems.length > 0) list.push({
				key: "past",
				label: `${itemLabelPlural} Passados`,
				shortLabel: "Passados",
				badge: "Realizados",
				items: pastItems.slice(0, 3)
			});
			if (currentItems.length > 0) list.push({
				key: "current",
				label: `${itemLabelPlural} Atuais`,
				shortLabel: "Atuais",
				badge: "Acontecendo Agora",
				items: currentItems
			});
			if (futureItems.length > 0) list.push({
				key: "future",
				label: `${itemLabelPlural} Futuros`,
				shortLabel: "Futuros",
				badge: "Em Breve",
				items: futureItems
			});
			return list;
		});
		let totalCardsCount = derived(() => periods().reduce((acc, p) => acc + p.items.length, 0));
		let activePeriodIndex = 0;
		/** @type {Record<string, number>} */
		let cardIndexByPeriod = {
			past: 0,
			current: 0,
			future: 0
		};
		let isManuallyPaused = false;
		derived(() => isManuallyPaused);
		/** @type {Record<string, boolean>} */
		let failedImages = {};
		let activePeriod = derived(() => periods()[activePeriodIndex] ?? null);
		let activeCardIndex = derived(() => activePeriod() ? cardIndexByPeriod[activePeriod().key] ?? 0 : 0);
		/**
		* Retorna a URL válida da imagem ou vazio caso o acampamento/evento não possua imagem
		* @param {any} item
		*/
		function resolveImage(item) {
			const key = String(item?.id ?? item?.name ?? "");
			const raw = typeof item?.image === "string" ? item.image.trim() : "";
			if (!failedImages[key] && raw && (raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("/") || raw.startsWith("data:image/"))) return raw;
			return "";
		}
		/**
		* Formata o intervalo de datas de uma atividade em pt-BR
		* @param {string} startDateStr
		* @param {number} durationDays
		*/
		function formatDateRange(startDateStr, durationDays = 1) {
			if (!startDateStr) return "";
			const [y, m, d] = String(startDateStr).slice(0, 10).split("-").map(Number);
			if (!y || !m || !d) return "";
			const start = new Date(y, m - 1, d);
			const days = Math.max(1, Number(durationDays) || 1);
			const end = new Date(y, m - 1, d + days - 1);
			const opts = (			/** @type {Intl.DateTimeFormatOptions} */ {
				day: "2-digit",
				month: "short",
				year: "numeric"
			});
			if (days <= 1) return start.toLocaleDateString("pt-BR", opts);
			return `${start.toLocaleDateString("pt-BR", {
				day: "2-digit",
				month: "short"
			})} – ${end.toLocaleDateString("pt-BR", opts)}`;
		}
		/** @param {'past'|'current'|'future'} key */
		function getPeriodBadgeStyle(key) {
			if (key === "current") return "bg-emerald-500/90 text-white border-emerald-400/50";
			if (key === "future") return "bg-brand/95 text-white border-brand/60";
			return "bg-black/65 text-white/90 border-white/20";
		}
		$$renderer.push(`<section${attr("id", id)} class="w-full"><div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6"><div><div class="flex items-center gap-3 mb-2"><span class="inline-block w-8 h-1 rounded-full bg-brand"></span> <span class="text-[11px] font-black uppercase tracking-[0.22em] text-brand">${escape_html(accentVariant === "camping" ? "Vivências" : "Programação")}</span></div> <h2 class="text-3xl sm:text-4xl font-black text-text-primary tracking-tight">${escape_html(title)}</h2> `);
		if (subtitle) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p class="text-sm sm:text-base text-text-secondary mt-1.5">${escape_html(subtitle)}</p>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> `);
		if (!loading && periods().length > 0) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="flex flex-wrap items-center gap-2 bg-bg-secondary/80 backdrop-blur-md p-1.5 rounded-2xl border border-border-ui self-start lg:self-auto" role="tablist"${attr("aria-label", `Períodos de ${stringify(title)}`)}><!--[-->`);
			const each_array = ensure_array_like(periods());
			for (let pIdx = 0, $$length = each_array.length; pIdx < $$length; pIdx++) {
				let period = each_array[pIdx];
				$$renderer.push(`<button type="button" role="tab"${attr("aria-selected", activePeriodIndex === pIdx)}${attr_class(`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${stringify(activePeriodIndex === pIdx ? "bg-brand text-white" : "text-text-secondary hover:text-text-primary hover:bg-bg-primary/60")}`)}>`);
				if (period.key === "current") {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<span${attr_class(`w-2 h-2 rounded-full ${stringify(activePeriodIndex === pIdx ? "bg-white" : "bg-emerald-500")} animate-pulse`)}></span>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <span>${escape_html(period.shortLabel)}</span> <span${attr_class(`px-1.5 py-0.5 rounded-md text-[10px] font-black ${stringify(activePeriodIndex === pIdx ? "bg-white/20 text-white" : "bg-bg-primary text-text-secondary")}`)}>${escape_html(period.items.length)}</span></button>`);
			}
			$$renderer.push(`<!--]--></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> `);
		if (loading) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="w-full h-[380px] sm:h-[440px] rounded-[2.5rem] bg-bg-secondary/70 border border-border-ui flex flex-col items-center justify-center gap-4 animate-pulse"><div class="w-10 h-10 border-[3px] border-brand border-t-transparent rounded-full animate-spin"></div> <p class="text-xs font-bold uppercase tracking-widest text-text-secondary">Carregando ${escape_html(itemLabelPlural.toLowerCase())}...</p></div>`);
		} else if (periods().length === 0) {
			$$renderer.push("<!--[1-->");
			$$renderer.push(`<div class="w-full py-20 px-6 rounded-[2.5rem] bg-bg-secondary/50 border-2 border-dashed border-border-ui text-center"><p class="text-sm font-black uppercase tracking-widest text-text-secondary mb-2">Nenhum ${escape_html(accentVariant === "camping" ? "acampamento" : "evento")} cadastrado
                no momento</p> <p class="text-xs text-text-secondary/70">Em breve novas datas e programações estarão disponíveis por aqui.</p></div>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<div class="relative bg-bg-secondary/75 backdrop-blur-md border border-border-ui rounded-[2.5rem] p-4 sm:p-6 shadow-2xl overflow-hidden">`);
			if (activePeriod()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="flex flex-wrap items-center justify-between gap-3 mb-4 px-1"><div class="flex items-center gap-3"><span${attr_class(`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-widest border ${stringify(getPeriodBadgeStyle(activePeriod().key))}`)}>`);
				if (activePeriod().key === "current") {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<span class="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> ${escape_html(activePeriod().badge)}</span> <h3 class="text-base sm:text-lg font-black text-text-primary">${escape_html(activePeriod().label)}</h3></div> <div class="flex items-center gap-3"><span class="text-xs font-bold text-text-secondary tabular-nums">Card ${escape_html(activeCardIndex() + 1)} de ${escape_html(activePeriod().items.length)}</span> `);
				if (totalCardsCount() > 1) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<button type="button"${attr("aria-label", "Pausar reprodução automática")}${attr("title", "Pausar rotação automática")} class="w-8 h-8 rounded-xl bg-bg-primary/80 border border-border-ui text-text-secondary hover:text-brand hover:border-brand flex items-center justify-center transition-all cursor-pointer">`);
					$$renderer.push("<!--[-1-->");
					$$renderer.push(`<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"></rect><rect x="14" y="4" width="4" height="16" rx="1"></rect></svg>`);
					$$renderer.push(`<!--]--></button>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <div class="relative overflow-hidden rounded-[2rem]"><div class="flex transition-transform duration-700 ease-out"${attr_style(`transform: translateX(-${stringify(activePeriodIndex * 100)}%);`)}><!--[-->`);
			const each_array_1 = ensure_array_like(periods());
			for (let $$index_2 = 0, $$length = each_array_1.length; $$index_2 < $$length; $$index_2++) {
				let period = each_array_1[$$index_2];
				$$renderer.push(`<div class="w-full flex-shrink-0 overflow-hidden"><div class="flex transition-transform duration-500 ease-out"${attr_style(`transform: translateX(-${stringify((cardIndexByPeriod[period.key] ?? 0) * 100)}%);`)}><!--[-->`);
				const each_array_2 = ensure_array_like(period.items);
				for (let idx = 0, $$length = each_array_2.length; idx < $$length; idx++) {
					let item = each_array_2[idx];
					const imgSrc = resolveImage(item);
					$$renderer.push(`<figure class="w-full flex-shrink-0 relative h-[320px] sm:h-[400px] lg:h-[440px] m-0 overflow-hidden bg-bg-primary/70 group">`);
					if (imgSrc) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<img${attr("src", imgSrc)}${attr("alt", item.name)} class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" onerror="this.__e=event"/> <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/10"></div>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> `);
					if (item.category?.name) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<div class="absolute top-4 left-4 sm:top-6 sm:left-6 z-10"><span${attr_class(`px-3.5 py-1.5 rounded-full backdrop-blur-md border text-[11px] font-bold uppercase tracking-widest ${stringify(imgSrc ? "bg-black/50 border-white/15 text-white/95" : "bg-bg-secondary/90 border-border-ui text-text-secondary")}`)}>${escape_html(item.category.name)}</span></div>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> <figcaption${attr_class(`absolute inset-x-0 bottom-0 z-10 p-6 sm:p-8 lg:p-10 ${stringify(imgSrc ? "text-white" : "text-text-primary border-t border-border-ui/50 bg-bg-secondary/50")}`)}><h4${attr_class(`text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-tight ${stringify(imgSrc ? "drop-shadow-md" : "")}`)}>${escape_html(item.name)}</h4> <div${attr_class(`flex flex-wrap items-center gap-x-5 gap-y-2 mt-3 text-xs sm:text-sm font-medium ${stringify(imgSrc ? "text-white/80" : "text-text-secondary")}`)}>`);
					if (item.start_date) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<span class="inline-flex items-center gap-1.5"><svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-brand"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"></rect><line x1="16" x2="16" y1="2" y2="6"></line><line x1="8" x2="8" y1="2" y2="6"></line><line x1="3" x2="21" y1="10" y2="10"></line></svg> ${escape_html(formatDateRange(item.start_date, item.duration_days))}</span>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> `);
					if (item.place) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<span class="inline-flex items-center gap-1.5"><svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-brand"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path><circle cx="12" cy="10" r="3"></circle></svg> ${escape_html(item.place)}</span>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></div></figcaption></figure>`);
				}
				$$renderer.push(`<!--]--></div></div>`);
			}
			$$renderer.push(`<!--]--></div> `);
			if (totalCardsCount() > 1) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<button type="button" aria-label="Card anterior" class="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-black/45 hover:bg-brand text-white backdrop-blur-md border border-white/20 shadow-xl flex items-center justify-center transition-all active:scale-90 cursor-pointer"><svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"></path></svg></button> <button type="button" aria-label="Próximo card" class="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-black/45 hover:bg-brand text-white backdrop-blur-md border border-white/20 shadow-xl flex items-center justify-center transition-all active:scale-90 cursor-pointer"><svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"></path></svg></button>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div> `);
			if (activePeriod()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4 px-2"><div class="flex items-center gap-2 flex-wrap justify-center"><!--[-->`);
				const each_array_3 = ensure_array_like(activePeriod().items);
				for (let cIdx = 0, $$length = each_array_3.length; cIdx < $$length; cIdx++) {
					let item = each_array_3[cIdx];
					$$renderer.push(`<button type="button"${attr("aria-label", `Ir para ${stringify(item.name)}`)}${attr("title", item.name)}${attr_class(`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${stringify(activeCardIndex() === cIdx ? "w-8 bg-brand" : "w-2.5 bg-border-ui hover:bg-text-secondary")}`)}></button>`);
				}
				$$renderer.push(`<!--]--></div> `);
				if (periods().length > 1) {
					$$renderer.push("<!--[0-->");
					const nextPeriod = periods()[(activePeriodIndex + 1) % periods().length];
					$$renderer.push(`<button type="button" class="inline-flex items-center gap-1.5 text-[11px] font-bold text-text-secondary hover:text-brand transition-colors cursor-pointer"><span>A seguir: ${escape_html(nextPeriod.label)}</span> <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg></button>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div>`);
		}
		$$renderer.push(`<!--]--></section>`);
	});
}
//#endregion
//#region src/lib/components/landing/ProductsCarousel.svelte
function ProductsCarousel($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		/**
		* Carrossel infinito de cards pequenos de produtos vendidos pela igreja,
		* com setas laterais, arrasto (drag) e rotação automática.
		*
		* @type {{
		*   products?: any[],
		*   loading?: boolean,
		*   autoPlayMs?: number
		* }}
		*/
		let { products = [], loading = false, autoPlayMs = 4e3 } = $$props;
		/** @type {Record<string, boolean>} */
		let failedImages = {};
		let isDragging = false;
		derived(() => isDragging);
		let activeProductIndex = 0;
		let canLoop = derived(() => products.length > 1);
		let copiesPerBlock = derived(() => canLoop() ? Math.max(1, Math.ceil(6 / products.length)) : 1);
		derived(() => products.length * copiesPerBlock());
		let renderedItems = derived(() => {
			if (!canLoop()) return products.map((product, idx) => ({
				product,
				originalIndex: idx,
				renderKey: `single-${product.id ?? idx}`
			}));
			const totalCopies = copiesPerBlock() * 3;
			/** @type {{ product: any, originalIndex: number, renderKey: string }[]} */
			const items = [];
			for (let copy = 0; copy < totalCopies; copy++) for (let i = 0; i < products.length; i++) items.push({
				product: products[i],
				originalIndex: i,
				renderKey: `c${copy}-i${i}-${products[i].id ?? i}`
			});
			return items;
		});
		/** @param {any} product */
		function resolveImage(product) {
			const key = String(product?.id ?? product?.name ?? "");
			const raw = typeof product?.image === "string" ? product.image.trim() : "";
			if (!failedImages[key] && raw && (raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("/") || raw.startsWith("data:image/"))) return raw;
			return "";
		}
		/** @param {number | string} value */
		function formatPrice(value) {
			return (Number(value) || 0).toLocaleString("pt-BR", {
				style: "currency",
				currency: "BRL"
			});
		}
		$$renderer.push(`<div class="w-full space-y-6"><div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4"><div><div class="flex items-center gap-3 mb-2"><span class="inline-block w-8 h-1 rounded-full bg-brand"></span> <span class="text-[11px] font-black uppercase tracking-[0.22em] text-brand">Lojinha da Comunidade</span></div> <h2 class="text-3xl sm:text-4xl font-black text-text-primary tracking-tight">Nossos Produtos</h2> <p class="text-sm sm:text-base text-text-secondary mt-1">Itens exclusivos vendidos pela igreja para apoiar nossa missão.</p></div> `);
		if (!loading && canLoop()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="flex items-center gap-3 self-start sm:self-auto"><span class="text-xs font-bold text-text-secondary tabular-nums">${escape_html(activeProductIndex + 1)} / ${escape_html(products.length)}</span> <button type="button"${attr("aria-label", "Pausar rotação automática")}${attr("title", "Pausar rotação automática")} class="w-9 h-9 rounded-xl bg-bg-secondary border border-border-ui text-text-secondary hover:text-brand hover:border-brand flex items-center justify-center transition-all cursor-pointer">`);
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"></rect><rect x="14" y="4" width="4" height="16" rx="1"></rect></svg>`);
			$$renderer.push(`<!--]--></button></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> `);
		if (loading) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"><!--[-->`);
			const each_array = ensure_array_like([
				1,
				2,
				3,
				4
			]);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				each_array[$$index];
				$$renderer.push(`<div class="rounded-3xl bg-bg-secondary/70 border border-border-ui p-3 space-y-3 animate-pulse"><div class="h-36 rounded-2xl bg-bg-primary/60"></div> <div class="h-4 w-3/4 rounded bg-bg-primary/60"></div> <div class="h-5 w-1/2 rounded bg-bg-primary/60"></div></div>`);
			}
			$$renderer.push(`<!--]--></div>`);
		} else if (products.length === 0) {
			$$renderer.push("<!--[1-->");
			$$renderer.push(`<div class="w-full py-14 px-6 rounded-[2rem] bg-bg-secondary/50 border-2 border-dashed border-border-ui text-center"><p class="text-xs font-black uppercase tracking-widest text-text-secondary mb-1.5">Nenhum produto disponível no momento</p> <p class="text-xs text-text-secondary/70">Em breve novos itens da lojinha da comunidade serão exibidos por
                aqui.</p></div>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<div class="relative flex items-center gap-2 sm:gap-3">`);
			if (canLoop()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<button type="button" aria-label="Produto anterior" class="flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-bg-secondary/95 backdrop-blur-md border border-border-ui text-text-primary hover:bg-brand hover:text-white hover:border-brand shadow-lg active:scale-90 transition-all flex items-center justify-center cursor-pointer z-10"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"></path></svg></button>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]-->  <div${attr_class(`flex-1 min-w-0 flex gap-4 overflow-x-auto pb-3 pt-1 px-1 select-none products-no-scrollbar ${stringify(canLoop() ? "cursor-grab" : "")}`, "svelte-3sz4iy")}><!--[-->`);
			const each_array_1 = ensure_array_like(renderedItems());
			for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
				const product = each_array_1[$$index_1].product;
				const imgSrc = resolveImage(product);
				$$renderer.push(`<article class="w-[200px] sm:w-[225px] flex-shrink-0 text-left bg-bg-secondary/90 backdrop-blur-md border border-border-ui rounded-3xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col"><div class="w-full h-36 sm:h-40 bg-bg-primary/50 border-b border-border-ui/40 overflow-hidden relative">`);
				if (imgSrc) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<img${attr("src", imgSrc)}${attr("alt", product.name)} draggable="false" class="w-full h-full object-cover pointer-events-none" onerror="this.__e=event"/>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div> <div class="p-4 flex-1 flex flex-col justify-between gap-2"><h3 class="text-sm font-black text-text-primary line-clamp-2 leading-snug">${escape_html(product.name)}</h3> <p class="text-base font-black text-brand">${escape_html(formatPrice(product.price))}</p></div></article>`);
			}
			$$renderer.push(`<!--]--></div> `);
			if (canLoop()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<button type="button" aria-label="Próximo produto" class="flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-bg-secondary/95 backdrop-blur-md border border-border-ui text-text-primary hover:bg-brand hover:text-white hover:border-brand shadow-lg active:scale-90 transition-all flex items-center justify-center cursor-pointer z-10"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"></path></svg></button>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div> `);
			if (canLoop()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="flex items-center justify-center gap-2 flex-wrap pt-1"><!--[-->`);
				const each_array_2 = ensure_array_like(products);
				for (let idx = 0, $$length = each_array_2.length; idx < $$length; idx++) {
					let product = each_array_2[idx];
					$$renderer.push(`<button type="button"${attr("aria-label", `Ir para ${stringify(product.name)}`)}${attr("title", product.name)}${attr_class(`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${stringify(activeProductIndex === idx ? "w-7 bg-brand" : "w-2.5 bg-border-ui hover:bg-text-secondary")}`)}></button>`);
				}
				$$renderer.push(`<!--]--></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]-->`);
		}
		$$renderer.push(`<!--]--></div>`);
	});
}
//#endregion
//#region src/lib/components/ui/WhatsAppModal.svelte
function WhatsAppModal($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		/**
		* Modal com modelo exemplo de conversa no WhatsApp
		* @type {{
		*   isOpen?: boolean,
		*   onClose?: () => void,
		*   selectedProduct?: any | null
		* }}
		*/
		let { isOpen = false, onClose = () => {}, selectedProduct = null } = $$props;
		let draftMessage = "";
		/** @type {{ sender: 'store' | 'user', text: string, time: string }[]} */
		let extraMessages = [];
		/** @param {number | string} value */
		function formatPrice(value) {
			return (Number(value) || 0).toLocaleString("pt-BR", {
				style: "currency",
				currency: "BRL"
			});
		}
		let baseMessages = derived(() => {
			return [
				{
					sender: "store",
					text: "Paz e bem! Seja bem-vindo(a) à Lojinha da Comunidade São Miguel Arcanjo. Como podemos te ajudar hoje?",
					time: "19:30"
				},
				{
					sender: "user",
					text: selectedProduct ? `Olá! Gostei do produto "${selectedProduct.name}" (${formatPrice(selectedProduct.price)}) no site e gostaria de mais informações.` : "Olá! Vi os produtos da lojinha no site da comunidade e gostaria de saber mais detalhes e disponibilidade.",
					time: "19:31"
				},
				{
					sender: "store",
					text: "Que alegria receber sua mensagem! Temos camisetas, terços, livros e outros itens disponíveis para retirada na comunidade. Qual item ou tamanho você procura?",
					time: "19:32"
				}
			];
		});
		let allMessages = derived(() => [...baseMessages(), ...extraMessages]);
		if (isOpen) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="whatsapp-modal-title" class="fixed inset-0 z-[75] flex items-center justify-center bg-black/70 backdrop-blur-md p-4"><div class="w-full max-w-md rounded-[2rem] overflow-hidden shadow-2xl border border-white/15 flex flex-col max-h-[88vh] wa-modal-enter bg-[#ECE5DD] dark:bg-[#0B141A] svelte-rcmo4q"><div class="bg-[#075E54] dark:bg-[#1F2C34] text-white px-4 py-3.5 flex items-center justify-between gap-3"><div class="flex items-center gap-3 min-w-0"><div class="w-11 h-11 rounded-full bg-white/95 p-1 flex items-center justify-center flex-shrink-0 overflow-hidden shadow"><img${attr("src", LogoComunidadeSaoMiguel_default)} alt="Comunidade São Miguel" class="w-full h-full object-contain"/></div> <div class="min-w-0"><h3 id="whatsapp-modal-title" class="text-sm font-bold leading-tight truncate">Lojinha São Miguel</h3> <p class="text-[11px] text-emerald-200/90 flex items-center gap-1.5 mt-0.5"><span class="w-2 h-2 rounded-full bg-emerald-400 inline-block"></span> online • atendimento da comunidade</p></div></div> <button type="button" aria-label="Fechar conversa de exemplo" class="w-9 h-9 rounded-full hover:bg-white/15 flex items-center justify-center transition-colors cursor-pointer flex-shrink-0"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div> <div class="bg-[#FFF8DC] dark:bg-[#182229] text-[#54656F] dark:text-[#8696A0] text-[11px] font-semibold text-center px-4 py-2 border-b border-black/5 dark:border-white/5">Modelo exemplo de conversa no WhatsApp</div> <div class="flex-1 overflow-y-auto p-4 space-y-3 wa-chat-bg svelte-rcmo4q"><div class="flex justify-center mb-1"><span class="px-3 py-1 rounded-lg bg-white/85 dark:bg-[#182229] text-[10px] font-bold uppercase tracking-wider text-[#54656F] dark:text-[#8696A0] shadow-xs">Hoje</span></div> <!--[-->`);
			const each_array = ensure_array_like(allMessages());
			for (let i = 0, $$length = each_array.length; i < $$length; i++) {
				let msg = each_array[i];
				$$renderer.push(`<div${attr_class(`flex ${stringify(msg.sender === "user" ? "justify-end" : "justify-start")}`)}><div${attr_class(`max-w-[85%] rounded-2xl px-3.5 py-2.5 shadow-sm text-sm leading-relaxed relative ${stringify(msg.sender === "user" ? "bg-[#DCF8C6] dark:bg-[#005C4B] text-[#111B21] dark:text-[#E9EDEF] rounded-tr-sm" : "bg-white dark:bg-[#202C33] text-[#111B21] dark:text-[#E9EDEF] rounded-tl-sm")}`)}><p class="whitespace-pre-wrap break-words">${escape_html(msg.text)}</p> <div class="flex items-center justify-end gap-1 mt-1 text-[10px] text-[#667781] dark:text-[#8696A0]"><span>${escape_html(msg.time)}</span> `);
				if (msg.sender === "user") {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#53BDEB" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 7 17l-5-5"></path><path d="m22 10-7.5 7.5L13 16"></path></svg>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div></div></div>`);
			}
			$$renderer.push(`<!--]--></div> <form class="bg-[#F0F2F5] dark:bg-[#202C33] px-3 py-3 flex items-center gap-2 border-t border-black/5 dark:border-white/5"><input type="text"${attr("value", draftMessage)} placeholder="Digite uma mensagem de exemplo..." class="flex-1 bg-white dark:bg-[#2A3942] text-[#111B21] dark:text-[#E9EDEF] placeholder:text-[#667781] dark:placeholder:text-[#8696A0] text-sm rounded-full px-4 py-2.5 outline-none border border-black/5 dark:border-white/5 focus:border-[#25D366]"/> <button type="submit" aria-label="Enviar mensagem de exemplo" class="w-10 h-10 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white flex items-center justify-center shadow-md active:scale-90 transition-all cursor-pointer flex-shrink-0"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"></path><path d="M22 2 11 13"></path></svg></button></form></div></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
	});
}
//#endregion
//#region src/lib/LandingPage.svelte
function LandingPage($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		/** @type {any[]} */
		let activities = [];
		let loading = true;
		/** @type {any[]} */
		let products = [];
		let loadingProducts = true;
		let isLoginModalOpen = false;
		let isWhatsAppModalOpen = false;
		/** @type {{ isOpen: boolean, type: string, message: string, onConfirm: (() => void) | null }} */
		let modalState = {
			isOpen: false,
			type: "error",
			message: "",
			onConfirm: null
		};
		function closeModal() {
			modalState.isOpen = false;
		}
		let isLoggedIn = derived(() => Boolean(store_get($$store_subs ??= {}, "$token", token)));
		/**
		* Converte start_date + duration_days em intervalo local seguro (sem shift de fuso UTC)
		* @param {any} activity
		*/
		function getActivityDateBounds(activity) {
			if (!activity?.start_date) return null;
			const [y, m, d] = String(activity.start_date).slice(0, 10).split("-").map(Number);
			if (!y || !m || !d) return null;
			const duration = Math.max(1, Number(activity.duration_days) || 1);
			return {
				start: new Date(y, m - 1, d, 0, 0, 0, 0),
				end: new Date(y, m - 1, d + duration - 1, 23, 59, 59, 999)
			};
		}
		/**
		* Classifica uma lista de atividades em passadas (máx 3 mais recentes), atuais e futuras
		* @param {any[]} list
		*/
		function partitionByPeriod(list) {
			const now = /* @__PURE__ */ new Date();
			/** @type {{ item: any, startMs: number }[]} */
			const past = [];
			/** @type {{ item: any, startMs: number }[]} */
			const current = [];
			/** @type {{ item: any, startMs: number }[]} */
			const future = [];
			for (const item of list) {
				const bounds = getActivityDateBounds(item);
				if (!bounds) continue;
				const entry = {
					item,
					startMs: bounds.start.getTime()
				};
				if (bounds.end < now) past.push(entry);
				else if (bounds.start <= now && now <= bounds.end) current.push(entry);
				else future.push(entry);
			}
			past.sort((a, b) => b.startMs - a.startMs);
			current.sort((a, b) => a.startMs - b.startMs);
			future.sort((a, b) => a.startMs - b.startMs);
			return {
				past: past.slice(0, 3).map((e) => e.item),
				current: current.map((e) => e.item),
				future: future.map((e) => e.item)
			};
		}
		let campings = derived(() => partitionByPeriod(activities.filter((a) => String(a.activitable_type || "").endsWith("Camping"))));
		let events = derived(() => partitionByPeriod(activities.filter((a) => String(a.activitable_type || "").endsWith("Event"))));
		function handleLoginSuccess() {
			isLoginModalOpen = false;
			goto("/dashboard");
		}
		Navbar($$renderer, { onOpenLogin: () => isLoginModalOpen = true });
		$$renderer.push(`<!----> <div class="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-16 sm:space-y-20"><section class="relative rounded-[2.5rem] sm:rounded-[3rem] overflow-hidden border border-border-ui shadow-2xl min-h-[340px] sm:min-h-[420px] flex items-end"><img${attr("src", SaoMiguelArcanjo_default)} alt="São Miguel Arcanjo" class="absolute inset-0 w-full h-[120vh] object-cover"/> <div class="absolute inset-0 bg-gradient-to-r from-black/90 via-black/65 to-black/30"></div> <div class="relative z-10 w-full p-8 sm:p-12 lg:p-16 flex flex-col lg:flex-row lg:items-end justify-between gap-8 text-white"><div class="max-w-2xl space-y-4"><span class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand/20 border border-brand/50 text-brand text-[11px] font-black uppercase tracking-[0.2em] backdrop-blur-sm">Comunidade São Miguel Arcanjo</span> <h1 class="text-3xl sm:text-5xl lg:text-6xl font-black leading-[1.08] tracking-tight italic">Quem como Deus?<br/> <span class="text-brand">Ninguém como Deus!</span></h1> <p class="text-white/80 text-sm sm:text-base lg:text-lg max-w-xl leading-relaxed">Conheça nossos acampamentos e eventos — reviva momentos
                    marcantes, acompanhe o que está acontecendo agora e
                    prepare-se para as próximas experiências em comunidade.</p> <div class="flex flex-wrap items-center gap-3 pt-2"><button type="button" class="px-6 py-3 rounded-2xl bg-white text-black text-xs font-black uppercase tracking-widest hover:bg-brand hover:text-white transition-all active:scale-95 cursor-pointer shadow-lg">Ver Acampamentos</button> <button type="button" class="px-6 py-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/25 text-white text-xs font-black uppercase tracking-widest hover:bg-white/20 transition-all active:scale-95 cursor-pointer">Ver Eventos</button></div></div> <div class="hidden lg:flex flex-col items-end gap-3"><img${attr("src", LogoComunidadeSaoMiguel_default)} alt="Brasão Comunidade São Miguel" class="h-32 w-auto object-contain drop-"/></div></div></section> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		PeriodCarouselGroup($$renderer, {
			id: "acampamentos",
			title: "Acampamentos",
			subtitle: "Acompanhe os acampamentos realizados, em andamento e as próximas edições.",
			itemLabelPlural: "Acampamentos",
			pastItems: campings().past,
			currentItems: campings().current,
			futureItems: campings().future,
			loading,
			accentVariant: "camping"
		});
		$$renderer.push(`<!----> `);
		PeriodCarouselGroup($$renderer, {
			id: "eventos",
			title: "Eventos",
			subtitle: "Encontros, celebrações e festivais promovidos pela nossa comunidade.",
			itemLabelPlural: "Eventos",
			pastItems: events().past,
			currentItems: events().current,
			futureItems: events().future,
			loading,
			accentVariant: "event"
		});
		$$renderer.push(`<!----> <section class="relative rounded-[2.5rem] sm:rounded-[3rem] bg-bg-secondary/85 backdrop-blur-md border border-border-ui p-8 sm:p-14 text-center shadow-2xl overflow-hidden"><div class="relative z-10 max-w-2xl mx-auto space-y-5"><span class="inline-block text-[11px] font-black uppercase tracking-[0.25em] text-brand">Faça Parte</span> <h2 class="text-2xl sm:text-4xl font-black text-text-primary tracking-tight">Pronto para viver essa experiência?</h2> <p class="text-sm sm:text-base text-text-secondary leading-relaxed">`);
		if (isLoggedIn()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`Acesse a área de atividades para conferir todos os detalhes
                    e realizar sua inscrição.`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`Faça login ou crie sua conta para visualizar todas as
                    atividades disponíveis e garantir sua participação.`);
		}
		$$renderer.push(`<!--]--></p> <div class="pt-3"><button type="button" class="inline-flex items-center justify-center gap-3 px-10 py-5 rounded-2xl bg-brand text-white text-sm sm:text-base font-black uppercase tracking-widest hover:brightness-110 hover:-translate-y-0.5 active:scale-95 transition-all cursor-pointer"><span>Interessado? Saiba mais.</span> <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg></button></div></div></section> <section id="produtos" class="space-y-8">`);
		ProductsCarousel($$renderer, {
			products,
			loading: loadingProducts
		});
		$$renderer.push(`<!----> <div class="flex flex-col items-center justify-center text-center gap-4 pt-2"><p class="text-base sm:text-lg font-bold text-text-primary max-w-xl">Gostou de algo? Entre em contato e confira mais.</p> <button type="button" class="inline-flex items-center justify-center gap-3 px-8 py-4 rounded-2xl bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs sm:text-sm font-black uppercase tracking-widest hover:-translate-y-0.5 active:scale-95 transition-all cursor-pointer"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21"></path><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"></path></svg> <span>Conversar no WhatsApp</span></button></div></section> <footer class="pt-6 pb-10 border-t border-border-ui/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-secondary"><p class="font-bold uppercase tracking-[0.18em] text-[10px]">Comunidade São Miguel Arcanjo</p> <div class="flex items-center gap-6 font-bold"><a href="https://www.google.com/maps/search/?api=1&amp;query=Av.+Mato+Grosso,+415+-+Primavera+II,+Primavera+do+Leste+-+MT,+78850-000" target="_blank" rel="noopener noreferrer" class="hover:text-brand transition-colors">Onde Estamos</a> <a href="https://www.instagram.com/campistasprimavera/" target="_blank" rel="noopener noreferrer" class="hover:text-brand transition-colors">Instagram</a></div></footer></div> `);
		Login($$renderer, {
			isOpen: isLoginModalOpen,
			onClose: () => isLoginModalOpen = false,
			onSuccess: handleLoginSuccess
		});
		$$renderer.push(`<!----> `);
		WhatsAppModal($$renderer, {
			isOpen: isWhatsAppModalOpen,
			onClose: () => isWhatsAppModalOpen = false
		});
		$$renderer.push(`<!----> `);
		Modal($$renderer, {
			modalState,
			closeModal
		});
		$$renderer.push(`<!---->`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
//#endregion
//#region src/routes/+page.svelte
function _page($$renderer) {
	head("1uha8ag", $$renderer, ($$renderer) => {
		$$renderer.title(($$renderer) => {
			$$renderer.push(`<title>Comunidade São Miguel Arcanjo - Acampamentos e Eventos</title>`);
		});
	});
	LandingPage($$renderer, {});
}
//#endregion
export { _page as default };
