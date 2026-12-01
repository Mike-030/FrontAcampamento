import "./internal.js";
import { C as attr, T as escape_html, c as store_get, h as getContext, i as derived, l as stringify, r as bind_props, t as attr_class, u as unsubscribe_stores } from "./server.js";
import { t as isDarkMode } from "./theme.js";
import { t as goto } from "./client.js";
import { c as user, i as resolveMediaUrl, o as token } from "./api.js";
//#region node_modules/@sveltejs/kit/src/runtime/app/stores.js
/**
* A function that returns all of the contextual stores. On the server, this must be called during component initialization.
* Only use this if you need to defer store subscription until after the component has mounted, for some reason.
*
* @deprecated Use `$app/state` instead (requires Svelte 5, [see docs for more info](https://svelte.dev/docs/kit/migrating-to-sveltekit-2#SvelteKit-2.12:-$app-stores-deprecated))
*/
var getStores = () => {
	const stores$1 = getContext("__svelte__");
	return {
		page: { subscribe: stores$1.page.subscribe },
		navigating: { subscribe: stores$1.navigating.subscribe },
		updated: stores$1.updated
	};
};
/**
* A readable store whose value contains page data.
*
* On the server, this store can only be subscribed to during component initialization. In the browser, it can be subscribed to at any time.
*
* @deprecated Use `page` from `$app/state` instead (requires Svelte 5, [see docs for more info](https://svelte.dev/docs/kit/migrating-to-sveltekit-2#SvelteKit-2.12:-$app-stores-deprecated))
* @type {import('svelte/store').Readable<import('@sveltejs/kit').Page>}
*/
var page = { subscribe(fn) {
	return getStores().page.subscribe(fn);
} };
//#endregion
//#region src/assets/LogoComunidadeSaoMiguel.png
var LogoComunidadeSaoMiguel_default = "/_app/immutable/assets/LogoComunidadeSaoMiguel.B1VaPsXw.png";
//#endregion
//#region src/lib/components/ui/Modal.svelte
function Modal($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { modalState = {}, closeModal } = $$props;
		if (modalState.isOpen) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 backdrop-blur-sm transition-opacity p-4"><div class="bg-bg-primary border border-border-ui p-8 rounded-3xl shadow-2xl max-w-sm w-full transform transition-all animate-in fade-in zoom-in-95 duration-200"><div class="flex flex-col items-center text-center">`);
			if (modalState.type === "error") {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-6 text-red-500 border border-red-500/20"><svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg></div> <h3 class="text-2xl font-black text-red-500 mb-3">Ops, algo falhou!</h3>`);
			} else if (modalState.type === "success") {
				$$renderer.push("<!--[1-->");
				$$renderer.push(`<div class="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mb-6 text-green-500 border border-green-500/20"><svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path></svg></div> <h3 class="text-2xl font-black text-green-500 mb-3">Sucesso!</h3>`);
			} else if (modalState.type === "confirm") {
				$$renderer.push("<!--[2-->");
				$$renderer.push(`<div class="w-16 h-16 rounded-full bg-yellow-500/10 flex items-center justify-center mb-6 text-yellow-500 border border-yellow-500/20"><svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg></div> <h3 class="text-2xl font-black text-yellow-500 mb-3">Atenção</h3>`);
			} else if (modalState.type === "info") {
				$$renderer.push("<!--[3-->");
				$$renderer.push(`<div class="w-16 h-16 rounded-full bg-brand/10 flex items-center justify-center mb-6 text-brand border border-brand/20"><svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg></div> <h3 class="text-2xl font-black text-brand mb-3">Aviso</h3>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <p class="text-text-secondary text-sm font-medium leading-relaxed mb-8">${escape_html(modalState.message)}</p> `);
			if (modalState.type === "confirm") {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="flex gap-4 w-full"><button class="w-1/2 py-3.5 rounded-xl text-sm font-black uppercase tracking-wider bg-bg-secondary text-text-secondary border border-border-ui hover:border-brand hover:text-text-primary transition-all">Voltar</button> <button class="w-1/2 py-3.5 rounded-xl text-sm font-black uppercase tracking-wider bg-red-500 hover:bg-red-600 text-white transition-all">Confirmar</button></div>`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<button${attr_class(`w-full py-3.5 rounded-xl text-sm font-black uppercase tracking-wider transition-all cursor-pointer ${stringify(modalState.type === "error" ? "bg-red-500 hover:bg-red-600 text-white" : modalState.type === "info" ? "bg-brand hover:brightness-110 text-white" : "bg-green-500 hover:bg-green-600 text-white")}`)}>Entendi</button>`);
			}
			$$renderer.push(`<!--]--></div></div></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
	});
}
//#endregion
//#region src/lib/components/inbox/Inbox.svelte
function Inbox($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { activeTab = "", onOpenMessage = null, onViewAll = null } = $$props;
		/** @type {any[]} */
		let messages = [];
		/** @type {{ isOpen: boolean, type: string, message: string, onConfirm: (() => void) | null }} */
		let modalState = {
			isOpen: false,
			type: "error",
			message: "",
			onConfirm: null
		};
		function closeErrorModal() {
			modalState.isOpen = false;
		}
		let unreadCount = derived(() => messages.filter((m) => !m.is_read).length);
		$$renderer.push(`<div class="relative flex items-center"><button type="button" class="relative p-2.5 rounded-2xl bg-bg-secondary/80 border border-border-ui text-text-secondary hover:border-brand hover:text-brand transition-all flex-shrink-0 focus:outline-none cursor-pointer" title="Caixa de Entrada" aria-label="Notificações da Caixa de Entrada"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"></path><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"></path></svg> `);
		if (unreadCount() > 0) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<span class="absolute top-1.5 right-1.5 flex h-2.5 w-2.5"><span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span> <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span></span>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></button> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> `);
		Modal($$renderer, {
			modalState,
			closeModal: closeErrorModal
		});
		$$renderer.push(`<!---->`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
		bind_props($$props, { activeTab });
	});
}
//#endregion
//#region src/lib/components/layout/Navbar.svelte
function Navbar($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		/**
		* Navbar unificada do sistema (presente na landing page e demais telas)
		*
		* @type {{
		* activeTab?: string,
		* onOpenLogin?: (() => void) | null,
		* onOpenMessage?: ((message: any) => void) | null,
		* handleLogout?: (() => void) | null,
		* onAddEvent?: (() => void) | null
		* }}
		*/
		let { activeTab = "", onOpenLogin = null, onOpenMessage = null, handleLogout = null, onAddEvent = null } = $$props;
		let isSidebarOpen = false;
		let isProfileMenuOpen = false;
		let openGroups = {
			navegacao: true,
			minhaConta: false,
			administracao: false,
			sobreNos: false,
			exibicao: false
		};
		/** @type {{ isOpen: boolean, type: string, message: string, onConfirm: (() => void) | null }} */
		let logoutModal = {
			isOpen: false,
			type: "confirm",
			message: "",
			onConfirm: null
		};
		let isLoggedIn = derived(() => Boolean(store_get($$store_subs ??= {}, "$token", token)));
		let userData = derived(() => store_get($$store_subs ??= {}, "$user", user) || {});
		let isAdmin = derived(() => userData().is_admin === true || userData().role === "admin");
		let isCounselor = derived(() => userData().is_counselor === true);
		let isStaff = derived(() => isAdmin() || isCounselor());
		let currentPath = derived(() => store_get($$store_subs ??= {}, "$page", page).url.pathname);
		let isLandingPage = derived(() => currentPath() === "/");
		let isDashboardPage = derived(() => currentPath().startsWith("/dashboard"));
		let defaultAvatar = derived(() => "https://ui-avatars.com/api/?name=" + encodeURIComponent(userData().name || "User") + "&background=C4982A&color=fff");
		let avatarSrc = derived(() => {
			const photo = userData().photo || userData().picture;
			if (!photo) return defaultAvatar();
			return resolveMediaUrl(photo) || defaultAvatar();
		});
		/** @param {string} tab */
		function navigateToDashboardTab(tab) {
			isSidebarOpen = false;
			isProfileMenuOpen = false;
			if (isDashboardPage()) if (tab === "event_form" && onAddEvent) onAddEvent();
			else activeTab = tab;
			else if (tab === "profile") goto(`/dashboard?tab=profile&from=${encodeURIComponent(currentPath())}`);
			else goto(tab === "events" ? "/dashboard" : `/dashboard?tab=${tab}`);
		}
		/** @param {any} message */
		function handleInboxOpenMessage(message) {
			if (isDashboardPage() && onOpenMessage) onOpenMessage(message);
			else goto("/dashboard?tab=inbox");
		}
		function closeLogoutModal() {
			logoutModal.isOpen = false;
		}
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (isSidebarOpen) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="fixed inset-0 bg-black/60 backdrop-blur-sm z-[55] transition-opacity duration-300"></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <aside${attr_class(`fixed top-0 left-0 h-dvh w-[280px] md:w-80 bg-bg-primary z-[60] shadow-2xl border-r border-border-ui flex flex-col overflow-hidden transition-transform duration-500 ease-in-out ${stringify(isSidebarOpen ? "translate-x-0" : "-translate-x-full")}`)}><div class="flex-shrink-0 flex items-center justify-between p-6 border-b border-border-ui/50"><div class="flex items-center gap-3"><img${attr("src", LogoComunidadeSaoMiguel_default)} alt="Logo" class="h-10 w-auto object-contain"/> <span class="text-xs font-black uppercase tracking-widest text-text-primary">Menu</span></div> <button type="button" aria-label="Fechar menu" class="w-9 h-9 rounded-xl bg-bg-secondary border border-border-ui flex items-center justify-center text-text-secondary hover:text-brand transition-colors cursor-pointer"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div> <nav class="flex-1 min-h-0 flex flex-col gap-3 w-full p-5 text-left overflow-y-auto sidebar-scroll svelte-1n8e4t1"><div class="flex-shrink-0 rounded-2xl border border-border-ui/60 bg-bg-secondary/35"><button type="button"${attr("aria-expanded", openGroups.navegacao)} class="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-brand/5 transition-colors cursor-pointer"><span class="text-xs font-black uppercase tracking-[0.18em] text-text-primary">Navegação</span> <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"${attr_class(`text-text-secondary transition-transform duration-300 ${stringify(openGroups.navegacao ? "rotate-180 text-brand" : "")}`)}><path d="m6 9 6 6 6-6"></path></svg></button> `);
			if (openGroups.navegacao) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="px-2.5 pb-2.5 pt-1 flex flex-col gap-1 border-t border-border-ui/40"><button type="button"${attr_class(`flex items-center gap-3.5 transition-all p-2.5 rounded-xl group cursor-pointer text-left ${stringify(isLandingPage() ? "bg-brand text-white" : "text-text-secondary hover:text-brand hover:bg-brand/5")}`)}><div${attr_class(`w-9 h-9 flex items-center justify-center rounded-xl transition-colors shadow-sm ${stringify(isLandingPage() ? "bg-white/20 text-white" : "bg-bg-secondary group-hover:bg-brand/10")}`)}><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg></div> <span class="font-bold text-sm tracking-wide">Página Inicial</span></button> <button type="button" class="flex items-center gap-3.5 text-text-secondary hover:text-brand transition-all p-2.5 rounded-xl hover:bg-brand/5 group cursor-pointer text-left"><div class="w-9 h-9 flex items-center justify-center bg-bg-secondary rounded-xl group-hover:bg-brand/10 transition-colors shadow-sm"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 21 14 3"></path><path d="M20.5 21 10 3"></path><path d="M15.5 21 12 15l-3.5 6"></path><path d="M2 21h20"></path></svg></div> <span class="font-bold text-sm tracking-wide">Acampamentos</span></button> <button type="button" class="flex items-center gap-3.5 text-text-secondary hover:text-brand transition-all p-2.5 rounded-xl hover:bg-brand/5 group cursor-pointer text-left"><div class="w-9 h-9 flex items-center justify-center bg-bg-secondary rounded-xl group-hover:bg-brand/10 transition-colors shadow-sm"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"></rect><line x1="16" x2="16" y1="2" y2="6"></line><line x1="8" x2="8" y1="2" y2="6"></line><line x1="3" x2="21" y1="10" y2="10"></line></svg></div> <span class="font-bold text-sm tracking-wide">Eventos</span></button> <button type="button" class="flex items-center gap-3.5 text-text-secondary hover:text-brand transition-all p-2.5 rounded-xl hover:bg-brand/5 group cursor-pointer text-left"><div class="w-9 h-9 flex items-center justify-center bg-bg-secondary rounded-xl group-hover:bg-brand/10 transition-colors shadow-sm"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"></path><path d="M3 6h18"></path><path d="M16 10a4 4 0 0 1-8 0"></path></svg></div> <span class="font-bold text-sm tracking-wide">Produtos</span></button> `);
				if (isLoggedIn()) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<button type="button"${attr_class(`flex items-center gap-3.5 transition-all p-2.5 rounded-xl group cursor-pointer text-left ${stringify(isDashboardPage() && activeTab === "events" ? "bg-brand text-white" : "text-text-secondary hover:text-brand hover:bg-brand/5")}`)}><div${attr_class(`w-9 h-9 flex items-center justify-center rounded-xl transition-colors shadow-sm ${stringify(isDashboardPage() && activeTab === "events" ? "bg-white/20 text-white" : "bg-bg-secondary group-hover:bg-brand/10")}`)}><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"></rect><rect width="7" height="5" x="14" y="3" rx="1"></rect><rect width="7" height="9" x="14" y="12" rx="1"></rect><rect width="7" height="5" x="3" y="16" rx="1"></rect></svg></div> <span class="font-bold text-sm tracking-wide">Atividades</span></button>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div> `);
			if (isLoggedIn()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="flex-shrink-0 rounded-2xl border border-border-ui/60 bg-bg-secondary/35"><button type="button"${attr("aria-expanded", openGroups.minhaConta)} class="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-brand/5 transition-colors cursor-pointer"><span class="text-xs font-black uppercase tracking-[0.18em] text-text-primary">Minha Conta</span> <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"${attr_class(`text-text-secondary transition-transform duration-300 ${stringify(openGroups.minhaConta ? "rotate-180 text-brand" : "")}`)}><path d="m6 9 6 6 6-6"></path></svg></button> `);
				if (openGroups.minhaConta) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<div class="px-2.5 pb-2.5 pt-1 flex flex-col gap-1 border-t border-border-ui/40"><button type="button"${attr_class(`flex items-center gap-3.5 transition-all p-2.5 rounded-xl group cursor-pointer text-left ${stringify(isDashboardPage() && activeTab === "subscriptions" ? "bg-brand text-white" : "text-text-secondary hover:text-brand hover:bg-brand/5")}`)}><div${attr_class(`w-9 h-9 flex items-center justify-center rounded-xl transition-colors shadow-sm ${stringify(isDashboardPage() && activeTab === "subscriptions" ? "bg-white/20 text-white" : "bg-bg-secondary group-hover:bg-brand/10")}`)}><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"></rect><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><path d="M12 11h4"></path><path d="M12 16h4"></path><path d="M8 11h.01"></path><path d="M8 16h.01"></path></svg></div> <span class="font-bold text-sm tracking-wide">Minhas Inscrições</span></button> <button type="button"${attr_class(`flex items-center gap-3.5 transition-all p-2.5 rounded-xl group cursor-pointer text-left ${stringify(isDashboardPage() && activeTab === "inbox" ? "bg-brand text-white" : "text-text-secondary hover:text-brand hover:bg-brand/5")}`)}><div${attr_class(`w-9 h-9 flex items-center justify-center rounded-xl transition-colors shadow-sm ${stringify(isDashboardPage() && activeTab === "inbox" ? "bg-white/20 text-white" : "bg-bg-secondary group-hover:bg-brand/10")}`)}><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"></rect><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path></svg></div> <span class="font-bold text-sm tracking-wide">Caixa de Entrada</span></button></div>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (isLoggedIn() && isStaff()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="flex-shrink-0 rounded-2xl border border-border-ui/60 bg-bg-secondary/35"><button type="button"${attr("aria-expanded", openGroups.administracao)} class="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-brand/5 transition-colors cursor-pointer"><span class="text-xs font-black uppercase tracking-[0.18em] text-text-primary">${escape_html(isAdmin() ? "Administração" : "Gestão")}</span> <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"${attr_class(`text-text-secondary transition-transform duration-300 ${stringify(openGroups.administracao ? "rotate-180 text-brand" : "")}`)}><path d="m6 9 6 6 6-6"></path></svg></button> `);
				if (openGroups.administracao) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<div class="px-2.5 pb-2.5 pt-1 flex flex-col gap-1 border-t border-border-ui/40"><button type="button"${attr_class(`flex items-center gap-3.5 transition-all p-2.5 rounded-xl group cursor-pointer text-left ${stringify(isDashboardPage() && activeTab === "counselor_review" ? "bg-brand text-white" : "text-text-secondary hover:text-brand hover:bg-brand/5")}`)}><div${attr_class(`w-9 h-9 flex items-center justify-center rounded-xl transition-colors shadow-sm ${stringify(isDashboardPage() && activeTab === "counselor_review" ? "bg-white/20 text-white" : "bg-bg-secondary group-hover:bg-brand/10")}`)}><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"></path><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg></div> <span class="font-bold text-sm tracking-wide">Revisão de Formulários</span></button> <button type="button"${attr_class(`flex items-center gap-3.5 transition-all p-2.5 rounded-xl group cursor-pointer text-left ${stringify(isDashboardPage() && activeTab === "users" ? "bg-brand text-white" : "text-text-secondary hover:text-brand hover:bg-brand/5")}`)}><div${attr_class(`w-9 h-9 flex items-center justify-center rounded-xl transition-colors shadow-sm ${stringify(isDashboardPage() && activeTab === "users" ? "bg-white/20 text-white" : "bg-bg-secondary group-hover:bg-brand/10")}`)}><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg></div> <span class="font-bold text-sm tracking-wide">Usuários</span></button> `);
					if (isAdmin()) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<button type="button"${attr_class(`flex items-center gap-3.5 transition-all p-2.5 rounded-xl group cursor-pointer text-left ${stringify(isDashboardPage() && activeTab === "event_form" ? "bg-brand text-white" : "text-text-secondary hover:text-brand hover:bg-brand/5")}`)}><div${attr_class(`w-9 h-9 flex items-center justify-center rounded-xl transition-colors shadow-sm ${stringify(isDashboardPage() && activeTab === "event_form" ? "bg-white/20 text-white" : "bg-bg-secondary group-hover:bg-brand/10")}`)}><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"></path><path d="M5 12h14"></path></svg></div> <span class="font-bold text-sm tracking-wide">Criar Atividade</span></button>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> <button type="button"${attr_class(`flex items-center gap-3.5 transition-all p-2.5 rounded-xl group cursor-pointer text-left ${stringify(isDashboardPage() && activeTab === "manage_activities" ? "bg-brand text-white" : "text-text-secondary hover:text-brand hover:bg-brand/5")}`)}><div${attr_class(`w-9 h-9 flex items-center justify-center rounded-xl transition-colors shadow-sm ${stringify(isDashboardPage() && activeTab === "manage_activities" ? "bg-white/20 text-white" : "bg-bg-secondary group-hover:bg-brand/10")}`)}><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" x2="8" y1="13" y2="13"></line><line x1="16" x2="8" y1="17" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg></div> <span class="font-bold text-sm tracking-wide">Gerenciar Atividades</span></button> `);
					if (isAdmin()) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<button type="button"${attr_class(`flex items-center gap-3.5 transition-all p-2.5 rounded-xl group cursor-pointer text-left ${stringify(isDashboardPage() && activeTab === "questions_admin" ? "bg-brand text-white" : "text-text-secondary hover:text-brand hover:bg-brand/5")}`)}><div${attr_class(`w-9 h-9 flex items-center justify-center rounded-xl transition-colors shadow-sm ${stringify(isDashboardPage() && activeTab === "questions_admin" ? "bg-white/20 text-white" : "bg-bg-secondary group-hover:bg-brand/10")}`)}><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" x2="12.01" y1="17" y2="17"></line></svg></div> <span class="font-bold text-sm tracking-wide">Perguntas</span></button> <button type="button"${attr_class(`flex items-center gap-3.5 transition-all p-2.5 rounded-xl group cursor-pointer text-left ${stringify(isDashboardPage() && activeTab === "sectors" ? "bg-brand text-white" : "text-text-secondary hover:text-brand hover:bg-brand/5")}`)}><div${attr_class(`w-9 h-9 flex items-center justify-center rounded-xl transition-colors shadow-sm ${stringify(isDashboardPage() && activeTab === "sectors" ? "bg-white/20 text-white" : "bg-bg-secondary group-hover:bg-brand/10")}`)}><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"></rect><path d="M3 9h18"></path><path d="M9 21V9"></path></svg></div> <span class="font-bold text-sm tracking-wide">Setores</span></button>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> <button type="button"${attr_class(`flex items-center gap-3.5 transition-all p-2.5 rounded-xl group cursor-pointer text-left ${stringify(isDashboardPage() && activeTab === "raffle" ? "bg-brand text-white" : "text-text-secondary hover:text-brand hover:bg-brand/5")}`)}><div${attr_class(`w-9 h-9 flex items-center justify-center rounded-xl transition-colors shadow-sm ${stringify(isDashboardPage() && activeTab === "raffle" ? "bg-white/20 text-white" : "bg-bg-secondary group-hover:bg-brand/10")}`)}><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5C7 4 9 7 9 7"></path><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5C17 4 15 7 15 7"></path><path d="M4 22h16"></path><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"></path></svg></div> <span class="font-bold text-sm tracking-wide">Sorteio</span></button> `);
					if (isAdmin()) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<button type="button"${attr_class(`flex items-center gap-3.5 transition-all p-2.5 rounded-xl group cursor-pointer text-left ${stringify(isDashboardPage() && activeTab === "products" ? "bg-brand text-white" : "text-text-secondary hover:text-brand hover:bg-brand/5")}`)}><div${attr_class(`w-9 h-9 flex items-center justify-center rounded-xl transition-colors shadow-sm ${stringify(isDashboardPage() && activeTab === "products" ? "bg-white/20 text-white" : "bg-bg-secondary group-hover:bg-brand/10")}`)}><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"></path><path d="M3 6h18"></path><path d="M16 10a4 4 0 0 1-8 0"></path></svg></div> <span class="font-bold text-sm tracking-wide">Gerenciar Produtos</span></button>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></div>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <div class="flex-shrink-0 rounded-2xl border border-border-ui/60 bg-bg-secondary/35"><button type="button"${attr("aria-expanded", openGroups.sobreNos)} class="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-brand/5 transition-colors cursor-pointer"><span class="text-xs font-black uppercase tracking-[0.18em] text-text-primary">Sobre Nós</span> <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"${attr_class(`text-text-secondary transition-transform duration-300 ${stringify(openGroups.sobreNos ? "rotate-180 text-brand" : "")}`)}><path d="m6 9 6 6 6-6"></path></svg></button> `);
			if (openGroups.sobreNos) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="px-2.5 pb-2.5 pt-1 flex flex-col gap-1 border-t border-border-ui/40"><a href="https://www.google.com/maps/search/?api=1&amp;query=Av.+Mato+Grosso,+415+-+Primavera+II,+Primavera+do+Leste+-+MT,+78850-000" target="_blank" rel="noopener noreferrer" class="flex items-center gap-3.5 text-text-secondary hover:text-brand transition-all p-2.5 rounded-xl hover:bg-brand/5 group"><div class="w-9 h-9 flex items-center justify-center bg-bg-secondary rounded-xl group-hover:bg-brand/10 transition-colors shadow-sm"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path><circle cx="12" cy="10" r="3"></circle></svg></div> <span class="font-bold text-sm tracking-wide">Onde Estamos</span></a> <a href="https://www.instagram.com/campistasprimavera/" target="_blank" rel="noopener noreferrer" class="flex items-center gap-3.5 text-text-secondary hover:text-brand transition-all p-2.5 rounded-xl hover:bg-brand/5 group"><div class="w-9 h-9 flex items-center justify-center bg-bg-secondary rounded-xl group-hover:bg-brand/10 transition-colors shadow-sm"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line></svg></div> <div class="flex flex-col"><span class="font-bold text-sm tracking-wide leading-none">Instagram</span> <span class="text-[9px] opacity-40 font-bold mt-1 tracking-wider uppercase">Seguir @campistas</span></div></a></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div> <div class="flex-shrink-0 rounded-2xl border border-border-ui/60 bg-bg-secondary/35"><button type="button"${attr("aria-expanded", openGroups.exibicao)} class="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-brand/5 transition-colors cursor-pointer"><span class="text-xs font-black uppercase tracking-[0.18em] text-text-primary">Exibição</span> <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"${attr_class(`text-text-secondary transition-transform duration-300 ${stringify(openGroups.exibicao ? "rotate-180 text-brand" : "")}`)}><path d="m6 9 6 6 6-6"></path></svg></button> `);
			if (openGroups.exibicao) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="px-2.5 pb-2.5 pt-1 flex flex-col gap-1 border-t border-border-ui/40"><button type="button" role="switch"${attr("aria-checked", store_get($$store_subs ??= {}, "$isDarkMode", isDarkMode))} class="w-full flex items-center justify-between gap-3 p-2.5 rounded-xl text-text-secondary hover:text-brand hover:bg-brand/5 transition-all cursor-pointer group"><div class="flex items-center gap-3.5 min-w-0"><div class="w-9 h-9 flex items-center justify-center bg-bg-secondary rounded-xl group-hover:bg-brand/10 transition-colors shadow-sm flex-shrink-0">`);
				if (store_get($$store_subs ??= {}, "$isDarkMode", isDarkMode)) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path></svg>`);
				} else {
					$$renderer.push("<!--[-1-->");
					$$renderer.push(`<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2"></path><path d="M12 20v2"></path><path d="m4.93 4.93 1.41 1.41"></path><path d="m17.66 17.66 1.41 1.41"></path><path d="M2 12h2"></path><path d="M20 12h2"></path><path d="m6.34 17.66-1.41 1.41"></path><path d="m19.07 4.93-1.41 1.41"></path></svg>`);
				}
				$$renderer.push(`<!--]--></div> <span class="font-bold text-sm tracking-wide truncate">${escape_html(store_get($$store_subs ??= {}, "$isDarkMode", isDarkMode) ? "Tema Escuro" : "Tema Claro")}</span></div> <div${attr_class(`w-11 h-6 rounded-full p-0.5 transition-colors duration-300 flex-shrink-0 ${stringify(store_get($$store_subs ??= {}, "$isDarkMode", isDarkMode) ? "bg-brand" : "bg-border-ui")}`)}><div${attr_class(`w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-300 ${stringify(store_get($$store_subs ??= {}, "$isDarkMode", isDarkMode) ? "translate-x-5" : "translate-x-0")}`)}></div></div></button></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div></nav> <div class="flex-shrink-0 p-6 border-t border-border-ui/30 bg-bg-secondary/20 space-y-4">`);
			if (isLoggedIn()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<button type="button" class="w-full flex items-center justify-center gap-2 p-3 rounded-xl border border-text-primary/20 text-text-primary text-xs font-bold hover:bg-red-500 hover:text-white hover:border-red-500 transition-all cursor-pointer"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" x2="9" y1="12" y2="12"></line></svg> <span>Sair</span></button>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <p class="text-[10px] text-text-secondary/60 font-black text-center tracking-[0.2em] uppercase leading-relaxed">Comunidade <br/> São Miguel Arcanjo</p></div></aside> <header class="sticky top-0 z-40 w-full bg-bg-primary/85 backdrop-blur-lg border-b border-border-ui/60"><div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4"><div class="flex items-center gap-3 sm:gap-4"><button type="button" aria-label="Abrir menu" class="w-11 h-11 rounded-2xl bg-bg-secondary/90 border border-border-ui text-text-primary hover:border-brand hover:text-brand flex items-center justify-center transition-all active:scale-90 cursor-pointer shadow-sm"><svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="12" y2="12"></line><line x1="4" x2="20" y1="6" y2="6"></line><line x1="4" x2="20" y1="18" y2="18"></line></svg></button> <a href="/" class="flex items-center gap-3 group" title="Voltar à Página Inicial"><img${attr("src", LogoComunidadeSaoMiguel_default)} alt="Logo Comunidade São Miguel Arcanjo" class="h-12 sm:h-14 w-auto object-contain transition-transform group-hover:scale-105"/> <div class="hidden sm:flex flex-col"><span class="text-sm font-black text-text-primary leading-tight tracking-tight group-hover:text-brand transition-colors">Comunidade São Miguel</span> <span class="text-[10px] font-bold uppercase tracking-[0.2em] text-brand">Portal de Acampamentos</span></div></a></div> <div class="flex items-center gap-3 relative">`);
			if (isLoggedIn()) {
				$$renderer.push("<!--[0-->");
				Inbox($$renderer, {
					onOpenMessage: handleInboxOpenMessage,
					onViewAll: () => navigateToDashboardTab("inbox"),
					get activeTab() {
						return activeTab;
					},
					set activeTab($$value) {
						activeTab = $$value;
						$$settled = false;
					}
				});
				$$renderer.push(`<!---->  <div class="relative"><button type="button" aria-label="Menu do perfil do usuário" class="relative flex items-center gap-2.5 group text-left cursor-pointer focus:outline-none"><img${attr("src", avatarSrc())}${attr("alt", userData().name || "Perfil")} class="w-11 h-11 rounded-full object-cover border-[2.5px] border-bg-secondary shadow-md group-hover:border-brand transition-all"/></button> `);
				if (isProfileMenuOpen) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<div class="absolute right-0 top-full pt-3 w-64 z-50"><div class="bg-bg-secondary border border-border-ui rounded-3xl shadow-2xl overflow-hidden"><div class="p-5 border-b border-border-ui bg-bg-primary/50"><p class="font-black text-sm text-text-primary line-clamp-1">${escape_html(userData().name || "Usuário")}</p> <p class="text-[11px] text-text-secondary mt-1 line-clamp-1 opacity-70 font-medium">${escape_html(userData().email || "")}</p></div> <ul class="p-3 space-y-1"><li><button type="button" class="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold hover:bg-brand hover:text-white rounded-xl transition-all text-left text-text-secondary cursor-pointer"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg> Página Inicial</button></li> <li><button type="button" class="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold hover:bg-brand hover:text-white rounded-xl transition-all text-left text-text-secondary cursor-pointer"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"></rect><line x1="16" x2="16" y1="2" y2="6"></line><line x1="8" x2="8" y1="2" y2="6"></line><line x1="3" x2="21" y1="10" y2="10"></line></svg> Atividades</button></li> <li><button type="button" class="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold hover:bg-brand hover:text-white rounded-xl transition-all text-left text-text-secondary cursor-pointer"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8"></path><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path><path d="M19 16v6"></path><path d="M16 19h6"></path></svg> Caixa de Entrada</button></li> <li><button type="button" class="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold hover:bg-brand hover:text-white rounded-xl transition-all text-left text-text-secondary cursor-pointer"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle></svg> Configurações de Perfil</button></li> <li><button type="button" class="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-red-500 hover:bg-red-500/10 rounded-xl transition-all text-left cursor-pointer"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" x2="9" y1="12" y2="12"></line></svg> Sair da Conta</button></li></ul></div></div>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div>`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<button type="button" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-brand text-white text-xs font-black uppercase tracking-wider hover:brightness-110 active:scale-95 transition-all cursor-pointer"><span>Entrar</span> <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path><polyline points="10 17 15 12 10 7"></polyline><line x1="15" x2="3" y1="12" y2="12"></line></svg></button>`);
			}
			$$renderer.push(`<!--]--></div></div></header> `);
			if (!handleLogout) {
				$$renderer.push("<!--[0-->");
				Modal($$renderer, {
					modalState: logoutModal,
					closeModal: closeLogoutModal
				});
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]-->`);
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
		if ($$store_subs) unsubscribe_stores($$store_subs);
		bind_props($$props, { activeTab });
	});
}
//#endregion
export { page as i, Modal as n, LogoComunidadeSaoMiguel_default as r, Navbar as t };
