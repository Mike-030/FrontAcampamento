import "../../../chunks/internal.js";
import { o as head, u as unsubscribe_stores } from "../../../chunks/server.js";
import "../../../chunks/client.js";
import "../../../chunks/api.js";
//#region src/routes/login/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		head("1x05zx6", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Login - Acampamento</title>`);
			});
		});
		$$renderer.push(`<div class="flex items-center justify-center min-h-screen"><div class="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-main"></div></div>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
//#endregion
export { _page as default };
