import { k as writable } from "./server.js";
import "./index-server.js";
//#region src/lib/stores/theme.js
function resolveInitialTheme() {
	return "light";
}
var isDarkMode = writable(resolveInitialTheme() === "dark");
/** @param {(theme: 'light' | 'dark') => void} handler */
function registerThemePersister(handler) {}
isDarkMode.subscribe((value) => {});
//#endregion
export { registerThemePersister as n, isDarkMode as t };
