import "../../../../chunks/internal.js";
import { u as unsubscribe_stores } from "../../../../chunks/server.js";
import "../../../../chunks/client.js";
import "../../../../chunks/api.js";
import "../../../../chunks/stores.js";
//#region src/routes/questionnaire/[id]/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		$$renderer.push(`<div class="min-h-screen flex items-center justify-center bg-bg-primary text-text-secondary"><div class="w-10 h-10 border-4 border-brand border-t-transparent rounded-full animate-spin"></div></div>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
//#endregion
export { _page as default };
