import "../../../../chunks/internal.js";
import { c as store_get, u as unsubscribe_stores } from "../../../../chunks/server.js";
import "../../../../chunks/client.js";
import "../../../../chunks/api.js";
import { i as page, n as Modal, t as Navbar } from "../../../../chunks/Navbar.js";
//#region src/routes/questionnaire/[id]/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let modalState = {
			isOpen: false,
			type: "error",
			message: "",
			onConfirm: null
		};
		function closeModal() {
			modalState = {
				...modalState,
				isOpen: false
			};
		}
		store_get($$store_subs ??= {}, "$page", page).params.id;
		Navbar($$renderer, {});
		$$renderer.push(`<!----> <div class="min-h-[calc(100vh-5rem)] bg-bg-primary text-text-primary p-6 lg:p-12 font-sans"><div class="max-w-3xl mx-auto"><button class="flex items-center gap-2 text-text-secondary hover:text-brand transition-colors font-bold text-sm uppercase tracking-wider mb-8"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"></path></svg> Voltar</button> <h1 class="text-4xl font-black mb-2">Formulário de Inscrição</h1> <p class="text-text-secondary font-bold mb-10">Responda o questionário abaixo para prosseguir com a confirmação da sua inscrição.</p> `);
		$$renderer.push("<!--[0-->");
		$$renderer.push(`<div class="flex justify-center items-center py-24"><div class="w-12 h-12 border-4 border-brand border-t-transparent rounded-full animate-spin"></div></div>`);
		$$renderer.push(`<!--]--></div></div> `);
		Modal($$renderer, {
			modalState,
			closeModal
		});
		$$renderer.push(`<!---->`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
//#endregion
export { _page as default };
