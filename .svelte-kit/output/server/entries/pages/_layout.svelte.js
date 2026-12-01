import { c as store_get, n as attr_style, o as head, u as unsubscribe_stores } from "../../chunks/server.js";
import { t as isDarkMode } from "../../chunks/theme.js";
//#region src/routes/+layout.svelte
function _layout($$renderer, $$props) {
	var $$store_subs;
	let { children } = $$props;
	head("12qhfyh", $$renderer, ($$renderer) => {
		$$renderer.push(`<link rel="preconnect" href="https://fonts.googleapis.com"/> <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous"/> <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/>`);
	});
	$$renderer.push(`<div class="fixed inset-0 z-[-1] transition-all duration-700"${attr_style(store_get($$store_subs ??= {}, "$isDarkMode", isDarkMode) ? "background: linear-gradient(45deg, #020304, #0D0F11, #242830)" : "background: linear-gradient(45deg, #C8BFB0, #E2D9CC, #F5F0E8)")}></div> <main class="w-full min-h-screen relative z-10">`);
	children($$renderer);
	$$renderer.push(`<!----></main>`);
	if ($$store_subs) unsubscribe_stores($$store_subs);
}
//#endregion
export { _layout as default };
