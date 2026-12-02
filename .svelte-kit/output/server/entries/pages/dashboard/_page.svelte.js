import "../../../chunks/internal.js";
import { C as attr, a as ensure_array_like, c as store_get, i as derived, l as stringify, o as head, r as bind_props, t as attr_class, u as unsubscribe_stores, w as escape_html } from "../../../chunks/server.js";
import { t as isDarkMode } from "../../../chunks/theme.js";
import { t as goto } from "../../../chunks/client.js";
import { a as parseLocalDateEnd, c as logoutFromServer, d as user, i as formatDateBR, l as token, n as apiFetch, o as parseLocalDateStart, r as formatCurrency, s as resolveMediaUrl, t as API_URL, u as updateUser } from "../../../chunks/api.js";
import "../../../chunks/stores.js";
import { n as Modal, t as Navbar } from "../../../chunks/Navbar.js";
//#region src/lib/components/profile/ProfileForm.svelte
function ProfileForm($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { userData = {}, updateProfile, defaultAvatar = "", showModal, closeModal, onBack = () => {}, onPhotoUpdated = null } = $$props;
		/** @type {Array<{ id: number, title: string }>} */
		let maritalStatuses = [];
		let currentPassword = "";
		let newPassword = "";
		let confirmPassword = "";
		let changingPassword = false;
		let avatarSrc = derived(() => {
			const photo = userData?.photo || userData?.picture;
			if (!photo) return defaultAvatar;
			return resolveMediaUrl(photo) || defaultAvatar;
		});
		/** @param {string} raw */
		function formatPhone(raw) {
			let v = String(raw || "").replace(/\D/g, "");
			if (v.length > 11) v = v.slice(0, 11);
			if (v.length > 10) return `(${v.slice(0, 2)}) ${v.slice(2, 7)}-${v.slice(7)}`;
			if (v.length > 6) return `(${v.slice(0, 2)}) ${v.slice(2, 6)}-${v.slice(6)}`;
			if (v.length > 2) return `(${v.slice(0, 2)}) ${v.slice(2)}`;
			return v;
		}
		/** @param {string} raw */
		function formatCpf(raw) {
			let cpf = String(raw || "").replace(/\D/g, "");
			if (cpf.length === 11) return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
			return cpf;
		}
		/** @param {string} raw */
		function formatCep(raw) {
			let v = String(raw || "").replace(/\D/g, "");
			if (v.length > 8) v = v.slice(0, 8);
			if (v.length > 5) v = `${v.slice(0, 5)}-${v.slice(5)}`;
			return v;
		}
		$$renderer.push(`<div class="max-w-4xl space-y-6"><div class="flex flex-col gap-4"><button type="button" class="self-start inline-flex items-center gap-2 text-text-secondary hover:text-brand transition-colors font-bold text-sm uppercase tracking-wider cursor-pointer"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"></path></svg> Voltar</button> <h2 class="text-3xl sm:text-4xl font-black text-text-primary tracking-tight">Configurações de Perfil</h2></div> <div class="bg-bg-secondary p-8 sm:p-10 rounded-[3rem] border border-border-ui shadow-sm"><div class="flex flex-wrap items-center gap-6 mb-10"><div class="relative flex-shrink-0"><img${attr("src", avatarSrc())} alt="Avatar" class="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 border-brand object-cover"/> <label title="Alterar foto de perfil"${attr_class(`absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-brand text-white flex items-center justify-center border-2 border-bg-secondary hover:brightness-110 transition-all cursor-pointer ${stringify("")}`)}><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"></path><circle cx="12" cy="13" r="3"></circle></svg> <input type="file" accept="image/jpeg,image/png,image/webp" class="hidden"/></label></div> <div class="min-w-0 flex-1"><h3 class="text-2xl sm:text-3xl font-black text-text-primary truncate">${escape_html(userData.name || "Usuário")}</h3> <p class="text-xs font-bold text-text-secondary mt-1">${escape_html("Clique no ícone da câmera para atualizar sua foto")}</p></div></div> <div class="grid grid-cols-1 md:grid-cols-2 gap-8"><div class="space-y-2"><label for="profile-name" class="text-xs font-bold text-text-secondary uppercase tracking-widest ml-1">Nome Completo</label> <input id="profile-name" type="text"${attr("value", userData.name)}${attr("readonly", true, true)}${attr_class(`w-full bg-bg-primary border border-border-ui rounded-2xl px-5 py-4 text-text-primary font-medium focus:outline-none focus:border-brand transition-all shadow-sm ${stringify("opacity-60 cursor-not-allowed")}`)}/></div> <div class="space-y-2"><label for="profile-email" class="text-xs font-bold text-text-secondary uppercase tracking-widest ml-1">Email</label> <input id="profile-email" type="email"${attr("value", userData.email)}${attr("readonly", true, true)}${attr_class(`w-full bg-bg-primary border border-border-ui rounded-2xl px-5 py-4 text-text-primary font-medium focus:outline-none focus:border-brand transition-all shadow-sm ${stringify("opacity-60 cursor-not-allowed")}`)}/></div> <div class="space-y-2"><label for="profile-phone" class="text-xs font-bold text-text-secondary uppercase tracking-widest ml-1">Telefone / Celular</label> <input id="profile-phone" type="text"${attr("value", formatPhone(userData.phone))}${attr(
			"readonly",
			/** @type {HTMLInputElement} */
			true,
			true
		)} maxlength="15" placeholder="(00) 00000-0000"${attr_class(`w-full bg-bg-primary border border-border-ui rounded-2xl px-5 py-4 text-text-primary font-medium focus:outline-none focus:border-brand transition-all shadow-sm ${stringify("opacity-60 cursor-not-allowed")}`)}/></div> <div class="space-y-2"><label for="profile-cpf" class="text-xs font-bold text-text-secondary uppercase tracking-widest ml-1">Documento (CPF)</label> <input id="profile-cpf" type="text"${attr("value", formatCpf(userData.cpf || userData.document))} class="w-full bg-bg-primary border border-border-ui rounded-2xl px-5 py-4 text-text-primary font-medium focus:outline-none transition-all shadow-sm opacity-60 cursor-not-allowed" readonly=""/></div> <div class="space-y-2 md:col-span-2"><label for="profile-marital-status" class="text-xs font-bold text-text-secondary uppercase tracking-widest ml-1">Estado Civil</label> `);
		$$renderer.select({
			id: "profile-marital-status",
			value: userData.marital_status_id,
			disabled: true,
			class: `w-full bg-bg-primary border border-border-ui rounded-2xl px-5 py-4 text-text-primary font-medium focus:outline-none focus:border-brand transition-all shadow-sm ${stringify("opacity-60 cursor-not-allowed")}`
		}, ($$renderer) => {
			if (maritalStatuses.length > 0) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<!--[-->`);
				const each_array = ensure_array_like(maritalStatuses);
				for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
					let ms = each_array[$$index];
					$$renderer.option({ value: ms.id }, ($$renderer) => {
						$$renderer.push(`${escape_html(ms.title)}`);
					});
				}
				$$renderer.push(`<!--]-->`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.option({ value: 1 }, ($$renderer) => {
					$$renderer.push(`Solteiro(a)`);
				});
				$$renderer.push(` `);
				$$renderer.option({ value: 2 }, ($$renderer) => {
					$$renderer.push(`Casado(a)`);
				});
				$$renderer.push(` `);
				$$renderer.option({ value: 3 }, ($$renderer) => {
					$$renderer.push(`Divorciado(a)`);
				});
				$$renderer.push(` `);
				$$renderer.option({ value: 4 }, ($$renderer) => {
					$$renderer.push(`Viúvo(a)`);
				});
			}
			$$renderer.push(`<!--]-->`);
		});
		$$renderer.push(`</div></div> `);
		if (userData.address) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="pt-8 mt-8 border-t border-border-ui/70 space-y-6"><h4 class="text-xs font-black text-brand uppercase tracking-[0.2em] ml-1">Endereço</h4> <div class="grid grid-cols-1 md:grid-cols-6 gap-6"><div class="space-y-2 md:col-span-2"><label for="profile-cep" class="text-xs font-bold text-text-secondary uppercase tracking-widest ml-1">CEP</label> <div class="relative"><input id="profile-cep" type="text"${attr("value", formatCep(userData.address.cep))}${attr("readonly", true, true)} maxlength="9" placeholder="00000-000"${attr_class(`w-full bg-bg-primary border border-border-ui rounded-2xl px-5 py-4 text-text-primary font-medium focus:outline-none focus:border-brand transition-all shadow-sm ${stringify("opacity-60 cursor-not-allowed")}`)}/> `);
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div></div> <div class="space-y-2 md:col-span-3"><label for="profile-street" class="text-xs font-bold text-text-secondary uppercase tracking-widest ml-1">Rua / Logradouro</label> <input id="profile-street" type="text"${attr("value", userData.address.street)}${attr("readonly", true, true)} maxlength="255" placeholder="Ex: Av. Mato Grosso"${attr_class(`w-full bg-bg-primary border border-border-ui rounded-2xl px-5 py-4 text-text-primary font-medium focus:outline-none focus:border-brand transition-all shadow-sm ${stringify("opacity-60 cursor-not-allowed")}`)}/></div> <div class="space-y-2 md:col-span-1"><label for="profile-number" class="text-xs font-bold text-text-secondary uppercase tracking-widest ml-1">Número</label> <input id="profile-number" type="text"${attr("value", userData.address.number)}${attr("readonly", true, true)} maxlength="50" placeholder="S/N"${attr_class(`w-full bg-bg-primary border border-border-ui rounded-2xl px-5 py-4 text-text-primary font-medium focus:outline-none focus:border-brand transition-all shadow-sm ${stringify("opacity-60 cursor-not-allowed")}`)}/></div> <div class="space-y-2 md:col-span-6"><label for="profile-complement" class="text-xs font-bold text-text-secondary uppercase tracking-widest ml-1">Complemento</label> <input id="profile-complement" type="text"${attr("value", userData.address.complement)}${attr("readonly", true, true)} maxlength="255" placeholder="Ex: Apto 204, Bloco B (opcional)"${attr_class(`w-full bg-bg-primary border border-border-ui rounded-2xl px-5 py-4 text-text-primary font-medium focus:outline-none focus:border-brand transition-all shadow-sm ${stringify("opacity-60 cursor-not-allowed")}`)}/></div> <div class="space-y-2 md:col-span-3"><label for="profile-neighborhood" class="text-xs font-bold text-text-secondary uppercase tracking-widest ml-1">Bairro</label> <input id="profile-neighborhood" type="text"${attr("value", userData.address.neighborhood)}${attr("readonly", true, true)} maxlength="255" placeholder="Ex: Primavera II"${attr_class(`w-full bg-bg-primary border border-border-ui rounded-2xl px-5 py-4 text-text-primary font-medium focus:outline-none focus:border-brand transition-all shadow-sm ${stringify("opacity-60 cursor-not-allowed")}`)}/></div> <div class="space-y-2 md:col-span-3"><label for="profile-city" class="text-xs font-bold text-text-secondary uppercase tracking-widest ml-1">Cidade</label> <input id="profile-city" type="text"${attr("value", userData.address.city)}${attr("readonly", true, true)} maxlength="255" placeholder="Ex: Primavera do Leste"${attr_class(`w-full bg-bg-primary border border-border-ui rounded-2xl px-5 py-4 text-text-primary font-medium focus:outline-none focus:border-brand transition-all shadow-sm ${stringify("opacity-60 cursor-not-allowed")}`)}/></div></div></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <div class="pt-8 mt-10 border-t border-border-ui flex flex-col sm:flex-row sm:items-end justify-between gap-6"><div class="flex flex-col items-start gap-2"><span class="text-[10px] font-bold text-text-secondary uppercase tracking-widest ml-1">Tema</span> <button type="button" role="switch"${attr("aria-checked", store_get($$store_subs ??= {}, "$isDarkMode", isDarkMode))} aria-label="Trocar Tema" class="inline-flex items-center gap-3 px-4 py-3 rounded-2xl bg-bg-primary border border-border-ui text-text-primary hover:border-brand hover:text-brand active:scale-95 transition-all shadow-sm cursor-pointer">`);
		if (store_get($$store_subs ??= {}, "$isDarkMode", isDarkMode)) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path></svg> <span class="text-xs font-black uppercase tracking-wider">Escuro</span>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2"></path><path d="M12 20v2"></path><path d="m4.93 4.93 1.41 1.41"></path><path d="m17.66 17.66 1.41 1.41"></path><path d="M2 12h2"></path><path d="M20 12h2"></path><path d="m6.34 17.66-1.41 1.41"></path><path d="m19.07 4.93-1.41 1.41"></path></svg> <span class="text-xs font-black uppercase tracking-wider">Claro</span>`);
		}
		$$renderer.push(`<!--]--> <div${attr_class(`w-10 h-5 rounded-full p-0.5 transition-colors duration-300 ${stringify(store_get($$store_subs ??= {}, "$isDarkMode", isDarkMode) ? "bg-brand" : "bg-border-ui")}`)}><div${attr_class(`w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-300 ${stringify(store_get($$store_subs ??= {}, "$isDarkMode", isDarkMode) ? "translate-x-5" : "translate-x-0")}`)}></div></div></button></div> <div class="flex flex-wrap items-center gap-3">`);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <button type="button" class="bg-brand text-white px-10 py-4 rounded-2xl font-black uppercase tracking-wider hover:bg-brand/90 hover:scale-105 active:scale-95 transition-all cursor-pointer">${escape_html("Editar Informações")}</button></div></div></div> <form class="bg-bg-secondary p-8 sm:p-10 rounded-[3rem] border border-border-ui shadow-sm space-y-6"><div><h3 class="text-xl font-black text-text-primary">Alterar Senha</h3> <p class="text-xs font-medium text-text-secondary mt-1">Informe sua senha atual e escolha uma nova senha com no mínimo 8 caracteres.</p></div> <div class="grid grid-cols-1 md:grid-cols-3 gap-6"><div class="space-y-2"><label for="profile-current-password" class="text-xs font-bold text-text-secondary uppercase tracking-widest ml-1">Senha Atual</label> <div class="relative"><input id="profile-current-password"${attr("type", "password")}${attr("value", currentPassword)} placeholder="Digite sua senha atual" class="w-full bg-bg-primary border border-border-ui rounded-2xl px-5 py-4 pr-12 text-text-primary font-medium focus:outline-none focus:border-brand transition-all shadow-sm"/> <button type="button" class="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-text-secondary hover:text-brand cursor-pointer">${escape_html("Ver")}</button></div></div> <div class="space-y-2"><label for="profile-new-password" class="text-xs font-bold text-text-secondary uppercase tracking-widest ml-1">Nova Senha</label> <div class="relative"><input id="profile-new-password"${attr("type", "password")}${attr("value", newPassword)} minlength="8" placeholder="Mínimo 8 caracteres" class="w-full bg-bg-primary border border-border-ui rounded-2xl px-5 py-4 pr-12 text-text-primary font-medium focus:outline-none focus:border-brand transition-all shadow-sm"/> <button type="button" class="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-text-secondary hover:text-brand cursor-pointer">${escape_html("Ver")}</button></div></div> <div class="space-y-2"><label for="profile-confirm-password" class="text-xs font-bold text-text-secondary uppercase tracking-widest ml-1">Confirmar Nova Senha</label> <input id="profile-confirm-password"${attr("type", "password")}${attr("value", confirmPassword)} minlength="8" placeholder="Repita a nova senha" class="w-full bg-bg-primary border border-border-ui rounded-2xl px-5 py-4 text-text-primary font-medium focus:outline-none focus:border-brand transition-all shadow-sm"/></div></div> <div class="flex justify-end pt-2"><button type="submit"${attr("disabled", changingPassword, true)} class="bg-text-primary text-bg-primary hover:bg-brand hover:text-white px-8 py-3.5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer disabled:opacity-50">${escape_html("Atualizar Senha")}</button></div></form></div>`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
		bind_props($$props, { userData });
	});
}
//#endregion
//#region src/lib/components/activities/ActivityDetails.svelte
function ActivityDetails($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { event, onSubscribe, onBack, showModal = null, isAlreadySubscribed = false } = $$props;
		let isCamping = derived(() => event.activitable_type === "App\\Models\\Camping");
		let availableSectors = derived(() => Array.isArray(event.sector_vacancies) && event.sector_vacancies.length > 0 ? event.sector_vacancies : event.category?.sectors || []);
		let isCamperOpen = derived(() => {
			if (!isCamping() || !event.activitable) return true;
			const now = /* @__PURE__ */ new Date();
			const rawStart = event.activitable.raffle_camper_subscription_start_date || event.activitable.camper_registration_start_date;
			const rawEnd = event.activitable.raffle_camper_subscription_end_date || event.activitable.camper_registration_end_date;
			const camperStart = parseLocalDateStart(rawStart);
			const camperEnd = parseLocalDateEnd(rawEnd);
			return Boolean(camperStart && camperEnd && now >= camperStart && now <= camperEnd);
		});
		let isServoOpen = derived(() => {
			if (!isCamping() || !event.activitable) return false;
			const now = /* @__PURE__ */ new Date();
			const rawStart = event.activitable.raffle_servant_subscription_start_date || event.activitable.servant_registration_start_date;
			const rawEnd = event.activitable.raffle_servant_subscription_end_date || event.activitable.servant_registration_end_date;
			const servantStart = parseLocalDateStart(rawStart);
			const servantEnd = parseLocalDateEnd(rawEnd);
			return Boolean(servantStart && servantEnd && now >= servantStart && now <= servantEnd);
		});
		let isEventOpen = derived(() => {
			if (isCamping()) return true;
			const now = /* @__PURE__ */ new Date();
			const saleStart = parseLocalDateStart(event.activitable?.sale_start_date);
			if (saleStart && now < saleStart) return false;
			const maxVacancies = Number(event.total_vacancies || 0);
			const currentCount = Number(event.pre_registrations_count || 0);
			if (maxVacancies > 0 && currentCount >= maxVacancies) return false;
			return true;
		});
		let validNoticeUrl = derived(() => typeof event.activitable?.notice === "string" && /^https?:\/\//i.test(event.activitable.notice.trim()) ? event.activitable.notice.trim() : "");
		let validTermUrl = derived(() => typeof event.activitable?.term === "string" && /^https?:\/\//i.test(event.activitable.term.trim()) ? event.activitable.term.trim() : "");
		let activeTab = "Campista";
		let eventFee = derived(() => {
			if (isCamping()) return activeTab === "Servo" ? Number(event.activitable?.servant_fee ?? 0) : Number(event.activitable?.camper_fee ?? 0);
			return Number(event.activitable?.ticket_price ?? 0);
		});
		let sector1 = "";
		let sector2 = "";
		let isCoupleSubscription = false;
		let spouseCpf = "";
		let showCoupleCpf = derived(() => event.category?.name === "Acampamento Casais" || event.category?.name === "Acampamento Sênior" && isCoupleSubscription);
		$$renderer.push(`<div class="flex flex-col gap-6"><button class="flex items-center gap-2 text-text-secondary hover:text-brand transition-colors font-bold text-sm uppercase tracking-wider"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"></path></svg> Voltar para lista</button> <div class="bg-bg-secondary border border-border-ui p-8 rounded-[3rem] shadow-xl relative overflow-hidden"><div class="absolute bottom-0 left-0 w-32 h-32 bg-text-primary/5 rounded-tr-full pointer-events-none"></div> <div class="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-6 border-b border-border-ui pb-8"><div class="flex flex-row items-center gap-4 md:gap-6 flex-1"><div class="flex flex-col gap-2 flex-1"><h2 class="text-3xl font-black text-text-primary leading-tight">${escape_html(event.name)}</h2> `);
		if (event.category) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<span class="text-xs font-bold text-text-secondary">${escape_html(event.category.name)}</span>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div></div></div> <div class="space-y-10 relative z-10"><div class="flex flex-col md:flex-row gap-8"><ul class="flex-1 space-y-4"><li class="flex justify-between items-center p-5 bg-bg-primary/50 rounded-2xl border border-border-ui"><span class="text-[10px] text-text-secondary uppercase tracking-widest font-bold">Local</span> <span class="text-text-primary font-black text-sm md:text-base text-right max-w-[60%] leading-tight">${escape_html(event.place || "Não informado")}</span></li> <li class="flex justify-between items-center p-5 bg-bg-primary/50 rounded-2xl border border-border-ui"><span class="text-[10px] text-text-secondary uppercase tracking-widest font-bold">Início</span> <div class="flex items-center gap-3"><span class="text-text-primary font-black text-sm md:text-base">${escape_html(event.start_date ? formatDateBR(event.start_date) : "Não definida")}</span> `);
		if (event.duration_days) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<span class="px-2 py-1 bg-brand/10 text-brand text-[10px] font-black uppercase tracking-widest rounded-lg">${escape_html(event.duration_days)} ${escape_html(event.duration_days > 1 ? "dias" : "dia")}</span>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div></li> `);
		if (!isCamping()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<li class="flex justify-between items-center p-5 bg-bg-primary/50 rounded-2xl border border-border-ui"><span class="text-[10px] text-text-secondary uppercase tracking-widest font-bold">Vagas</span> <span class="text-text-primary font-black text-sm md:text-base">${escape_html(event.total_vacancies || "Ilimitadas")}</span></li>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <li class="flex justify-between items-center p-5 bg-bg-primary/50 rounded-2xl border border-border-ui"><span class="text-[10px] text-text-secondary uppercase tracking-widest font-bold">Valor</span> <span class="text-brand font-black text-lg md:text-xl">${escape_html(formatCurrency(eventFee()))}</span></li> `);
		if (isCamping() && event.activitable) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<li class="flex justify-between items-center p-5 bg-bg-primary/50 rounded-2xl border border-border-ui"><span class="text-[10px] text-text-secondary uppercase tracking-widest font-bold">Idade</span> <span class="text-text-primary font-black text-sm md:text-base">${escape_html(event.activitable.minimal_age)} - ${escape_html(event.activitable.maximal_age)} anos</span></li>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (!isCamping() && event.activitable?.minimal_age) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<li class="flex justify-between items-center p-5 bg-bg-primary/50 rounded-2xl border border-border-ui"><span class="text-[10px] text-text-secondary uppercase tracking-widest font-bold">Idade Mínima</span> <span class="text-text-primary font-black text-sm md:text-base">${escape_html(event.activitable.minimal_age)} anos</span></li>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></ul> `);
		if (event.image) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="w-full md:w-2/5 flex-shrink-0"><div class="w-full h-full min-h-[240px] rounded-3xl overflow-hidden border border-border-ui shadow-lg"><img${attr("src", event.image)}${attr("alt", event.name)} class="w-full h-full object-cover hover:scale-105 transition-transform duration-500"/></div></div>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<div class="w-full md:w-2/5 flex-shrink-0"><div class="w-full h-full min-h-[240px] bg-bg-primary/30 rounded-3xl flex items-center justify-center border border-border-ui border-dashed"><span class="text-text-secondary text-[10px] uppercase font-bold tracking-widest opacity-50">Sem Imagem</span></div></div>`);
		}
		$$renderer.push(`<!--]--></div> `);
		if (isCamping()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="pt-8 border-t border-border-ui space-y-6"><div class="flex gap-4 border-b border-border-ui"><button${attr_class(`pb-3 text-sm font-bold uppercase tracking-wider transition-colors border-b-2 ${stringify(activeTab === "Campista" ? "border-brand text-brand" : "border-transparent text-text-secondary hover:text-text-primary")}`)}>Campista</button> <button${attr_class(`pb-3 text-sm font-bold uppercase tracking-wider transition-colors border-b-2 ${stringify(activeTab === "Servo" ? "border-brand text-brand" : "border-transparent text-text-secondary hover:text-text-primary")}`)}>Servo</button></div> `);
			if (activeTab === "Campista") {
				$$renderer.push("<!--[0-->");
				if (!isCamperOpen()) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<div class="p-4 bg-error/10 border border-error/20 text-error rounded-xl text-sm font-bold">As inscrições para Campista estão fechadas no momento.</div>`);
				} else {
					$$renderer.push("<!--[-1-->");
					$$renderer.push(`<div class="p-4 bg-brand/10 border border-brand/20 text-brand rounded-xl text-sm font-bold">Inscrições abertas para Campista!</div>`);
				}
				$$renderer.push(`<!--]-->`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (activeTab === "Servo") {
				$$renderer.push("<!--[0-->");
				if (!isServoOpen()) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<div class="p-4 bg-error/10 border border-error/20 text-error rounded-xl text-sm font-bold">As inscrições para Servo estão fechadas no momento.</div>`);
				} else {
					$$renderer.push("<!--[-1-->");
					if (availableSectors().length > 0) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<div class="space-y-4"><h3 class="text-sm font-bold uppercase tracking-wider text-text-secondary">Preferência de Setor</h3> <div class="flex flex-col md:flex-row gap-4"><div class="flex-1"><label for="sector1" class="block text-xs font-bold text-text-secondary mb-1 uppercase tracking-wider">Opção 1 de Setor <span class="text-brand">*</span></label> `);
						$$renderer.select({
							id: "sector1",
							value: sector1,
							required: true,
							class: "w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-sm text-text-primary focus:outline-none focus:border-brand transition-colors"
						}, ($$renderer) => {
							$$renderer.option({ value: "" }, ($$renderer) => {
								$$renderer.push(`Selecione...`);
							});
							$$renderer.push(`<!--[-->`);
							const each_array = ensure_array_like(availableSectors());
							for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
								let sector = each_array[$$index];
								$$renderer.option({ value: sector.id ?? sector.sector_id }, ($$renderer) => {
									$$renderer.push(`${escape_html(sector.name)}`);
								});
							}
							$$renderer.push(`<!--]-->`);
						});
						$$renderer.push(`</div> <div class="flex-1"><label for="sector2" class="block text-xs font-bold text-text-secondary mb-1 uppercase tracking-wider">Opção 2 de Setor <span class="text-brand">*</span></label> `);
						$$renderer.select({
							id: "sector2",
							value: sector2,
							required: true,
							class: "w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-sm text-text-primary focus:outline-none focus:border-brand transition-colors"
						}, ($$renderer) => {
							$$renderer.option({ value: "" }, ($$renderer) => {
								$$renderer.push(`Selecione...`);
							});
							$$renderer.push(`<!--[-->`);
							const each_array_1 = ensure_array_like(availableSectors());
							for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
								let sector = each_array_1[$$index_1];
								$$renderer.option({ value: sector.id ?? sector.sector_id }, ($$renderer) => {
									$$renderer.push(`${escape_html(sector.name)}`);
								});
							}
							$$renderer.push(`<!--]-->`);
						});
						$$renderer.push(`</div></div></div>`);
					} else {
						$$renderer.push("<!--[-1-->");
						$$renderer.push(`<div class="p-4 bg-amber-500/10 border border-amber-500/25 text-amber-600 rounded-xl text-sm font-bold">Nenhum setor foi vinculado a esta categoria ainda.</div>`);
					}
					$$renderer.push(`<!--]-->`);
				}
				$$renderer.push(`<!--]-->`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (activeTab === "Campista" && (event.category?.name === "Acampamento Sênior" || event.category?.name === "Acampamento Casais")) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="pt-8 border-t border-border-ui space-y-4">`);
			if (event.category?.name === "Acampamento Sênior") {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<label class="flex items-center gap-3 cursor-pointer"><input type="checkbox"${attr("checked", isCoupleSubscription, true)} class="w-5 h-5 rounded border-border-ui text-brand focus:ring-brand"/> <span class="text-sm font-bold text-text-primary uppercase tracking-wider">Inscrição como casal</span></label>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (showCoupleCpf()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="mt-4"><h3 class="text-sm font-bold uppercase tracking-wider text-text-secondary mb-4">Dados do Cônjuge</h3> <div class="flex flex-col md:flex-row gap-4"><div class="flex-1"><label for="spouseCpf" class="block text-xs font-bold text-text-secondary mb-1 uppercase tracking-wider">CPF do Cônjuge <span class="text-brand">*</span></label> <input id="spouseCpf" type="text" placeholder="000.000.000-00"${attr("value", spouseCpf)} maxlength="14" required="" class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-sm text-text-primary focus:outline-none focus:border-brand transition-colors"/></div></div></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <div class="pt-8 flex flex-col md:flex-row justify-between items-center gap-6 border-t border-border-ui"><div class="flex flex-row flex-wrap gap-4 w-full md:w-auto">`);
		if (validNoticeUrl()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<a${attr("href", validNoticeUrl())} target="_blank" rel="noopener noreferrer" class="flex-1 md:flex-none text-center px-6 py-4 bg-bg-primary border border-border-ui text-text-primary rounded-xl text-[10px] md:text-xs font-black uppercase tracking-widest hover:bg-text-primary hover:text-bg-primary transition-all shadow-sm">Edital</a>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (validTermUrl()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<a${attr("href", validTermUrl())} target="_blank" rel="noopener noreferrer" class="flex-1 md:flex-none text-center px-6 py-4 bg-bg-primary border border-border-ui text-text-primary rounded-xl text-[10px] md:text-xs font-black uppercase tracking-widest hover:bg-text-primary hover:text-bg-primary transition-all shadow-sm">Termos</a>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> <button${attr("disabled", isAlreadySubscribed || Boolean(event.deleted_at) || isCamping() && activeTab === "Servo" && (!isServoOpen() || availableSectors().length < 2) || isCamping() && activeTab === "Campista" && !isCamperOpen() || !isCamping() && !isEventOpen(), true)} class="w-full md:w-auto px-10 py-5 bg-brand text-white rounded-2xl font-black uppercase tracking-widest hover:-translate-y-1 hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:brightness-100 cursor-pointer">`);
		if (isAlreadySubscribed) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`Você já está inscrito`);
		} else if (event.deleted_at) {
			$$renderer.push("<!--[1-->");
			$$renderer.push(`Atividade Desabilitada`);
		} else if (!isCamping() && !isEventOpen()) {
			$$renderer.push("<!--[2-->");
			$$renderer.push(`Inscrições Indisponíveis`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`Se Inscrever`);
		}
		$$renderer.push(`<!--]--></button></div></div></div></div>`);
	});
}
//#endregion
//#region src/lib/components/activities/ActivityForm.svelte
function ActivityForm($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { event = null, onCancel, onDelete, token, onSaveSuccess } = $$props;
		let loading = false;
		let activityType = "App\\Models\\Camping";
		/** @type {any[]} */
		let categories = [];
		let formData = {
			name: "",
			place: "",
			start_date: "",
			duration_days: 1,
			total_vacancies: 0,
			image: "",
			category_id: ""
		};
		let eventData = {
			minimal_age: 0,
			ticket_price: 0,
			sale_start_date: "",
			payment_link: ""
		};
		let campingData = {
			notice: "",
			term: "",
			camper_fee: 0,
			servant_fee: 0,
			planned_man_vacancies: 0,
			planned_woman_vacancies: 0,
			planned_couple_vacancies: 0,
			raffle_camper_subscription_start_date: "",
			raffle_camper_subscription_end_date: "",
			raffle_camper_date: "",
			raffle_servant_subscription_start_date: "",
			raffle_servant_subscription_end_date: "",
			raffle_servant_date: "",
			camper_registration_start_date: "",
			camper_registration_end_date: "",
			camper_payment_link: "",
			camper_payment_date: "",
			servant_registration_start_date: "",
			servant_registration_end_date: "",
			servant_payment_link: "",
			servant_payment_date: ""
		};
		/** @type {any[]} */
		let sectorVacancies = [];
		derived(() => categories.filter((c) => c.type === "Acampamento"));
		let isPaidEvent = derived(() => Number(eventData.ticket_price) > 0);
		let isUnlimitedVacancies = derived(() => Number(formData.total_vacancies) <= 0);
		let modalState = {
			isOpen: false,
			type: "error",
			title: "",
			message: "",
			onConfirm: null
		};
		function closeModal() {
			modalState.isOpen = false;
		}
		/** @type {{ key: keyof typeof campingData, label: string, errorTitle: string, required: boolean }[]} */
		const CAMPER_DATE_HIERARCHY = [
			{
				key: "raffle_camper_subscription_start_date",
				label: "Início Inscrição (Sorteio)",
				errorTitle: "Início da Inscrição Inválido (Campistas)",
				required: true
			},
			{
				key: "raffle_camper_subscription_end_date",
				label: "Fim Inscrição (Sorteio)",
				errorTitle: "Fim da Inscrição Inválido (Campistas)",
				required: true
			},
			{
				key: "raffle_camper_date",
				label: "Data do Sorteio",
				errorTitle: "Data do Sorteio Inválida (Campistas)",
				required: true
			},
			{
				key: "camper_registration_start_date",
				label: "Início Registro (Geral)",
				errorTitle: "Início do Registro Inválido (Campistas)",
				required: true
			},
			{
				key: "camper_registration_end_date",
				label: "Fim Registro (Geral)",
				errorTitle: "Fim do Registro Inválido (Campistas)",
				required: true
			},
			{
				key: "camper_payment_date",
				label: "Data Limite de Pgto",
				errorTitle: "Data Limite de Pagamento Inválida (Campistas)",
				required: false
			}
		];
		/** @type {{ key: keyof typeof campingData, label: string, errorTitle: string, required: boolean }[]} */
		const SERVANT_DATE_HIERARCHY = [
			{
				key: "raffle_servant_subscription_start_date",
				label: "Início Inscrição (Sorteio)",
				errorTitle: "Início da Inscrição Inválido (Servos)",
				required: true
			},
			{
				key: "raffle_servant_subscription_end_date",
				label: "Fim Inscrição (Sorteio)",
				errorTitle: "Fim da Inscrição Inválido (Servos)",
				required: true
			},
			{
				key: "raffle_servant_date",
				label: "Data do Sorteio",
				errorTitle: "Data do Sorteio Inválida (Servos)",
				required: true
			},
			{
				key: "servant_registration_start_date",
				label: "Início Registro (Geral)",
				errorTitle: "Início do Registro Inválido (Servos)",
				required: true
			},
			{
				key: "servant_registration_end_date",
				label: "Fim Registro (Geral)",
				errorTitle: "Fim do Registro Inválido (Servos)",
				required: true
			},
			{
				key: "servant_payment_date",
				label: "Data Limite de Pgto",
				errorTitle: "Data Limite de Pagamento Inválida (Servos)",
				required: false
			}
		];
		/** @param {any} value */
		function isValidDateStr(value) {
			if (typeof value !== "string") return false;
			const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
			if (!match) return false;
			return Number(match[1]) >= 1e3;
		}
		/** @param {string} isoDate */
		function formatDateBR(isoDate) {
			if (!isoDate) return "";
			const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
			if (!match) return isoDate;
			return `${match[3]}/${match[2]}/${match[1]}`;
		}
		/** @param {any} value */
		function isEmptyNumber(value) {
			return value === "" || value === null || value === void 0 || Number.isNaN(Number(value));
		}
		/** @param {any} value */
		function isNegativeNumber(value) {
			return !isEmptyNumber(value) && Number(value) < 0;
		}
		/**
		* Retorna a data mínima (YYYY-MM-DD) permitida para o campo com base nas datas mais altas já preenchidas.
		* @param {{ key: keyof typeof campingData, label: string, errorTitle: string, required: boolean }[]} hierarchy
		* @param {number} fieldIndex
		*/
		function getMinDateForField(hierarchy, fieldIndex) {
			let minDate = "";
			for (let i = 0; i < fieldIndex; i++) {
				const val = String(campingData[hierarchy[i].key] || "");
				if (isValidDateStr(val) && (!minDate || val > minDate)) minDate = val;
			}
			return minDate || void 0;
		}
		/**
		* Verifica se a data no índice informado é anterior a alguma data mais alta na hierarquia.
		* @param {string} groupLabel
		* @param {{ key: keyof typeof campingData, label: string, errorTitle: string, required: boolean }[]} hierarchy
		* @param {number} targetIndex
		*/
		function getDateFieldViolation(groupLabel, hierarchy, targetIndex) {
			const lowerItem = hierarchy[targetIndex];
			const lowerVal = String(campingData[lowerItem.key] || "");
			if (!isValidDateStr(lowerVal)) return null;
			/** @type {{ label: string, value: string } | null} */
			let violatedHigher = null;
			for (let i = 0; i < targetIndex; i++) {
				const higherItem = hierarchy[i];
				const higherVal = String(campingData[higherItem.key] || "");
				if (!isValidDateStr(higherVal)) continue;
				if (lowerVal < higherVal) {
					if (!violatedHigher || higherVal >= violatedHigher.value) violatedHigher = {
						label: higherItem.label,
						value: higherVal
					};
				}
			}
			if (!violatedHigher) return null;
			return {
				title: lowerItem.errorTitle,
				message: `Em ${groupLabel}, a data "${lowerItem.label}" (${formatDateBR(lowerVal)}) não pode ser anterior à data "${violatedHigher.label}" (${formatDateBR(violatedHigher.value)}).`
			};
		}
		/**
		* Indica se um campo de data específico está atualmente em conflito com a hierarquia.
		* @param {{ key: keyof typeof campingData, label: string, errorTitle: string, required: boolean }[]} hierarchy
		* @param {number} targetIndex
		*/
		function isDateFieldInvalid(hierarchy, targetIndex) {
			return getDateFieldViolation("", hierarchy, targetIndex) !== null;
		}
		$$renderer.push(`<div><h2 class="text-3xl font-black mb-6">${escape_html(event ? "Editar Atividade" : "Criar Atividade")}</h2> <div class="bg-bg-secondary p-8 rounded-[3rem] shadow-xl border border-border-ui relative">`);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <form novalidate="" class="space-y-12"><section><h3 class="text-l font-black text-brand uppercase tracking-widest mb-6">1. Tipo de Atividade</h3> <div class="flex gap-4"><label class="flex-1 cursor-pointer"><input type="radio"${attr("checked", activityType === "App\\Models\\Camping", true)} value="App\\Models\\Camping" class="hidden peer"${attr("disabled", !!event, true)}/> <div class="p-4 rounded-2xl border-2 border-border-ui bg-bg-primary text-center peer-checked:border-brand peer-checked:bg-brand/5 transition-all"><span class="font-bold text-text-primary">Acampamento</span></div></label> <label class="flex-1 cursor-pointer"><input type="radio"${attr("checked", activityType === "App\\Models\\Event", true)} value="App\\Models\\Event" class="hidden peer"${attr("disabled", !!event, true)}/> <div class="p-4 rounded-2xl border-2 border-border-ui bg-bg-primary text-center peer-checked:border-brand peer-checked:bg-brand/5 transition-all"><span class="font-bold text-text-primary">Evento</span></div></label></div></section> <section><h3 class="text-l font-black text-brand uppercase tracking-widest mb-6">2. Informações Gerais</h3> <div class="grid grid-cols-1 md:grid-cols-2 gap-6"><div><label for="act-name" class="block text-[10px] uppercase font-bold text-text-secondary mb-2">Nome da Atividade *</label> <input id="act-name" type="text"${attr("value", formData.name)} required="" class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none transition-all"/></div> <div><label for="act-place" class="block text-[10px] uppercase font-bold text-text-secondary mb-2">Local *</label> <input id="act-place" type="text"${attr("value", formData.place)} required="" class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none transition-all"/></div> <div><label for="act-start-date" class="block text-[10px] uppercase font-bold text-text-secondary mb-2">Data de Início *</label> <input id="act-start-date" type="date"${attr("value", formData.start_date)} required="" class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none transition-all"/></div> <div><label for="act-duration-days" class="block text-[10px] uppercase font-bold text-text-secondary mb-2">Duração (Dias) *</label> <input id="act-duration-days" type="number"${attr("value", formData.duration_days)} required="" min="1" class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none transition-all"/></div> <div><label for="act-image" class="block text-[10px] uppercase font-bold text-text-secondary mb-2">URL da Imagem</label> <input id="act-image" type="text"${attr("value", formData.image)} class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none transition-all" placeholder="Link ou path da Imagem"/></div> `);
		if (activityType === "App\\Models\\Camping") {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div><label for="act-category" class="block text-[10px] uppercase font-bold text-text-secondary mb-2">Categoria *</label> `);
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-secondary animate-pulse">Carregando categorias...</div>`);
			$$renderer.push(`<!--]--></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div></section> <section><h3 class="text-l font-black text-brand uppercase tracking-widest mb-6">3. Configurações Específicas</h3> `);
		if (activityType === "App\\Models\\Event") {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="grid grid-cols-1 md:grid-cols-2 gap-6 bg-bg-primary/50 p-6 rounded-3xl border border-border-ui"><div><label for="evt-minimal-age" class="block text-[10px] uppercase font-bold text-text-secondary mb-2">Idade Mínima</label> <input id="evt-minimal-age" type="number"${attr("value", eventData.minimal_age)} required="" min="0" class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none"/></div> <div><label for="evt-ticket-price" class="block text-[10px] uppercase font-bold text-text-secondary mb-2">Preço do Ingresso (R$)</label> <input id="evt-ticket-price" type="number"${attr("value", eventData.ticket_price)} required="" min="0"${attr_class(`w-full bg-bg-primary border rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none ${stringify(isNegativeNumber(eventData.ticket_price) ? "border-red-500" : "border-border-ui")}`)}/> `);
			if (isNegativeNumber(eventData.ticket_price)) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<span class="text-[10px] text-red-500 font-bold mt-1 block">O valor não pode ser menor que R$ 0,00.</span>`);
			} else if (isPaidEvent()) {
				$$renderer.push("<!--[1-->");
				$$renderer.push(`<span class="text-[10px] text-brand font-bold mt-1 block">Evento Pago</span>`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<span class="text-[10px] text-green-500 font-bold mt-1 block">Evento Gratuito</span>`);
			}
			$$renderer.push(`<!--]--></div> <div><label for="evt-sale-start" class="block text-[10px] uppercase font-bold text-text-secondary mb-2">Início das Vendas</label> <input id="evt-sale-start" type="date"${attr("value", eventData.sale_start_date)} required="" class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none"/></div> <div><label for="evt-payment-link" class="block text-[10px] uppercase font-bold text-text-secondary mb-2">Link de Pagamento</label> <input id="evt-payment-link" type="text"${attr("value", eventData.payment_link)} class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none"/></div> <div><label for="evt-total-vacancies" class="block text-[10px] uppercase font-bold text-text-secondary mb-2">Total de Vagas</label> <input id="evt-total-vacancies" type="number"${attr("value", formData.total_vacancies)} min="0" class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none"/> `);
			if (isUnlimitedVacancies()) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<span class="text-[10px] text-text-secondary font-bold mt-1 block">0 = Vagas ilimitadas</span>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div></div>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<div class="bg-bg-primary/50 p-6 rounded-3xl border border-border-ui space-y-8"><div><p class="text-[10px] font-black text-brand uppercase tracking-widest mb-4">Geral</p> <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6"><div><label for="camp-notice" class="block text-[10px] uppercase font-bold text-text-secondary mb-2">Link do Edital</label> <input id="camp-notice" type="text"${attr("value", campingData.notice)} class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none"/></div> <div><label for="camp-term" class="block text-[10px] uppercase font-bold text-text-secondary mb-2">Link dos Termos</label> <input id="camp-term" type="text"${attr("value", campingData.term)} class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none"/></div></div> <div><p class="block text-[10px] font-bold text-text-secondary mb-2 uppercase tracking-widest">Vagas Planejadas</p> <div class="grid grid-cols-1 md:grid-cols-3 gap-4"><div><label for="camp-man-vacancies" class="block text-[10px] font-bold text-text-secondary mb-2">Homem</label> <input id="camp-man-vacancies" type="number"${attr("value", campingData.planned_man_vacancies)} required="" min="0" class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none"/></div> <div><label for="camp-woman-vacancies" class="block text-[10px] font-bold text-text-secondary mb-2">Mulher</label> <input id="camp-woman-vacancies" type="number"${attr("value", campingData.planned_woman_vacancies)} required="" min="0" class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none"/></div> <div><label for="camp-couple-vacancies" class="block text-[10px] font-bold text-text-secondary mb-2">Casal</label> <input id="camp-couple-vacancies" type="number"${attr("value", campingData.planned_couple_vacancies)} required="" min="0" class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none"/></div></div> <p class="text-[10px] text-text-secondary font-bold mt-2">As vagas de sorteio serão preenchidas
                                    automaticamente com os mesmos valores.</p></div></div> <div class="grid grid-cols-1 xl:grid-cols-2 gap-8 border-t border-border-ui pt-8"><div class="bg-bg-secondary p-6 rounded-2xl border border-border-ui"><p class="text-xs font-black text-brand uppercase tracking-widest mb-6">Campistas</p> <div class="space-y-4"><div><label for="camp-camper-fee" class="block text-[10px] uppercase font-bold text-text-secondary mb-2">Taxa de Inscrição (R$)</label> <input id="camp-camper-fee" type="number"${attr("value", campingData.camper_fee)} required="" min="0" step="0.01"${attr_class(`w-full bg-bg-primary border rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none ${stringify(isNegativeNumber(campingData.camper_fee) ? "border-red-500" : "border-border-ui")}`)}/> `);
			if (isNegativeNumber(campingData.camper_fee)) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<span class="text-[10px] text-red-500 font-bold mt-1 block">O valor não pode ser menor que
                                                R$ 0,00.</span>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div> <div class="grid grid-cols-2 gap-4 pt-2"><div><label for="camp-raffle-camper-start" class="block text-[10px] font-bold text-text-secondary mb-2">Início Inscrição (Sorteio)</label> <input id="camp-raffle-camper-start" type="date"${attr("value", campingData.raffle_camper_subscription_start_date)} required="" class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none"/></div> <div><label for="camp-raffle-camper-end" class="block text-[10px] font-bold text-text-secondary mb-2">Fim Inscrição (Sorteio)</label> <input id="camp-raffle-camper-end" type="date"${attr("value", campingData.raffle_camper_subscription_end_date)}${attr("min", getMinDateForField(CAMPER_DATE_HIERARCHY, 1))} required=""${attr_class(`w-full bg-bg-primary border rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none ${stringify(isDateFieldInvalid(CAMPER_DATE_HIERARCHY, 1) ? "border-red-500" : "border-border-ui")}`)}/></div> <div class="col-span-2"><label for="camp-raffle-camper-date" class="block text-[10px] font-bold text-text-secondary mb-2">Data do Sorteio</label> <input id="camp-raffle-camper-date" type="date"${attr("value", campingData.raffle_camper_date)}${attr("min", getMinDateForField(CAMPER_DATE_HIERARCHY, 2))} required=""${attr_class(`w-full bg-bg-primary border rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none ${stringify(isDateFieldInvalid(CAMPER_DATE_HIERARCHY, 2) ? "border-red-500" : "border-border-ui")}`)}/></div></div> <div class="grid grid-cols-2 gap-4 pt-4 mt-2 border-t border-border-ui"><div><label for="camp-camper-reg-start" class="block text-[10px] font-bold text-text-secondary mb-2">Início Registro (Geral)</label> <input id="camp-camper-reg-start" type="date"${attr("value", campingData.camper_registration_start_date)}${attr("min", getMinDateForField(CAMPER_DATE_HIERARCHY, 3))} required=""${attr_class(`w-full bg-bg-primary border rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none ${stringify(isDateFieldInvalid(CAMPER_DATE_HIERARCHY, 3) ? "border-red-500" : "border-border-ui")}`)}/></div> <div><label for="camp-camper-reg-end" class="block text-[10px] font-bold text-text-secondary mb-2">Fim Registro (Geral)</label> <input id="camp-camper-reg-end" type="date"${attr("value", campingData.camper_registration_end_date)}${attr("min", getMinDateForField(CAMPER_DATE_HIERARCHY, 4))} required=""${attr_class(`w-full bg-bg-primary border rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none ${stringify(isDateFieldInvalid(CAMPER_DATE_HIERARCHY, 4) ? "border-red-500" : "border-border-ui")}`)}/></div> <div class="col-span-2"><label for="camp-camper-pay-link" class="block text-[10px] font-bold text-text-secondary mb-2">Link de Pagamento</label> <input id="camp-camper-pay-link" type="text"${attr("value", campingData.camper_payment_link)} class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary"/></div> <div class="col-span-2"><label for="camp-camper-pay-date" class="block text-[10px] font-bold text-text-secondary mb-2">Data Limite de Pgto</label> <input id="camp-camper-pay-date" type="date"${attr("value", campingData.camper_payment_date)}${attr("min", getMinDateForField(CAMPER_DATE_HIERARCHY, 5))}${attr_class(`w-full bg-bg-primary border rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none ${stringify(isDateFieldInvalid(CAMPER_DATE_HIERARCHY, 5) ? "border-red-500" : "border-border-ui")}`)}/></div></div></div></div> <div class="bg-bg-secondary p-6 rounded-2xl border border-border-ui"><p class="text-xs font-black text-brand uppercase tracking-widest mb-6">Servos</p> <div class="space-y-4"><div><label for="camp-servant-fee" class="block text-[10px] uppercase font-bold text-text-secondary mb-2">Taxa de Inscrição (R$)</label> <input id="camp-servant-fee" type="number"${attr("value", campingData.servant_fee)} required="" min="0" step="0.01"${attr_class(`w-full bg-bg-primary border rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none ${stringify(isNegativeNumber(campingData.servant_fee) ? "border-red-500" : "border-border-ui")}`)}/> `);
			if (isNegativeNumber(campingData.servant_fee)) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<span class="text-[10px] text-red-500 font-bold mt-1 block">O valor não pode ser menor que
                                                R$ 0,00.</span>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div> <div class="grid grid-cols-2 gap-4 pt-2"><div><label for="camp-raffle-servant-start" class="block text-[10px] font-bold text-text-secondary mb-2">Início Inscrição (Sorteio)</label> <input id="camp-raffle-servant-start" type="date"${attr("value", campingData.raffle_servant_subscription_start_date)} required="" class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none"/></div> <div><label for="camp-raffle-servant-end" class="block text-[10px] font-bold text-text-secondary mb-2">Fim Inscrição (Sorteio)</label> <input id="camp-raffle-servant-end" type="date"${attr("value", campingData.raffle_servant_subscription_end_date)}${attr("min", getMinDateForField(SERVANT_DATE_HIERARCHY, 1))} required=""${attr_class(`w-full bg-bg-primary border rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none ${stringify(isDateFieldInvalid(SERVANT_DATE_HIERARCHY, 1) ? "border-red-500" : "border-border-ui")}`)}/></div> <div class="col-span-2"><label for="camp-raffle-servant-date" class="block text-[10px] font-bold text-text-secondary mb-2">Data do Sorteio</label> <input id="camp-raffle-servant-date" type="date"${attr("value", campingData.raffle_servant_date)}${attr("min", getMinDateForField(SERVANT_DATE_HIERARCHY, 2))} required=""${attr_class(`w-full bg-bg-primary border rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none ${stringify(isDateFieldInvalid(SERVANT_DATE_HIERARCHY, 2) ? "border-red-500" : "border-border-ui")}`)}/></div></div> <div class="grid grid-cols-2 gap-4 pt-4 mt-2 border-t border-border-ui"><div><label for="camp-servant-reg-start" class="block text-[10px] font-bold text-text-secondary mb-2">Início Registro (Geral)</label> <input id="camp-servant-reg-start" type="date"${attr("value", campingData.servant_registration_start_date)}${attr("min", getMinDateForField(SERVANT_DATE_HIERARCHY, 3))} required=""${attr_class(`w-full bg-bg-primary border rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none ${stringify(isDateFieldInvalid(SERVANT_DATE_HIERARCHY, 3) ? "border-red-500" : "border-border-ui")}`)}/></div> <div><label for="camp-servant-reg-end" class="block text-[10px] font-bold text-text-secondary mb-2">Fim Registro (Geral)</label> <input id="camp-servant-reg-end" type="date"${attr("value", campingData.servant_registration_end_date)}${attr("min", getMinDateForField(SERVANT_DATE_HIERARCHY, 4))} required=""${attr_class(`w-full bg-bg-primary border rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none ${stringify(isDateFieldInvalid(SERVANT_DATE_HIERARCHY, 4) ? "border-red-500" : "border-border-ui")}`)}/></div> <div class="col-span-2"><label for="camp-servant-pay-link" class="block text-[10px] font-bold text-text-secondary mb-2">Link de Pagamento</label> <input id="camp-servant-pay-link" type="text"${attr("value", campingData.servant_payment_link)} class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary"/></div> <div class="col-span-2"><label for="camp-servant-pay-date" class="block text-[10px] font-bold text-text-secondary mb-2">Data Limite de Pgto</label> <input id="camp-servant-pay-date" type="date"${attr("value", campingData.servant_payment_date)}${attr("min", getMinDateForField(SERVANT_DATE_HIERARCHY, 5))}${attr_class(`w-full bg-bg-primary border rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none ${stringify(isDateFieldInvalid(SERVANT_DATE_HIERARCHY, 5) ? "border-red-500" : "border-border-ui")}`)}/></div></div> `);
			if (sectorVacancies.length > 0) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="pt-4 mt-2 border-t border-border-ui"><p class="text-xs font-bold text-text-secondary uppercase tracking-widest mb-4">Vagas por Setor</p> <div class="grid grid-cols-2 gap-4"><!--[-->`);
				const each_array_1 = ensure_array_like(sectorVacancies);
				for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
					let sv = each_array_1[$$index_1];
					$$renderer.push(`<div><label${attr("for", `sector-vac-${stringify(sv.sector_id ?? sv.id ?? sv.name)}`)} class="block text-[10px] font-bold text-text-secondary mb-2">${escape_html(sv.name)}</label> <input${attr("id", `sector-vac-${stringify(sv.sector_id ?? sv.id ?? sv.name)}`)} type="number"${attr("value", sv.base_vacancies)} min="0" class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none"/></div>`);
				}
				$$renderer.push(`<!--]--></div> <p class="text-[10px] text-text-secondary mt-2">O número de vagas preenchido no
                                                sorteio usará esses mesmos
                                                valores.</p></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div></div></div></div>`);
		}
		$$renderer.push(`<!--]--></section> <div class="pt-8 border-t border-border-ui flex justify-between items-center gap-4"><div>`);
		if (event) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<button type="button" class="px-6 py-4 rounded-xl text-sm font-bold text-red-500 hover:bg-red-500 hover:text-white border border-red-500/20 hover:border-red-500 transition-all">Excluir Atividade</button>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> <div class="flex gap-4"><button type="button" class="px-6 py-4 rounded-xl text-sm font-bold text-text-secondary hover:bg-bg-primary border border-border-ui transition-all">Cancelar</button> <button type="submit"${attr("disabled", loading, true)} class="px-8 py-4 bg-brand text-white rounded-xl text-sm font-black uppercase tracking-widest hover:brightness-110 transition-all disabled:opacity-50 flex items-center gap-3">${escape_html("Salvar Atividade")}</button></div></div></form></div></div> `);
		Modal($$renderer, {
			modalState,
			closeModal
		});
		$$renderer.push(`<!---->`);
	});
}
//#endregion
//#region src/lib/components/admin/UsersList.svelte
function UsersList($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { token, isAdmin = false } = $$props;
		derived(() => isAdmin || store_get($$store_subs ??= {}, "$authUser", user)?.is_admin === true);
		let searchQuery = "";
		let userSubscriptions = [];
		let subSearchQuery = "";
		let modalState = {
			isOpen: false,
			type: "error",
			message: "",
			onConfirm: null
		};
		function closeModal() {
			modalState.isOpen = false;
		}
		derived(() => userSubscriptions.filter((s) => s.event?.name && s.event.name.toLowerCase().includes(subSearchQuery.toLowerCase()) || s.subscription_type && s.subscription_type.toLowerCase().includes(subSearchQuery.toLowerCase())));
		$$renderer.push(`<div class="space-y-8 animate-fade-in">`);
		$$renderer.push("<!--[0-->");
		$$renderer.push(`<div><h2 class="text-3xl font-black mb-6">Usuários Cadastrados</h2> <div class="mb-6 flex gap-4 items-center"><input type="text"${attr("value", searchQuery)} placeholder="Pesquisar por nome, email ou CPF..." class="w-full bg-bg-secondary border-2 border-border-ui text-text-primary p-4 rounded-2xl focus:border-brand transition-all outline-none"/> <button class="px-8 py-4 bg-brand text-white rounded-2xl font-bold hover:brightness-110 transition-all shrink-0">Buscar</button></div> `);
		$$renderer.push("<!--[0-->");
		$$renderer.push(`<div class="flex flex-col items-center justify-center py-20 text-text-secondary"><div class="w-10 h-10 border-[3px] border-brand border-t-transparent rounded-full animate-spin mb-4"></div> <p class="animate-pulse">Carregando usuários...</p></div>`);
		$$renderer.push(`<!--]--></div>`);
		$$renderer.push(`<!--]--></div> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		Modal($$renderer, {
			modalState,
			closeModal
		});
		$$renderer.push(`<!---->`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
//#endregion
//#region src/lib/components/activities/ActivitiesList.svelte
function ActivitiesList($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { events = [], isAdmin = false, fetchEvents, openEventForm, openEventDetails, onRestoreEvent = null, subscribedActivityIds = [], currentPage = 1, totalPages = 1, showDisabledEvents = false } = $$props;
		let eventSearchQuery = "";
		let showPastEvents = false;
		let typeFilter = "all";
		/** @param {any} activity */
		function isRegistrationPassed(activity) {
			if (!activity) return false;
			const now = /* @__PURE__ */ new Date();
			if (activity.start_date) {
				const startEnd = parseLocalDateEnd(activity.start_date);
				if (startEnd) {
					const duration = Math.max(1, Number(activity.duration_days) || 1);
					const activityEnd = new Date(startEnd);
					activityEnd.setDate(activityEnd.getDate() + duration - 1);
					if (activityEnd < now) return true;
				}
			}
			if (activity.activitable_type === "App\\Models\\Camping" && activity.activitable) {
				/** @type {number[]} */
				const endDates = [];
				const rawCamperEnd = activity.activitable.raffle_camper_subscription_end_date || activity.activitable.camper_registration_end_date;
				const rawServantEnd = activity.activitable.raffle_servant_subscription_end_date || activity.activitable.servant_registration_end_date;
				const camperEnd = parseLocalDateEnd(rawCamperEnd);
				if (camperEnd) endDates.push(camperEnd.getTime());
				const servantEnd = parseLocalDateEnd(rawServantEnd);
				if (servantEnd) endDates.push(servantEnd.getTime());
				if (endDates.length > 0) {
					if (new Date(Math.max(...endDates)) < now) return true;
				}
			}
			return false;
		}
		let filteredEvents = derived(() => events.filter((e) => {
			if (!(e.name && e.name.toLowerCase().includes(eventSearchQuery.toLowerCase()))) return false;
			if (typeFilter === "camping" && e.activitable_type !== "App\\Models\\Camping") return false;
			if (typeFilter === "event" && e.activitable_type !== "App\\Models\\Event") return false;
			if (isAdmin && showDisabledEvents) return true;
			const isPassed = isRegistrationPassed(e);
			if (isAdmin) return !isPassed;
			else return !isPassed;
		}));
		$$renderer.push(`<div class="mb-6"><h2 class="text-3xl font-black mb-6">Atividades Disponíveis</h2> <input type="text"${attr("value", eventSearchQuery)} placeholder="Pesquisar por nome da atividade..." class="w-full bg-bg-secondary border-2 border-border-ui text-text-primary p-4 rounded-2xl focus:border-brand transition-all outline-none"/> <div class="mt-4 flex flex-wrap items-center gap-4"><div class="flex gap-2"><button${attr_class(`px-4 py-2 rounded-xl text-xs font-bold transition-all ${stringify(typeFilter === "all" ? "bg-brand text-white" : "bg-bg-secondary border border-border-ui text-text-secondary hover:text-text-primary")}`)}>Todos</button> <button${attr_class(`px-4 py-2 rounded-xl text-xs font-bold transition-all ${stringify(typeFilter === "camping" ? "bg-brand text-white" : "bg-bg-secondary border border-border-ui text-text-secondary hover:text-text-primary")}`)}>Acampamentos</button> <button${attr_class(`px-4 py-2 rounded-xl text-xs font-bold transition-all ${stringify(typeFilter === "event" ? "bg-brand text-white" : "bg-bg-secondary border border-border-ui text-text-secondary hover:text-text-primary")}`)}>Eventos</button></div> `);
		if (isAdmin) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<label${attr_class(`flex items-center gap-3 cursor-pointer group ${stringify(showDisabledEvents ? "opacity-50" : "")}`)}><div class="relative"><input type="checkbox"${attr("checked", showPastEvents, true)}${attr("disabled", showDisabledEvents, true)} class="sr-only"/> <div${attr_class(`w-10 h-6 border-2 rounded-full transition-colors ${stringify("bg-bg-secondary border-border-ui group-hover:border-brand")}`)}></div> <div${attr_class(`absolute top-1 left-1 w-4 h-4 rounded-full transition-transform duration-300 ${stringify("bg-text-secondary")}`)}></div></div> <span class="text-sm font-bold text-text-secondary group-hover:text-text-primary transition-colors">Exibir atividades passadas</span></label> <label class="flex items-center gap-3 cursor-pointer group"><div class="relative"><input type="checkbox"${attr("checked", showDisabledEvents, true)} class="sr-only"/> <div${attr_class(`w-10 h-6 border-2 rounded-full transition-colors ${stringify(showDisabledEvents ? "bg-red-500 border-red-500" : "bg-bg-secondary border-border-ui group-hover:border-red-500")}`)}></div> <div${attr_class(`absolute top-1 left-1 w-4 h-4 rounded-full transition-transform duration-300 ${stringify(showDisabledEvents ? "translate-x-4 bg-white" : "bg-text-secondary")}`)}></div></div> <span class="text-sm font-bold text-text-secondary group-hover:text-text-primary transition-colors">Exibir atividades desabilitadas</span></label>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div></div> `);
		if (events.length === 0) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="text-center py-24 bg-bg-secondary/30 rounded-[3rem] border-2 border-dashed border-border-ui uppercase tracking-widest"><p class="text-text-secondary text-xs font-bold mb-6">${escape_html(showDisabledEvents ? "Nenhuma atividade desabilitada encontrada" : "Nenhuma atividade encontrada")}</p> <button class="px-5 py-2 bg-text-primary text-bg-primary rounded-full text-[10px] font-bold hover:bg-brand hover:text-white transition-all">Sincronizar</button></div>`);
		} else if (filteredEvents().length === 0) {
			$$renderer.push("<!--[1-->");
			$$renderer.push(`<div class="text-center py-24 bg-bg-secondary/30 rounded-[3rem] border-2 border-dashed border-border-ui uppercase tracking-widest"><p class="text-text-secondary text-xs font-bold mb-6">Nenhuma atividade corresponde à pesquisa.</p></div>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<div class="grid grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3 gap-8 text-text-primary"><!--[-->`);
			const each_array = ensure_array_like(filteredEvents());
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let event = each_array[$$index];
				$$renderer.push(`<div class="bg-bg-secondary border border-border-ui p-8 rounded-[2.5rem] hover:shadow-2xl hover:-translate-y-1 transition-all group overflow-hidden relative"><div class="flex justify-between items-start gap-2 mb-4"><h3 class="text-2xl font-black group-hover:text-brand transition-colors line-clamp-1">${escape_html(event.name || "Atividade")}</h3> <div class="flex items-center gap-1.5 flex-shrink-0">`);
				if (subscribedActivityIds.includes(event.id)) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<span class="px-3 py-1 rounded-full bg-green-500/15 border border-green-500/30 text-green-600 text-[10px] font-black uppercase tracking-wider">Já Inscrito</span>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				if (event.deleted_at) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<span class="px-3 py-1 rounded-full bg-red-500/15 border border-red-500/30 text-red-500 text-[10px] font-black uppercase tracking-wider">Desabilitada</span>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div></div> `);
				if (event.category) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p class="text-xs text-text-secondary font-bold mb-3">${escape_html(event.category.name)}</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <div class="grid grid-cols-2 gap-3 mb-6">`);
				if (event.start_date) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<div class="flex items-center gap-2"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-text-secondary"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"></rect><line x1="16" x2="16" y1="2" y2="6"></line><line x1="8" x2="8" y1="2" y2="6"></line><line x1="3" x2="21" y1="10" y2="10"></line></svg> <span class="text-xs text-text-secondary font-medium">${escape_html(formatDateBR(event.start_date))}</span></div>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				if (event.place) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<div class="flex items-center gap-2"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-text-secondary"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path><circle cx="12" cy="10" r="3"></circle></svg> <span class="text-xs text-text-secondary font-medium line-clamp-1">${escape_html(event.place)}</span></div>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <div class="flex items-center gap-2"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-text-secondary"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg> <span class="text-xs text-text-secondary font-medium">${escape_html(event.total_vacancies > 0 ? `${event.total_vacancies} vagas` : "Vagas ilimitadas")}</span></div> `);
				if (event.activitable?.camper_fee || event.activitable?.ticket_price) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<div class="flex items-center gap-2"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-brand"><line x1="12" x2="12" y1="2" y2="22"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg> <span class="text-xs text-brand font-bold">${escape_html(formatCurrency(event.activitable.camper_fee || event.activitable.ticket_price))}</span></div>`);
				} else {
					$$renderer.push("<!--[-1-->");
					$$renderer.push(`<div class="flex items-center gap-2"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-green-500"><line x1="12" x2="12" y1="2" y2="22"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg> <span class="text-xs text-green-500 font-bold">Gratuito</span></div>`);
				}
				$$renderer.push(`<!--]--></div> <div class="flex justify-between items-center pt-6 border-t border-border-ui"><span class="text-[10px] font-black uppercase opacity-40">Campanha ${escape_html(event.year || (/* @__PURE__ */ new Date()).getFullYear())}</span> <div class="flex gap-2">`);
				if (isAdmin && event.deleted_at && onRestoreEvent) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<button class="px-5 py-2 bg-green-600 text-white rounded-full text-[10px] font-bold hover:brightness-110 transition-all cursor-pointer">Reativar</button>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <button class="px-5 py-2 bg-text-primary text-bg-primary rounded-full text-[10px] font-bold hover:bg-brand hover:text-white transition-all cursor-pointer">Ver Detalhes</button></div></div></div>`);
			}
			$$renderer.push(`<!--]--></div> <div class="flex justify-between items-center mt-8"><button${attr("disabled", currentPage === 1, true)} class="px-6 py-2 bg-bg-secondary border border-border-ui text-text-primary rounded-xl font-bold disabled:opacity-50 hover:bg-border-ui transition-all cursor-pointer disabled:cursor-not-allowed">Página Anterior</button> <span class="text-sm font-bold text-text-secondary">Página ${escape_html(currentPage)} de ${escape_html(totalPages)}</span> <button${attr("disabled", currentPage === totalPages, true)} class="px-6 py-2 bg-brand text-white rounded-xl font-bold disabled:opacity-50 hover:brightness-110 transition-all cursor-pointer disabled:cursor-not-allowed">Próxima Página</button></div>`);
		}
		$$renderer.push(`<!--]-->`);
		bind_props($$props, { showDisabledEvents });
	});
}
//#endregion
//#region src/lib/components/subscriptions/MySubscriptions.svelte
function MySubscriptions($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { subscriptions = [], onGoToEvents, requestCancelSubscription, requestQuitSubscription = null, onOpenQuestionnaire, onPaySubscription, onUploadSubscriptionPhoto = null } = $$props;
		let mySubSearchQuery = "";
		/** @type {number | string | null} */
		let uploadingPhotoId = null;
		let filteredMySubscriptions = derived(() => subscriptions.filter((sub) => sub.event?.name && sub.event.name.toLowerCase().includes(mySubSearchQuery.toLowerCase())));
		/** @param {any} sub */
		function isCampingSub(sub) {
			return sub.event?.activitable_type === "App\\Models\\Camping";
		}
		/** @param {any} sub */
		function isPaid(sub) {
			if (sub.paid_the_fee || sub.is_fee_paid) return true;
			if (!isCampingSub(sub)) return Number(sub.event?.activitable?.ticket_price ?? 0) <= 0;
			return false;
		}
		/**
		* Calcula rótulo e cor real do status da inscrição
		* @param {any} sub
		*/
		function getStatusBadge(sub) {
			const camping = isCampingSub(sub);
			const paid = isPaid(sub);
			if (sub.is_quitter) return {
				label: "Desistente / Rejeitada",
				tone: "bg-red-500/10 text-red-600 border-red-500/25"
			};
			if (!camping) {
				if (!paid) return {
					label: "Pagamento Pendente",
					tone: "bg-amber-500/10 text-amber-600 border-amber-500/25"
				};
				return {
					label: "Inscrição Confirmada",
					tone: "bg-green-500/10 text-green-600 border-green-500/25"
				};
			}
			if (!paid) return {
				label: "Pagamento Pendente",
				tone: "bg-amber-500/10 text-amber-600 border-amber-500/25"
			};
			if (!sub.was_selected) {
				if (sub.substitute_position) return {
					label: `Fila de Espera (Remanescente #${sub.substitute_position})`,
					tone: "bg-blue-500/10 text-blue-600 border-blue-500/25"
				};
				return {
					label: "Aguardando Sorteio",
					tone: "bg-bg-primary text-text-secondary border-border-ui"
				};
			}
			if (!sub.has_taken_new_photo) return {
				label: "Selecionado — Foto Obrigatória Pendente",
				tone: "bg-brand/10 text-brand border-brand/30"
			};
			if (sub.subscription_type === "Campista") {
				if (!sub.has_answered_form) return {
					label: "Selecionado — Preencher Formulário",
					tone: "bg-brand/10 text-brand border-brand/30"
				};
				if (sub.is_form_returned) return {
					label: "Formulário Devolvido para Correção",
					tone: "bg-red-500/10 text-red-600 border-red-500/25"
				};
				return {
					label: "Inscrição Aprovada",
					tone: "bg-green-500/10 text-green-600 border-green-500/25"
				};
			}
			return {
				label: "Inscrição Confirmada",
				tone: "bg-green-500/10 text-green-600 border-green-500/25"
			};
		}
		$$renderer.push(`<div class="mb-6"><h2 class="text-3xl font-black mb-6">Minhas Inscrições</h2> <input type="text"${attr("value", mySubSearchQuery)} placeholder="Pesquisar inscrições por nome do evento..." class="w-full bg-bg-secondary border-2 border-border-ui text-text-primary p-4 rounded-2xl focus:border-brand transition-all outline-none"/></div> `);
		if (subscriptions.length === 0) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="text-center py-24 bg-bg-secondary/30 rounded-[3rem] border-2 border-dashed border-border-ui uppercase tracking-widest"><p class="text-text-secondary text-xs font-bold mb-6">Nenhuma inscrição encontrada</p> <button class="px-5 py-2 bg-text-primary text-bg-primary rounded-full text-[10px] font-bold hover:bg-brand hover:text-white transition-all cursor-pointer">Ver Atividades</button></div>`);
		} else if (filteredMySubscriptions().length === 0) {
			$$renderer.push("<!--[1-->");
			$$renderer.push(`<div class="text-center py-24 bg-bg-secondary/30 rounded-[3rem] border-2 border-dashed border-border-ui uppercase tracking-widest"><p class="text-text-secondary text-xs font-bold mb-6">Nenhuma inscrição corresponde à pesquisa.</p></div>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<div class="grid grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3 gap-8 text-text-primary"><!--[-->`);
			const each_array = ensure_array_like(filteredMySubscriptions());
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let sub = each_array[$$index];
				const status = getStatusBadge(sub);
				const camping = isCampingSub(sub);
				const paid = isPaid(sub);
				$$renderer.push(`<div class="bg-bg-secondary border border-border-ui p-8 rounded-[2.5rem] hover:shadow-xl hover:-translate-y-1 transition-all group overflow-hidden relative flex flex-col justify-between"><div><div class="flex justify-between items-start gap-3 mb-4"><h3 class="text-2xl font-black group-hover:text-brand transition-colors line-clamp-2">${escape_html(sub.event?.name || "Inscrição")}</h3></div> <div class="mb-5"><span${attr_class(`inline-flex items-center px-3 py-1.5 rounded-xl border text-[11px] font-black uppercase tracking-wider ${stringify(status.tone)}`)}>${escape_html(status.label)}</span></div> <div class="space-y-1.5 text-text-secondary text-sm leading-relaxed mb-4"><p><strong class="text-text-primary">Tipo:</strong> ${escape_html(sub.subscription_type)}</p> `);
				if (sub.vacancy_category) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p><strong class="text-text-primary">Categoria de Inscrição:</strong> <span class="text-brand font-bold">${escape_html(sub.vacancy_category)}</span></p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				if (camping) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p><strong class="text-text-primary">Sorteado:</strong> ${escape_html(sub.was_selected ? "Sim" : "Não")}</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				if (sub.allocated_sector) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p><strong class="text-text-primary">Setor Alocado:</strong> <span class="text-brand font-bold">${escape_html(sub.allocated_sector)}</span></p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				if (sub.substitute_position && !sub.was_selected && !sub.is_quitter) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<p><strong class="text-text-primary">Posição Remanescente:</strong> #${escape_html(sub.substitute_position)}</p>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div></div> <div class="pt-5 border-t border-border-ui mt-4 space-y-3">`);
				if (!sub.is_quitter) {
					$$renderer.push("<!--[0-->");
					if (!paid) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<button class="w-full px-6 py-3 bg-brand text-white hover:brightness-110 rounded-xl text-xs font-black transition-all uppercase tracking-wider cursor-pointer">Prosseguir com o pagamento da inscrição</button>`);
					} else if (camping && sub.was_selected && !sub.has_taken_new_photo) {
						$$renderer.push("<!--[1-->");
						$$renderer.push(`<div class="bg-brand/10 border border-brand/25 rounded-xl p-4 space-y-3"><p class="text-xs font-bold text-text-primary">Envie uma foto recente sua para liberar as próximas etapas da inscrição.</p> <label${attr_class(`w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-brand text-white hover:brightness-110 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${stringify(uploadingPhotoId === sub.id ? "opacity-60 pointer-events-none" : "")}`)}><span>${escape_html(uploadingPhotoId === sub.id ? "Enviando foto..." : "Enviar Nova Foto")}</span> <input type="file" accept="image/jpeg,image/png,image/webp" class="hidden"/></label></div>`);
					} else if (sub.subscription_type === "Campista" && sub.was_selected && !sub.has_answered_form) {
						$$renderer.push("<!--[2-->");
						$$renderer.push(`<button class="w-full px-6 py-3 bg-brand text-white hover:brightness-110 rounded-xl text-xs font-black transition-all uppercase tracking-wider cursor-pointer">Prosseguir com a inscrição</button>`);
					} else if (sub.has_answered_form && sub.is_form_returned) {
						$$renderer.push("<!--[3-->");
						$$renderer.push(`<div class="space-y-3"><div class="bg-red-500/10 border border-red-500/20 rounded-xl p-4"><p class="text-xs font-bold text-red-600 mb-1">Atenção: Formulário Devolvido</p> <p class="text-xs text-red-600/80">${escape_html(sub.return_instructions || "O conselheiro solicitou correções no seu formulário.")}</p></div> <button class="w-full px-6 py-3 bg-red-600 text-white hover:brightness-110 rounded-xl text-xs font-black transition-all uppercase tracking-wider cursor-pointer">Corrigir Formulário</button></div>`);
					} else if (sub.has_answered_form && !sub.is_form_returned && (sub.is_apto || sub.is_approved)) {
						$$renderer.push("<!--[4-->");
						$$renderer.push(`<div class="flex items-center justify-center gap-2 text-xs font-bold text-green-600 uppercase tracking-wider py-2"><svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg> Inscrição Aprovada</div>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> <div class="flex justify-end pt-1">`);
					if (!sub.was_selected) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<button type="button" class="px-4 py-2 rounded-xl border border-red-500/30 text-red-600 hover:bg-red-500 hover:text-white text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer">Cancelar Inscrição</button>`);
					} else if (camping && requestQuitSubscription) {
						$$renderer.push("<!--[1-->");
						$$renderer.push(`<button type="button" class="px-4 py-2 rounded-xl border border-red-500/30 text-red-600 hover:bg-red-500 hover:text-white text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer">Desistir da Vaga</button>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></div>`);
				} else {
					$$renderer.push("<!--[-1-->");
					$$renderer.push(`<p class="text-xs font-semibold text-red-600 text-center py-1">Esta inscrição foi encerrada por desistência ou rejeição.</p>`);
				}
				$$renderer.push(`<!--]--></div></div>`);
			}
			$$renderer.push(`<!--]--></div>`);
		}
		$$renderer.push(`<!--]-->`);
	});
}
//#endregion
//#region src/lib/components/admin/RafflePanel.svelte
function RafflePanel($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { token, isAdmin = false, showModal = null, closeModal = null } = $$props;
		/** @type {{ show: boolean, type: string, message: string, details: any }} */
		let notification = {
			show: false,
			type: "",
			message: "",
			details: null
		};
		$$renderer.push(`<div class="space-y-8"><div class="flex items-center justify-between flex-wrap gap-4 mb-6"><h2 class="text-3xl font-black">Menu de Sorteios</h2> <label class="flex items-center gap-3 cursor-pointer group"><div class="relative"><input type="checkbox"${attr("checked", false, true)} class="sr-only"/> <div class="w-10 h-6 bg-bg-secondary border-2 border-border-ui rounded-full transition-colors group-hover:border-brand peer-checked:bg-brand"></div> <div${attr_class(`absolute top-1 left-1 bg-text-secondary w-4 h-4 rounded-full transition-transform duration-300 ${stringify("")}`)}></div></div> <span class="text-sm font-bold text-text-secondary group-hover:text-text-primary transition-colors">Exibir acampamentos passados</span></label></div> `);
		if (notification.show) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div${attr_class(`p-5 rounded-2xl border ${stringify(notification.type === "success" ? "bg-green-500/10 border-green-500/20 text-green-400" : "bg-red-500/10 border-red-500/20 text-red-400")} flex items-start justify-between gap-4`)}><div class="flex-1"><p class="font-bold text-sm">${escape_html(notification.message)}</p> `);
			if (notification.details) {
				$$renderer.push("<!--[0-->");
				if (notification.details.sectors) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<div class="mt-3 grid grid-cols-2 md:grid-cols-4 gap-3 text-xs"><!--[-->`);
					const each_array = ensure_array_like(notification.details.sectors);
					for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
						let sector = each_array[$$index];
						$$renderer.push(`<div class="bg-bg-primary/50 rounded-xl p-3 border border-border-ui"><p class="text-text-secondary uppercase tracking-widest font-bold mb-1 truncate"${attr("title", sector.sector_name)}>${escape_html(sector.sector_name)}</p> <p class="text-text-primary font-black">${escape_html(sector.selected)}/${escape_html(sector.vacancies)} vagas</p> <p class="text-text-secondary mt-1">${escape_html(sector.subscribers ?? (sector.subscribers_1st_pref || 0) + (sector.subscribers_2nd_pref || 0))} inscritos</p></div>`);
					}
					$$renderer.push(`<!--]--></div>`);
				} else if (notification.details.male) {
					$$renderer.push("<!--[1-->");
					$$renderer.push(`<div class="mt-3 grid grid-cols-3 gap-3 text-xs"><div class="bg-bg-primary/50 rounded-xl p-3 border border-border-ui"><p class="text-text-secondary uppercase tracking-widest font-bold mb-1">Masculino</p> <p class="text-text-primary font-black">${escape_html(notification.details.male.selected)}/${escape_html(notification.details.male.vacancies)} vagas</p> <p class="text-text-secondary mt-1">${escape_html(notification.details.male.subscribers)} inscritos</p></div> <div class="bg-bg-primary/50 rounded-xl p-3 border border-border-ui"><p class="text-text-secondary uppercase tracking-widest font-bold mb-1">Feminino</p> <p class="text-text-primary font-black">${escape_html(notification.details.female.selected)}/${escape_html(notification.details.female.vacancies)} vagas</p> <p class="text-text-secondary mt-1">${escape_html(notification.details.female.subscribers)} inscritos</p></div> <div class="bg-bg-primary/50 rounded-xl p-3 border border-border-ui"><p class="text-text-secondary uppercase tracking-widest font-bold mb-1">Casais</p> <p class="text-text-primary font-black">${escape_html(notification.details.couple.selected)}/${escape_html(notification.details.couple.vacancies)} vagas</p> <p class="text-text-secondary mt-1">${escape_html(notification.details.couple.subscribers)} inscritos</p></div></div>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div> <button aria-label="Fechar notificação" class="text-current opacity-50 hover:opacity-100 transition-opacity flex-shrink-0"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		$$renderer.push("<!--[1-->");
		$$renderer.push(`<div class="flex flex-col items-center justify-center py-20 text-text-secondary"><div class="w-10 h-10 border-[3px] border-brand border-t-transparent rounded-full animate-spin mb-4"></div> <p class="animate-pulse">Carregando acampamentos...</p></div>`);
		$$renderer.push(`<!--]--></div>`);
	});
}
//#endregion
//#region src/lib/components/admin/SectorManager.svelte
function SectorManager($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { token, showModal = null, closeModal = null } = $$props;
		/** @type {any[]} */
		let categories = [];
		let sectorForm = {
			id: null,
			name: "",
			place: "Interno"
		};
		let selectedCategoryId = "";
		/** @type {{ show: boolean, type: string, message: string }} */
		let notification = {
			show: false,
			type: "",
			message: ""
		};
		$$renderer.push(`<div class="space-y-8"><div><h2 class="text-3xl font-black mb-6">Gerenciamento Setores</h2></div> `);
		if (notification.show) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div${attr_class(`p-4 rounded-xl border font-medium text-sm ${stringify(notification.type === "success" ? "bg-green-500/10 border-green-500/20 text-green-500" : "bg-red-500/10 border-red-500/20 text-red-500")}`)}>${escape_html(notification.message)}</div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <div class="grid grid-cols-1 lg:grid-cols-2 gap-8"><div class="space-y-6"><div class="bg-bg-secondary border border-border-ui rounded-[2rem] p-6 shadow-xl"><h3 class="text-xl font-bold mb-4">${escape_html(sectorForm.id ? "Editar Setor" : "Novo Setor")}</h3> <form class="space-y-4"><div><label for="name" class="block text-sm font-bold text-text-secondary mb-1 uppercase tracking-wider">Nome do Setor</label> <input type="text" id="name"${attr("value", sectorForm.name)} required="" class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:border-brand transition-colors" placeholder="Ex: Cozinha, Liturgia..."/></div> <div><label for="place" class="block text-sm font-bold text-text-secondary mb-1 uppercase tracking-wider">Local de Atuação</label> `);
		$$renderer.select({
			id: "place",
			value: sectorForm.place,
			class: "w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:border-brand transition-colors"
		}, ($$renderer) => {
			$$renderer.option({ value: "Interno" }, ($$renderer) => {
				$$renderer.push(`Interno`);
			});
			$$renderer.option({ value: "Externo" }, ($$renderer) => {
				$$renderer.push(`Externo`);
			});
		});
		$$renderer.push(`</div> <div class="flex gap-3 pt-2"><button type="submit" class="flex-1 bg-brand text-white py-3 rounded-xl font-bold hover:brightness-110 transition-all">${escape_html(sectorForm.id ? "Atualizar Setor" : "Criar Setor")}</button> `);
		if (sectorForm.id) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<button type="button" class="px-6 bg-text-primary/5 text-text-secondary rounded-xl font-bold hover:bg-text-primary/10 transition-all">Cancelar</button>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div></form></div> <div class="bg-bg-secondary border border-border-ui rounded-[2rem] p-6 shadow-xl"><h3 class="text-xl font-bold mb-4">Setores Cadastrados</h3> `);
		$$renderer.push("<!--[0-->");
		$$renderer.push(`<p class="text-text-secondary text-sm">Carregando...</p>`);
		$$renderer.push(`<!--]--></div></div> <div class="space-y-6"><div class="bg-bg-secondary border border-border-ui rounded-[2rem] p-6 shadow-xl"><h3 class="text-xl font-bold mb-4">Vincular Setores a Categoria</h3> <div class="mb-6"><label for="category" class="block text-sm font-bold text-text-secondary mb-1 uppercase tracking-wider">Selecione a Categoria (Acampamento)</label> `);
		$$renderer.select({
			id: "category",
			value: selectedCategoryId,
			class: "w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:border-brand transition-colors"
		}, ($$renderer) => {
			$$renderer.option({ value: "" }, ($$renderer) => {
				$$renderer.push(`Selecione...`);
			});
			$$renderer.push(`<!--[-->`);
			const each_array_1 = ensure_array_like(categories.filter((c) => c.type === "Acampamento"));
			for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
				let category = each_array_1[$$index_1];
				$$renderer.option({ value: category.id }, ($$renderer) => {
					$$renderer.push(`${escape_html(category.name)}`);
				});
			}
			$$renderer.push(`<!--]-->`);
		});
		$$renderer.push(`</div> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<div class="text-center p-6 border border-dashed border-border-ui rounded-xl"><p class="text-text-secondary text-sm">Selecione uma categoria para gerenciar seus setores.</p></div>`);
		$$renderer.push(`<!--]--></div></div></div></div>`);
	});
}
//#endregion
//#region src/lib/components/admin/FormViewerModal.svelte
function FormViewerModal($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { isOpen = false, subscription = null, token = "", onClose = null, onFormReturned = null, showModal = null } = $$props;
		/** @type {any[]} */
		let answers = [];
		if (isOpen && subscription) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"><div class="bg-bg-secondary w-full max-w-3xl max-h-[90vh] rounded-[2rem] shadow-2xl overflow-hidden flex flex-col border border-border-ui"><div class="p-6 border-b border-border-ui flex items-center justify-between gap-4 bg-bg-primary/50"><div class="min-w-0"><div class="flex flex-wrap items-center gap-3"><h3 class="text-2xl font-black text-text-primary">Formulário de ${escape_html(subscription.user?.name || "Campista")}</h3> `);
			if (subscription.is_form_returned) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<span class="px-3 py-1 bg-amber-500/10 text-amber-600 rounded-full text-xs font-bold uppercase tracking-widest">Devolvido</span>`);
			} else if (subscription.is_apto) {
				$$renderer.push("<!--[1-->");
				$$renderer.push(`<span class="px-3 py-1 bg-green-500/10 text-green-600 rounded-full text-xs font-bold uppercase tracking-widest">Apto</span>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div> <p class="text-text-secondary text-sm font-medium mt-1">Visualize as respostas enviadas pelo campista ou devolva o
                        formulário para correção.</p></div> <button type="button" aria-label="Fechar formulário" class="p-2 text-text-secondary hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-colors cursor-pointer shrink-0"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div> <div class="p-6 overflow-y-auto flex-1 bg-bg-primary">`);
			if (answers.length > 0) {
				$$renderer.push("<!--[1-->");
				if (subscription.is_form_returned) {
					$$renderer.push("<!--[1-->");
					$$renderer.push(`<div class="mb-6 p-4 bg-amber-500/10 border border-amber-500/25 rounded-2xl"><p class="text-sm font-bold text-amber-600">Este formulário já foi devolvido para correção e
                                aguarda reenvio pelo campista.</p></div>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <div class="space-y-6"><!--[-->`);
				const each_array = ensure_array_like(answers);
				for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
					let answer = each_array[$$index];
					$$renderer.push(`<div${attr_class(`bg-bg-secondary p-5 rounded-2xl border ${stringify("border-border-ui")} flex gap-4 transition-all`)}>`);
					$$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> <div class="flex-1"><p class="text-sm font-black text-brand mb-2">${escape_html(answer.question?.text || "Pergunta não encontrada")}</p> <p class="text-text-primary whitespace-pre-wrap">${escape_html(answer.answer)}</p></div></div>`);
				}
				$$renderer.push(`<!--]--></div>`);
			} else if (subscription.has_answered_form === false) {
				$$renderer.push("<!--[2-->");
				$$renderer.push(`<div class="text-center p-12"><p class="text-text-secondary font-bold">O usuário ainda não enviou o formulário.</p></div>`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<div class="text-center p-12"><p class="text-text-secondary font-bold">Nenhuma resposta encontrada.</p></div>`);
			}
			$$renderer.push(`<!--]--></div> <div class="p-6 border-t border-border-ui bg-bg-secondary flex justify-end gap-3">`);
			$$renderer.push("<!--[-1-->");
			if (answers.length > 0 && !subscription.is_form_returned) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<button type="button" class="px-6 py-3 bg-red-500/10 text-red-500 font-bold rounded-xl border border-red-500/20 hover:bg-red-500/20 transition-colors cursor-pointer">Devolver Formulário</button>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <button type="button" class="px-6 py-3 bg-bg-primary text-text-secondary font-bold rounded-xl border border-border-ui hover:bg-text-primary/5 transition-colors cursor-pointer">Fechar</button>`);
			$$renderer.push(`<!--]--></div></div></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
	});
}
//#endregion
//#region src/lib/components/activities/ManageActivities.svelte
function ManageActivities($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { events = [], token, fetchEvents, requestDeleteEvent, isAdmin = false, currentPage = 1, totalPages = 1 } = $$props;
		let eventSearchQuery = "";
		let isEditingEvent = false;
		let selectedEvent = null;
		let typeFilter = "all";
		let filteredEvents = derived(() => events.filter((e) => {
			if (typeFilter === "camping" && e.activitable_type !== "App\\Models\\Camping") return false;
			if (typeFilter === "event" && e.activitable_type !== "App\\Models\\Event") return false;
			return true;
		}));
		let isViewingSubscribers = false;
		let subscribersList = [];
		let loadingSubscribers = false;
		let subscribersCurrentPage = 1;
		let subscribersTotalPages = 1;
		let showFormModal = false;
		let viewingSubscriber = null;
		function closeFormModal() {
			showFormModal = false;
			viewingSubscriber = null;
		}
		let modalState = {
			isOpen: false,
			type: "error",
			message: "",
			onConfirm: null
		};
		function showModal(type, message, onConfirm = null) {
			modalState = {
				isOpen: true,
				type,
				message,
				onConfirm
			};
		}
		function closeModal() {
			modalState.isOpen = false;
		}
		let isViewingOnlySelected = false;
		let subscriberVacancyTypeFilter = "todos";
		async function openSubscribersList(event, page = 1, onlySelected = false, vacancyType = subscriberVacancyTypeFilter) {
			selectedEvent = event;
			isViewingSubscribers = true;
			isViewingOnlySelected = onlySelected;
			subscriberVacancyTypeFilter = vacancyType;
			loadingSubscribers = true;
			try {
				let url = `${API_URL}/v1/subscriptions?activity_id=${event.id}&page=${page}`;
				if (onlySelected) url += `&was_selected=true`;
				if (vacancyType !== "todos") url += `&vacancy_type=${vacancyType}`;
				const response = await fetch(url, { headers: {
					Authorization: `Bearer ${token}`,
					Accept: "application/json"
				} });
				const data = await response.json();
				if (response.ok) {
					subscribersList = data.data || [];
					subscribersCurrentPage = data.meta?.current_page || 1;
					subscribersTotalPages = data.meta?.last_page || 1;
				} else {
					console.error("Erro ao buscar inscritos", data);
					subscribersList = [];
					showModal("error", data.message || "Erro ao buscar a lista de inscritos.");
				}
			} catch (err) {
				console.error("Erro de conexão", err);
				showModal("error", "Não foi possível conectar com o servidor para carregar os inscritos.");
			} finally {
				loadingSubscribers = false;
			}
		}
		function closeEditModal() {
			isEditingEvent = false;
			selectedEvent = null;
		}
		if (isEditingEvent) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="mb-6"><button class="mb-4 flex items-center gap-2 text-text-secondary hover:text-brand font-bold transition-colors"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"></path></svg> Voltar para a Lista</button></div> `);
			ActivityForm($$renderer, {
				event: selectedEvent,
				onCancel: closeEditModal,
				onDelete: () => {
					closeEditModal();
					requestDeleteEvent(selectedEvent);
				},
				token,
				onSaveSuccess: () => {
					closeEditModal();
					fetchEvents();
				}
			});
			$$renderer.push(`<!---->`);
		} else if (isViewingSubscribers) {
			$$renderer.push("<!--[1-->");
			$$renderer.push(`<div class="mb-6"><button class="mb-4 flex items-center gap-2 text-text-secondary hover:text-brand font-bold transition-colors"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"></path></svg> Voltar para a Lista</button></div> <div class="bg-bg-secondary border border-border-ui rounded-[2.5rem] p-8 shadow-xl"><div><h3 class="text-2xl font-black mb-6">${escape_html(isViewingOnlySelected ? "Sorteados" : "Inscritos")} na Atividade:
                ${escape_html(selectedEvent?.name)}</h3></div> <div class="mb-6 flex flex-wrap gap-2"><button${attr_class(`px-4 py-2 rounded-xl text-xs font-bold transition-all ${stringify(subscriberVacancyTypeFilter === "todos" ? "bg-brand text-white" : "bg-bg-secondary border border-border-ui text-text-secondary hover:text-text-primary")}`)}>Todos</button> <button${attr_class(`px-4 py-2 rounded-xl text-xs font-bold transition-all ${stringify(subscriberVacancyTypeFilter === "masculina" ? "bg-brand text-white" : "bg-bg-secondary border border-border-ui text-text-secondary hover:text-text-primary")}`)}>Masculina</button> <button${attr_class(`px-4 py-2 rounded-xl text-xs font-bold transition-all ${stringify(subscriberVacancyTypeFilter === "feminina" ? "bg-brand text-white" : "bg-bg-secondary border border-border-ui text-text-secondary hover:text-text-primary")}`)}>Feminina</button> <button${attr_class(`px-4 py-2 rounded-xl text-xs font-bold transition-all ${stringify(subscriberVacancyTypeFilter === "casal" ? "bg-brand text-white" : "bg-bg-secondary border border-border-ui text-text-secondary hover:text-text-primary")}`)}>Casal</button></div> `);
			if (loadingSubscribers) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="flex justify-center items-center py-12"><div class="w-10 h-10 border-4 border-brand border-t-transparent rounded-full animate-spin"></div></div>`);
			} else if (subscribersList.length === 0) {
				$$renderer.push("<!--[1-->");
				$$renderer.push(`<div class="text-center py-12 bg-bg-secondary/30 rounded-[2rem] border-2 border-dashed border-border-ui uppercase tracking-widest"><p class="text-text-secondary text-xs font-bold">Nenhum usuário inscrito nesta atividade.</p></div>`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<div class="overflow-x-auto"><table class="w-full text-left text-sm text-text-primary"><thead class="text-xs uppercase bg-bg-primary border-b border-border-ui"><tr><th class="px-6 py-4 font-bold text-text-secondary">Nome</th><th class="px-6 py-4 font-bold text-text-secondary">Email</th><th class="px-6 py-4 font-bold text-text-secondary">CPF</th><th class="px-6 py-4 font-bold text-text-secondary">Tipo de Inscrição</th>`);
				if (isViewingOnlySelected) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<th class="px-6 py-4 font-bold text-text-secondary">Status</th>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--><th class="px-6 py-4 font-bold text-text-secondary text-right">Ações</th></tr></thead><tbody><!--[-->`);
				const each_array = ensure_array_like(subscribersList);
				for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
					let sub = each_array[$$index];
					$$renderer.push(`<tr class="border-b border-border-ui hover:bg-bg-primary/50 transition-colors"><td class="px-6 py-4 font-medium">${escape_html(sub.user?.name || "-")}</td><td class="px-6 py-4 text-text-secondary">${escape_html(sub.user?.email || "-")}</td><td class="px-6 py-4">${escape_html(sub.user?.masked_cpf || sub.user?.cpf || "-")}</td><td class="px-6 py-4"><div class="flex flex-wrap items-center gap-1.5"><span class="px-3 py-1 bg-brand/10 text-brand rounded-full text-xs font-bold">${escape_html(sub.subscription_type)}</span> `);
					if (sub.vacancy_category) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<span class="px-2.5 py-1 bg-bg-primary border border-border-ui text-text-secondary rounded-full text-[11px] font-bold">${escape_html(sub.vacancy_category)}</span>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></div></td>`);
					if (isViewingOnlySelected) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<td class="px-6 py-4">`);
						if (sub.is_apto ?? (sub.was_selected && sub.paid_the_fee && sub.has_taken_new_photo && (sub.subscription_type !== "Campista" || sub.has_answered_form && !sub.is_form_returned) && !sub.is_quitter)) {
							$$renderer.push("<!--[0-->");
							$$renderer.push(`<span class="px-3 py-1 bg-green-500/10 text-green-500 rounded-full text-xs font-bold uppercase tracking-widest">Apto</span>`);
						} else {
							$$renderer.push("<!--[-1-->");
							$$renderer.push(`<span class="px-3 py-1 bg-red-500/10 text-red-500 rounded-full text-xs font-bold uppercase tracking-widest">Inapto</span>`);
						}
						$$renderer.push(`<!--]--></td>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--><td class="px-6 py-4"><div class="flex flex-wrap justify-end gap-2">`);
					if (isViewingOnlySelected && sub.subscription_type === "Campista") {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<button class="p-2 bg-text-primary/5 text-brand rounded-lg hover:bg-brand/10 transition-colors text-sm font-bold flex items-center gap-2 cursor-pointer" title="Ver Formulário"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg> Ver Formulário</button>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> <button class="p-2 bg-text-primary/5 text-brand rounded-lg hover:bg-brand/10 transition-colors text-sm font-bold flex items-center gap-2" title="Ver Documento"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"></rect><circle cx="9" cy="9" r="2"></circle><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"></path></svg> Ver Documento</button> <button class="p-2 bg-text-primary/5 text-brand rounded-lg hover:bg-brand/10 transition-colors text-sm font-bold flex items-center gap-2" title="Editar Inscrição"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"></path></svg> Editar Inscrição</button></div></td></tr>`);
				}
				$$renderer.push(`<!--]--></tbody></table></div> <div class="p-6 border-t border-border-ui bg-bg-secondary flex justify-between items-center gap-3"><button${attr("disabled", subscribersCurrentPage === 1, true)} class="px-6 py-2 bg-bg-secondary border border-border-ui text-text-primary rounded-xl font-bold disabled:opacity-50 hover:bg-border-ui transition-all cursor-pointer disabled:cursor-not-allowed">Página Anterior</button> <span class="text-sm font-bold text-text-secondary">Página ${escape_html(subscribersCurrentPage)} de ${escape_html(subscribersTotalPages)}</span> <button${attr("disabled", subscribersCurrentPage === subscribersTotalPages, true)} class="px-6 py-2 bg-brand text-white rounded-xl font-bold disabled:opacity-50 hover:brightness-110 transition-all cursor-pointer disabled:cursor-not-allowed">Próxima Página</button> <div class="flex-grow flex justify-end"><button class="px-6 py-2 border border-border-ui text-text-primary rounded-xl font-bold hover:bg-text-primary/5 transition-all">Fechar</button></div></div>`);
			}
			$$renderer.push(`<!--]--></div> `);
			FormViewerModal($$renderer, {
				isOpen: showFormModal,
				subscription: viewingSubscriber,
				token,
				onClose: closeFormModal,
				onFormReturned: () => openSubscribersList(selectedEvent, subscribersCurrentPage, isViewingOnlySelected, subscriberVacancyTypeFilter),
				showModal
			});
			$$renderer.push(`<!----> `);
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]-->`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<h2 class="text-3xl font-black mb-6">Gerenciar Atividades</h2> <div class="mb-6 flex gap-4 items-center"><input type="text"${attr("value", eventSearchQuery)} placeholder="Pesquisar por nome da atividade..." class="w-full bg-bg-secondary border-2 border-border-ui text-text-primary p-4 rounded-2xl focus:border-brand transition-all outline-none"/> <button class="px-8 py-4 bg-brand text-white rounded-2xl font-bold hover:brightness-110 transition-all shrink-0">Buscar</button></div> <div class="mb-6 flex flex-wrap gap-2"><button${attr_class(`px-4 py-2 rounded-xl text-xs font-bold transition-all ${stringify(typeFilter === "all" ? "bg-brand text-white" : "bg-bg-secondary border border-border-ui text-text-secondary hover:text-text-primary")}`)}>Todos</button> <button${attr_class(`px-4 py-2 rounded-xl text-xs font-bold transition-all ${stringify(typeFilter === "camping" ? "bg-brand text-white" : "bg-bg-secondary border border-border-ui text-text-secondary hover:text-text-primary")}`)}>Acampamentos</button> <button${attr_class(`px-4 py-2 rounded-xl text-xs font-bold transition-all ${stringify(typeFilter === "event" ? "bg-brand text-white" : "bg-bg-secondary border border-border-ui text-text-secondary hover:text-text-primary")}`)}>Eventos</button></div> `);
			if (events.length === 0) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="text-center py-24 bg-bg-secondary/30 rounded-[3rem] border-2 border-dashed border-border-ui uppercase tracking-widest"><p class="text-text-secondary text-xs font-bold mb-6">Nenhuma atividade cadastrada.</p> <button class="px-5 py-2 bg-text-primary text-bg-primary rounded-full text-[10px] font-bold hover:bg-brand hover:text-white transition-all">Recarregar</button></div>`);
			} else if (filteredEvents().length === 0) {
				$$renderer.push("<!--[1-->");
				$$renderer.push(`<div class="text-center py-24 bg-bg-secondary/30 rounded-[3rem] border-2 border-dashed border-border-ui uppercase tracking-widest"><p class="text-text-secondary text-xs font-bold mb-6">Nenhuma atividade corresponde ao filtro.</p></div>`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<div class="bg-bg-secondary border border-border-ui rounded-[2rem] overflow-hidden shadow-xl"><div class="overflow-x-auto"><table class="w-full text-left text-sm text-text-primary"><thead class="text-xs uppercase bg-bg-primary border-b border-border-ui"><tr><th class="px-6 py-4 font-bold text-text-secondary">Nome</th><th class="px-6 py-4 font-bold text-text-secondary">Data Início</th><th class="px-6 py-4 font-bold text-text-secondary text-center">Inscritos</th><th class="px-6 py-4 font-bold text-text-secondary text-right">Ações</th></tr></thead><tbody><!--[-->`);
				const each_array_1 = ensure_array_like(filteredEvents());
				for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
					let event = each_array_1[$$index_1];
					$$renderer.push(`<tr class="border-b border-border-ui hover:bg-bg-primary/50 transition-colors"><td class="px-6 py-4 font-medium">${escape_html(event.name)}</td><td class="px-6 py-4">${escape_html(event.start_date ? formatDateBR(event.start_date) : "N/A")}</td><td class="px-6 py-4 text-center font-medium">${escape_html(event.pre_registrations_count || 0)}</td><td class="px-6 py-4"><div class="flex flex-wrap justify-end gap-2"><button class="p-2 bg-text-primary/5 text-blue-500 rounded-lg hover:bg-blue-500/10 transition-colors" title="Ver Inscritos"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg></button> `);
					if (event.activitable_type === "App\\Models\\Camping") {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<button class="p-2 bg-green-500/10 text-green-500 rounded-lg hover:bg-green-500/20 transition-colors" title="Ver Sorteados"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5l10 -10"></path></svg></button>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> `);
					if (isAdmin) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`<button class="p-2 bg-text-primary/5 text-brand rounded-lg hover:bg-brand/10 transition-colors cursor-pointer" title="Editar"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"></path></svg></button> <button class="p-2 bg-text-primary/5 text-red-500 rounded-lg hover:bg-red-500/10 transition-colors cursor-pointer" title="Excluir"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg></button>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></div></td></tr>`);
				}
				$$renderer.push(`<!--]--></tbody></table></div></div> <div class="flex justify-between items-center mt-6"><button${attr("disabled", currentPage === 1, true)} class="px-6 py-2 bg-bg-secondary border border-border-ui text-text-primary rounded-xl font-bold disabled:opacity-50 hover:bg-border-ui transition-all cursor-pointer disabled:cursor-not-allowed">Página Anterior</button> <span class="text-sm font-bold text-text-secondary">Página ${escape_html(currentPage)} de ${escape_html(totalPages)}</span> <button${attr("disabled", currentPage === totalPages, true)} class="px-6 py-2 bg-brand text-white rounded-xl font-bold disabled:opacity-50 hover:brightness-110 transition-all cursor-pointer disabled:cursor-not-allowed">Próxima Página</button></div>`);
			}
			$$renderer.push(`<!--]-->`);
		}
		$$renderer.push(`<!--]--> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		Modal($$renderer, {
			modalState,
			closeModal
		});
		$$renderer.push(`<!---->`);
	});
}
//#endregion
//#region src/lib/components/inbox/InboxTab.svelte
function InboxTab($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { selectedMessage = null, onCoupleInviteAccepted = null, onSubscriptionUpdated = null, showModal = null, closeModal = null, onPaySubscription = null } = $$props;
		let messages = [];
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<div class="space-y-8 animate-in fade-in duration-300"><div class="flex justify-between items-end"><div><h2 class="text-3xl font-black mb-2">Caixa de Entrada</h2> <p class="text-text-secondary">Visualize e gerencie suas notificações</p></div></div> <div class="bg-bg-secondary rounded-3xl border border-border-ui overflow-hidden shadow-sm"><div class="overflow-x-auto"><table class="w-full text-left border-collapse"><thead><tr class="border-b border-border-ui bg-bg-primary/50 text-text-secondary uppercase text-xs tracking-wider"><th class="p-4 font-bold w-48">Data</th><th class="p-4 font-bold">Título</th><th class="p-4 font-bold text-center w-32">Status</th><th class="p-4 font-bold text-center w-32">Ações</th></tr></thead><tbody>`);
		if (messages.length === 0) {
			$$renderer.push("<!--[1-->");
			$$renderer.push(`<tr><td colspan="4" class="p-8 text-center text-text-secondary font-medium">Você não possui nenhuma mensagem na caixa de
                                entrada.</td></tr>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--[-->`);
			const each_array = ensure_array_like(messages);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let msg = each_array[$$index];
				$$renderer.push(`<tr${attr_class(`border-b border-border-ui/50 hover:bg-bg-primary/30 transition-colors ${stringify(msg.is_read ? "opacity-60 text-text-secondary bg-bg-primary/10" : "font-semibold text-text-primary")}`)}><td class="p-4 whitespace-nowrap text-sm">${escape_html(new Date(msg.created_at).toLocaleDateString("pt-BR"))} <span class="text-xs opacity-70 ml-1">${escape_html(new Date(msg.created_at).toLocaleTimeString("pt-BR", {
					hour: "2-digit",
					minute: "2-digit"
				}))}</span></td><td${attr_class(`p-4 cursor-pointer ${stringify(msg.is_read ? "" : "text-brand")} hover:underline group`)}><div class="flex items-center gap-2 min-w-0">`);
				if (!msg.is_read) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<div class="w-2 h-2 rounded-full bg-brand flex-shrink-0"></div>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <span class="truncate">${escape_html(msg.title)}</span></div></td><td class="p-4 text-center">`);
				if (msg.is_read) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<span class="inline-block px-3 py-1 bg-text-secondary/10 text-text-secondary rounded-full text-[10px] font-bold uppercase tracking-wider">Lida</span>`);
				} else {
					$$renderer.push("<!--[-1-->");
					$$renderer.push(`<span class="inline-block px-3 py-1 bg-brand/10 text-brand border border-brand/20 rounded-full text-[10px] font-bold uppercase tracking-wider animate-pulse">Nova</span>`);
				}
				$$renderer.push(`<!--]--></td><td class="p-4 text-center"><div class="flex items-center justify-center gap-2"><button class="p-2 rounded-xl text-text-secondary hover:text-brand hover:bg-brand/10 transition-colors" title="Ver Mensagem"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path><circle cx="12" cy="12" r="3"></circle></svg></button> <button class="p-2 rounded-xl text-text-secondary hover:text-red-500 hover:bg-red-500/10 transition-colors" title="Excluir"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path><line x1="10" x2="10" y1="11" y2="17"></line><line x1="14" x2="14" y1="11" y2="17"></line></svg></button></div></td></tr>`);
			}
			$$renderer.push(`<!--]-->`);
		}
		$$renderer.push(`<!--]--></tbody></table></div></div></div>`);
		$$renderer.push(`<!--]-->`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
		bind_props($$props, { selectedMessage });
	});
}
//#endregion
//#region src/lib/components/admin/QuestionManager.svelte
function QuestionManager($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { token, showModal = null, closeModal = null } = $$props;
		let questions = [];
		let currentQuestionId = null;
		derived(() => questions.filter((q) => q.id !== currentQuestionId && Array.isArray(q.options) && q.options.length > 0).flatMap((q) => q.options.map((opt) => ({
			id: opt.id,
			label: `${q.text.length > 42 ? q.text.slice(0, 42) + "..." : q.text} → "${opt.text}"`
		}))));
		/** @type {{ show: boolean, type: string, message: string }} */
		let notification = {
			show: false,
			type: "",
			message: ""
		};
		$$renderer.push(`<div class="space-y-8"><div class="flex items-center justify-between flex-wrap gap-4 mb-6"><h2 class="text-3xl font-black mb-6">Gerenciamento de Perguntas</h2></div> `);
		if (notification.show) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div${attr_class(`p-4 rounded-xl border font-medium text-sm ${stringify(notification.type === "success" ? "bg-green-500/10 border-green-500/20 text-green-500" : "bg-red-500/10 border-red-500/20 text-red-500")}`)}>${escape_html(notification.message)}</div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		$$renderer.push("<!--[0-->");
		$$renderer.push(`<div class="flex justify-center items-center py-24"><div class="w-12 h-12 border-4 border-brand border-t-transparent rounded-full animate-spin"></div></div>`);
		$$renderer.push(`<!--]--></div>`);
	});
}
//#endregion
//#region src/lib/components/admin/ReviewPanel.svelte
function ReviewPanel($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { token, events = [], fetchEvents = null, currentPage = 1, totalPages = 1, showModal, closeModal } = $$props;
		let eventSearchQuery = "";
		let campingEvents = derived(() => events.filter((e) => {
			if (e.activitable_type !== "App\\Models\\Camping") return false;
			if (eventSearchQuery.trim());
			return true;
		}));
		/** @type {any} */
		let selectedEvent = null;
		let campersCurrentPage = 1;
		let camperSearchTerm = "";
		/** @type {any} */
		let viewingCamper = null;
		let showFormModal = false;
		/** @type {{ show: boolean, type: string, message: string }} */
		let notification = {
			show: false,
			type: "",
			message: ""
		};
		/**
		* @param {string} type
		* @param {string} message
		*/
		function showNotification(type, message) {
			if (type === "error" && showModal) {
				showModal("error", message);
				return;
			}
			notification = {
				show: true,
				type,
				message
			};
			setTimeout(() => {
				notification.show = false;
			}, 3e3);
		}
		/**
		* @param {number} [page]
		* @param {string} [searchQuery]
		* @param {number|string|null} [activityIdOverride]
		*/
		async function fetchCampers(page = 1, searchQuery = camperSearchTerm, activityIdOverride = null) {
			const activityId = activityIdOverride ?? selectedEvent?.id;
			if (!activityId) return;
			try {
				let url = `${API_URL}/v1/reviews?activity_id=${activityId}&page=${page}`;
				if (searchQuery.trim()) url += `&search=${encodeURIComponent(searchQuery.trim())}`;
				const res = await fetch(url, { headers: {
					Authorization: `Bearer ${token}`,
					Accept: "application/json"
				} });
				if (res.ok) {
					const data = await res.json();
					data.data;
					campersCurrentPage = data.current_page || 1;
					data.last_page;
				} else showNotification("error", (await res.json().catch(() => ({}))).message || "Erro ao buscar formulários da atividade.");
			} catch (err) {
				console.error(err);
				showNotification("error", "Não foi possível conectar com o servidor para carregar os formulários.");
			}
		}
		function closeFormModal() {
			showFormModal = false;
			viewingCamper = null;
		}
		if (notification.show) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div${attr_class(`mb-6 p-4 rounded-xl border font-medium text-sm ${stringify(notification.type === "success" ? "bg-green-500/10 border-green-500/20 text-green-500" : "bg-red-500/10 border-red-500/20 text-red-500")}`)}>${escape_html(notification.message)}</div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<h2 class="text-3xl font-black mb-6">Formulários de Inscrição</h2> <div class="mb-6 flex gap-4 items-center"><input type="text"${attr("value", eventSearchQuery)} placeholder="Pesquisar por nome do acampamento..." class="w-full bg-bg-secondary border-2 border-border-ui text-text-primary p-4 rounded-2xl focus:border-brand transition-all outline-none"/> <button type="button" class="px-8 py-4 bg-brand text-white rounded-2xl font-bold hover:brightness-110 transition-all shrink-0 cursor-pointer">Buscar</button></div> `);
		if (events.length === 0) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="text-center py-24 bg-bg-secondary/30 rounded-[3rem] border-2 border-dashed border-border-ui uppercase tracking-widest"><p class="text-text-secondary text-xs font-bold mb-6">Nenhum acampamento cadastrado.</p> `);
			if (fetchEvents) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<button type="button" class="px-5 py-2 bg-text-primary text-bg-primary rounded-full text-[10px] font-bold hover:bg-brand hover:text-white transition-all cursor-pointer">Recarregar</button>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div>`);
		} else if (campingEvents().length === 0) {
			$$renderer.push("<!--[1-->");
			$$renderer.push(`<div class="text-center py-24 bg-bg-secondary/30 rounded-[3rem] border-2 border-dashed border-border-ui uppercase tracking-widest"><p class="text-text-secondary text-xs font-bold mb-6">Nenhum acampamento corresponde à pesquisa.</p></div>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<div class="bg-bg-secondary border border-border-ui rounded-[2rem] overflow-hidden shadow-xl"><div class="overflow-x-auto"><table class="w-full text-left text-sm text-text-primary"><thead class="text-xs uppercase bg-bg-primary border-b border-border-ui"><tr><th class="px-6 py-4 font-bold text-text-secondary">Nome</th><th class="px-6 py-4 font-bold text-text-secondary">Data Início</th><th class="px-6 py-4 font-bold text-text-secondary text-center">Inscritos</th><th class="px-6 py-4 font-bold text-text-secondary text-right">Ações</th></tr></thead><tbody><!--[-->`);
			const each_array_1 = ensure_array_like(campingEvents());
			for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
				let event = each_array_1[$$index_1];
				$$renderer.push(`<tr class="border-b border-border-ui hover:bg-bg-primary/50 transition-colors"><td class="px-6 py-4 font-medium">${escape_html(event.name)}</td><td class="px-6 py-4">${escape_html(event.start_date ? formatDateBR(event.start_date) : "N/A")}</td><td class="px-6 py-4 text-center font-medium">${escape_html(event.pre_registrations_count || 0)}</td><td class="px-6 py-4"><div class="flex flex-wrap justify-end gap-2"><button type="button" class="px-4 py-2 bg-text-primary/5 text-brand rounded-lg hover:bg-brand/10 transition-colors text-sm font-bold flex items-center gap-2 cursor-pointer" title="Visualizar Formulários"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg> Visualizar Formulários</button></div></td></tr>`);
			}
			$$renderer.push(`<!--]--></tbody></table></div></div> `);
			if (fetchEvents) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="flex justify-between items-center mt-6"><button type="button"${attr("disabled", currentPage === 1, true)} class="px-6 py-2 bg-bg-secondary border border-border-ui text-text-primary rounded-xl font-bold disabled:opacity-50 hover:bg-border-ui transition-all cursor-pointer disabled:cursor-not-allowed">Página Anterior</button> <span class="text-sm font-bold text-text-secondary">Página ${escape_html(currentPage)} de ${escape_html(totalPages)}</span> <button type="button"${attr("disabled", currentPage === totalPages, true)} class="px-6 py-2 bg-brand text-white rounded-xl font-bold disabled:opacity-50 hover:brightness-110 transition-all cursor-pointer disabled:cursor-not-allowed">Próxima Página</button></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]-->`);
		}
		$$renderer.push(`<!--]-->`);
		$$renderer.push(`<!--]--> `);
		FormViewerModal($$renderer, {
			isOpen: showFormModal,
			subscription: viewingCamper,
			token,
			onClose: closeFormModal,
			onFormReturned: () => fetchCampers(campersCurrentPage, camperSearchTerm),
			showModal
		});
		$$renderer.push(`<!---->`);
	});
}
//#endregion
//#region src/lib/components/subscriptions/QuestionnaireForm.svelte
function QuestionnaireForm($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { preRegistrationId, token, onBack, onSuccess, showModal, closeModal } = $$props;
		/** @type {any} */
		let preRegistration = null;
		$$renderer.push(`<div class="min-h-screen bg-bg-primary text-text-primary p-6 lg:p-12 font-sans"><div class="max-w-3xl mx-auto"><button class="flex items-center gap-2 text-text-secondary hover:text-brand transition-colors font-bold text-sm uppercase tracking-wider mb-8"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"></path></svg> Voltar</button> <h1 class="text-4xl font-black mb-2">${escape_html(preRegistration?.is_form_returned ? "Corrigir Formulário" : "Formulário de Inscrição")}</h1> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <p class="text-text-secondary font-bold mb-10">${escape_html(preRegistration?.is_form_returned ? "Corrija as respostas indicadas abaixo e envie novamente." : "Responda o questionário abaixo para prosseguir com a confirmação da sua inscrição.")}</p> `);
		if (preRegistration?.is_form_returned && preRegistration?.return_instructions) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="mb-10 bg-red-500/10 border border-red-500/20 p-6 rounded-3xl"><h3 class="text-red-500 font-black text-lg mb-2 flex items-center gap-2"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg> Instruções da Equipe</h3> <p class="text-text-primary font-medium whitespace-pre-wrap">${escape_html(preRegistration.return_instructions)}</p></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		$$renderer.push("<!--[0-->");
		$$renderer.push(`<div class="flex justify-center items-center py-24"><div class="w-12 h-12 border-4 border-brand border-t-transparent rounded-full animate-spin"></div></div>`);
		$$renderer.push(`<!--]--></div></div>`);
	});
}
//#endregion
//#region src/lib/components/admin/ProductManager.svelte
function ProductManager($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { token, showModal, closeModal } = $$props;
		/** @type {any[]} */
		let products = [];
		let uploadingImage = false;
		let searchQuery = "";
		let form = {
			id: null,
			name: "",
			image: "",
			price: ""
		};
		let previewSrc = derived(() => {
			const raw = form.image.trim();
			if (raw) return resolveMediaUrl(raw);
			return "";
		});
		derived(() => products.filter((p) => String(p.name || "").toLowerCase().includes(searchQuery.trim().toLowerCase())));
		/** @param {number | string} value */
		function formatPrice(value) {
			return (Number(value) || 0).toLocaleString("pt-BR", {
				style: "currency",
				currency: "BRL"
			});
		}
		$$renderer.push(`<div class="space-y-8"><div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4"><div><h2 class="text-3xl font-black text-text-primary">Gerenciar Produtos</h2> <p class="text-sm text-text-secondary mt-1">Cadastre, edite e remova os produtos exibidos na loja da landing
                page.</p></div> <span class="self-start sm:self-auto px-4 py-2 rounded-2xl bg-bg-secondary border border-border-ui text-xs font-black uppercase tracking-widest text-text-secondary">${escape_html(products.length)} ${escape_html(products.length === 1 ? "produto" : "produtos")}</span></div> <div class="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start"><div class="xl:col-span-4 bg-bg-secondary border border-border-ui rounded-[2.5rem] p-6 sm:p-8 shadow-xl"><div class="flex items-center justify-between mb-6"><h3 class="text-xl font-black text-text-primary">${escape_html(form.id ? "Editar Produto" : "Novo Produto")}</h3> `);
		if (form.id) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<button type="button" class="text-xs font-bold text-text-secondary hover:text-brand transition-colors cursor-pointer">Cancelar</button>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> <form class="space-y-5"><div class="space-y-1.5"><label for="product-name" class="block text-[10px] font-bold uppercase tracking-widest text-text-secondary ml-1">Nome do Produto *</label> <input id="product-name" type="text"${attr("value", form.name)} required="" maxlength="255" placeholder="Ex: Camiseta Comunidade São Miguel" class="w-full bg-bg-primary border border-border-ui rounded-2xl px-4 py-3.5 text-text-primary focus:border-brand outline-none transition-all placeholder:text-text-secondary/50"/></div> <div class="space-y-1.5"><label for="product-price" class="block text-[10px] font-bold uppercase tracking-widest text-text-secondary ml-1">Preço (R$) *</label> <input id="product-price" type="number" step="0.01" min="0"${attr("value", form.price)} required="" placeholder="0.00" class="w-full bg-bg-primary border border-border-ui rounded-2xl px-4 py-3.5 text-text-primary focus:border-brand outline-none transition-all placeholder:text-text-secondary/50"/></div> <div class="space-y-2"><label for="product-image" class="block text-[10px] font-bold uppercase tracking-widest text-text-secondary ml-1">Imagem (Link ou Upload)</label> <div class="flex gap-2"><input id="product-image" type="text"${attr("value", form.image)} placeholder="https://exemplo.com/produto.jpg" class="flex-1 min-w-0 bg-bg-primary border border-border-ui rounded-2xl px-4 py-3.5 text-text-primary focus:border-brand outline-none transition-all placeholder:text-text-secondary/50"/> <input type="file" accept="image/*" class="hidden"/> <button type="button"${attr("disabled", uploadingImage, true)} title="Fazer upload de imagem" class="px-4 py-3.5 rounded-2xl bg-bg-primary border border-border-ui text-text-primary hover:border-brand hover:text-brand active:scale-95 transition-all cursor-pointer flex items-center gap-2 text-xs font-black uppercase tracking-wider flex-shrink-0 disabled:opacity-50">`);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" x2="12" y1="3" y2="15"></line></svg>`);
		$$renderer.push(`<!--]--> <span class="hidden sm:inline">Upload</span></button></div></div> <div class="rounded-2xl border border-border-ui bg-bg-primary/60 p-3 flex items-center gap-4"><div class="w-16 h-16 rounded-xl overflow-hidden bg-bg-secondary border border-border-ui flex-shrink-0">`);
		if (previewSrc()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<img${attr("src", previewSrc())} alt="Prévia do produto" class="w-full h-full object-cover" onerror="this.__e=event"/>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> <div class="min-w-0 flex-1"><p class="text-xs font-black text-text-primary truncate">${escape_html(form.name.trim() || "Prévia do Produto")}</p> <p class="text-sm font-black text-brand mt-0.5">${escape_html(formatPrice(form.price))}</p></div></div> <div class="flex gap-3 pt-2"><button type="submit"${attr("disabled", uploadingImage, true)} class="flex-1 py-4 rounded-2xl bg-brand text-white text-xs font-black uppercase tracking-widest hover:brightness-110 active:scale-95 transition-all cursor-pointer disabled:opacity-50">`);
		if (form.id) {
			$$renderer.push("<!--[1-->");
			$$renderer.push(`Salvar Alterações`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`Cadastrar Produto`);
		}
		$$renderer.push(`<!--]--></button></div></form></div> <div class="xl:col-span-8 space-y-5"><input type="text"${attr("value", searchQuery)} placeholder="Pesquisar produto por nome..." class="w-full bg-bg-secondary border-2 border-border-ui text-text-primary px-5 py-3.5 rounded-2xl focus:border-brand outline-none transition-all"/> `);
		$$renderer.push("<!--[0-->");
		$$renderer.push(`<div class="flex flex-col items-center justify-center py-20 text-text-secondary bg-bg-secondary/50 rounded-[2.5rem] border border-border-ui"><div class="w-9 h-9 border-[3px] border-brand border-t-transparent rounded-full animate-spin mb-3"></div> <p class="text-xs font-bold uppercase tracking-widest">Carregando produtos...</p></div>`);
		$$renderer.push(`<!--]--></div></div></div>`);
	});
}
//#endregion
//#region src/lib/Dashboard.svelte
function Dashboard($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		/** @type {any[]} */
		let events = [];
		let eventsCurrentPage = 1;
		let eventsTotalPages = 1;
		let showDisabledEvents = false;
		/** @type {any[]} */
		let subscriptions = [];
		let loading = true;
		let activeTab = "events";
		let previousTab = "events";
		/** @type {string | null} */
		let previousRoute = null;
		let selectedEvent = null;
		let selectedInboxMessage = null;
		let selectedSubscriptionId = null;
		let userData = store_get($$store_subs ??= {}, "$auth_user", user) || {};
		let isAdmin = derived(() => userData.is_admin === true || userData.role === "admin");
		let isCounselor = derived(() => userData.is_counselor === true);
		let isStaff = derived(() => isAdmin() || isCounselor());
		let subscribedActivityIds = derived(() => subscriptions.filter((s) => !s.is_quitter).map((s) => s.activity_id || s.event?.id).filter(Boolean));
		let showPaymentModal = false;
		let paymentFee = 0;
		let paymentLink = "";
		/** @type {{ isOpen: boolean, type: string, message: string, onConfirm: (() => void) | null }} */
		let modalState = {
			isOpen: false,
			type: "error",
			message: "",
			onConfirm: null
		};
		/**
		* @param {string} type
		* @param {string} message
		* @param {(() => void) | null} onConfirm
		*/
		function showModal(type, message, onConfirm = null) {
			modalState = {
				isOpen: true,
				type,
				message,
				onConfirm
			};
		}
		function closeModal() {
			modalState.isOpen = false;
		}
		const token$1 = derived(() => store_get($$store_subs ??= {}, "$auth_token", token));
		let defaultAvatar = derived(() => "https://ui-avatars.com/api/?name=" + encodeURIComponent(userData.name || "User") + "&background=DE6E27&color=fff");
		function handleReturnFromProfile() {
			if (previousRoute && previousRoute !== "/dashboard") {
				const target = previousRoute;
				previousRoute = null;
				goto(target);
			} else activeTab = previousTab !== "profile" ? previousTab : "events";
		}
		async function fetchEvents(page = 1, searchQuery = "", onlyTrashed = false) {
			try {
				loading = true;
				let endpoint = isStaff() ? `/v1/activities?page=${page}` : `/v1/activities?available=true&page=${page}`;
				if (isAdmin() && onlyTrashed) endpoint += `&only_trashed=true`;
				if (searchQuery.trim()) endpoint += `&search=${encodeURIComponent(searchQuery.trim())}`;
				const response = await apiFetch(endpoint);
				const data = await response.json();
				if (response.ok) {
					events = data.data || [];
					eventsCurrentPage = data.meta?.current_page || 1;
					eventsTotalPages = data.meta?.last_page || 1;
				} else showModal("error", data.message || "Erro ao buscar a lista de atividades.");
			} catch (err) {
				console.error("Erro ao buscar atividades: ", err);
				showModal("error", "Não foi possível conectar com o servidor para carregar as atividades.");
			} finally {
				loading = false;
			}
		}
		async function fetchSubscriptions(silent = false) {
			try {
				if (!silent) loading = true;
				const response = await apiFetch(`/v1/subscriptions?user_id=${userData.id}`);
				const data = await response.json();
				if (response.ok) subscriptions = data.data || [];
				else if (!silent) showModal("error", data.message || "Erro ao buscar suas inscrições.");
			} catch (err) {
				console.error("Erro ao buscar inscrições: ", err);
				if (!silent) showModal("error", "Não foi possível conectar com o servidor para carregar suas inscrições.");
			} finally {
				if (!silent) loading = false;
			}
		}
		/**
		* Resolve taxa e link externo de pagamento conforme tipo de atividade e inscrição
		* @param {any} activity
		* @param {string} subscriptionType
		*/
		function resolvePaymentDetails(activity, subscriptionType = "Campista") {
			if (activity?.activitable_type === "App\\Models\\Camping") {
				const isServant = subscriptionType === "Servo";
				return {
					fee: Number(isServant ? activity?.activitable?.servant_fee ?? 0 : activity?.activitable?.camper_fee ?? 0),
					link: String(isServant ? activity?.activitable?.servant_payment_link || "" : activity?.activitable?.camper_payment_link || "").trim()
				};
			}
			return {
				fee: Number(activity?.activitable?.ticket_price ?? 0),
				link: String(activity?.activitable?.payment_link || "").trim()
			};
		}
		/** 
		* @param {number | string} eventId 
		* @param {string} type
		* @param {string|number|null} sector1
		* @param {string|number|null} sector2
		* @param {number} eventFee
		* @param {string|null} spouseCpf
		*/
		async function subscribe(eventId, type = "Campista", sector1 = null, sector2 = null, eventFee = 0, spouseCpf = null) {
			try {
				if (spouseCpf) {
					const response = await fetch(`${API_URL}/v1/couple-invitations`, {
						method: "POST",
						headers: {
							Authorization: `Bearer ${token$1()}`,
							"Content-Type": "application/json",
							Accept: "application/json"
						},
						body: JSON.stringify({
							activity_id: eventId,
							spouse_cpf: spouseCpf
						})
					});
					if (response.ok) {
						showModal("success", "Convite enviado com sucesso! O seu cônjuge precisa aceitar o convite na caixa de entrada para prosseguir com a inscrição.");
						activeTab = "events";
						fetchEvents();
						return;
					} else {
						const errorData = await response.json();
						showModal("error", (errorData.errors ? Object.values(errorData.errors)[0][0] : errorData.message) || "Erro ao enviar convite.");
						return;
					}
				}
				const payload = {
					subscription_date: (/* @__PURE__ */ new Date()).toISOString().split("T")[0],
					subscription_type: type,
					was_selected: false,
					substitute_position: 0,
					paid_the_fee: false,
					is_quitter: false,
					payment_code: "N/A",
					qrcode_data: "N/A",
					used_qrcode: false,
					selection_method_id: 1,
					user_id: userData.id,
					event_id: eventId,
					sector_id: sector1 || void 0,
					sector2_id: sector2 || void 0
				};
				const response = await fetch(`${API_URL}/v1/subscriptions`, {
					method: "POST",
					headers: {
						Authorization: `Bearer ${token$1()}`,
						"Content-Type": "application/json",
						Accept: "application/json"
					},
					body: JSON.stringify(payload)
				});
				if (response.ok) {
					const createdSub = (await response.json()).data;
					const paymentInfo = resolvePaymentDetails(createdSub?.event || selectedEvent, type);
					const resolvedFee = paymentInfo.fee || eventFee;
					if (resolvedFee > 0) {
						paymentFee = resolvedFee;
						paymentLink = paymentInfo.link;
						createdSub?.id;
						showPaymentModal = true;
						fetchSubscriptions(true);
					} else {
						showModal("success", "Inscrição realizada com sucesso!");
						activeTab = "subscriptions";
						fetchSubscriptions();
					}
				} else {
					const errorData = await response.json();
					showModal("error", (errorData.errors ? Object.values(errorData.errors)[0][0] : errorData.message) || "Verifique os dados informados.");
					console.error("Erros de validação: ", errorData);
				}
			} catch (err) {
				console.error("Erro de conexão ao se inscrever: ", err);
				showModal("error", "Não foi possível conectar com o servidor. Tente novamente.");
			}
		}
		/** @param {number | string} subscriptionId */
		function requestCancelSubscription(subscriptionId) {
			showModal("confirm", "Tem certeza que deseja cancelar esta inscrição? Esta ação não pode ser desfeita.", () => {
				closeModal();
				performCancelSubscription(subscriptionId);
			});
		}
		/** @param {number | string} subscriptionId */
		async function performCancelSubscription(subscriptionId) {
			const cancelledSub = subscriptions.find((s) => s.id === subscriptionId);
			const wasCoupleSubscription = Boolean(cancelledSub?.spouse_id);
			try {
				const response = await fetch(`${API_URL}/v1/subscriptions/${subscriptionId}`, {
					method: "DELETE",
					headers: {
						Authorization: `Bearer ${token$1()}`,
						Accept: "application/json"
					}
				});
				if (response.ok || response.status === 204) {
					showModal("success", wasCoupleSubscription ? "Inscrição cancelada com sucesso! Uma notificação foi enviada ao seu cônjuge na caixa de entrada." : "Inscrição cancelada com sucesso!");
					fetchSubscriptions();
				} else showModal("error", (await response.json().catch(() => ({}))).message || "Erro ao cancelar a inscrição.");
			} catch (err) {
				console.error("Erro ao cancelar inscrição: ", err);
				showModal("error", "Não foi possível conectar com o servidor.");
			}
		}
		/** 
		* @param {number | string} eventId 
		* @param {string} type
		* @param {string|number|null} sector1
		* @param {string|number|null} sector2
		* @param {number} eventFee
		* @param {string|null} spouseCpf
		*/
		function requestSubscription(eventId, type = "Campista", sector1 = null, sector2 = null, eventFee = 0, spouseCpf = null) {
			showModal("confirm", "Ao confirmar, prosseguiremos com sua inscrição. Deseja continuar? ", () => {
				closeModal();
				subscribe(eventId, type, sector1, sector2, eventFee, spouseCpf);
			});
		}
		/** @param {number | string} subscriptionId */
		function requestQuitSubscription(subscriptionId) {
			showModal("confirm", "Tem certeza que deseja desistir da sua vaga? Sua vaga será automaticamente repassada ao próximo remanescente da fila.", () => {
				closeModal();
				performQuitSubscription(subscriptionId);
			});
		}
		/** @param {number | string} subscriptionId */
		async function performQuitSubscription(subscriptionId) {
			try {
				const response = await apiFetch(`/v1/subscriptions/${subscriptionId}`, {
					method: "PATCH",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ is_quitter: true })
				});
				if (response.ok) {
					showModal("success", "Desistência registrada com sucesso. Caso haja remanescente na fila, ele foi convocado automaticamente.");
					fetchSubscriptions();
				} else showModal("error", (await response.json().catch(() => ({}))).message || "Erro ao registrar desistência da inscrição.");
			} catch (err) {
				console.error("Erro ao registrar desistência: ", err);
				showModal("error", "Não foi possível conectar com o servidor.");
			}
		}
		/**
		* Envia foto obrigatória vinculada a uma inscrição de acampamento
		* @param {number | string} subscriptionId
		* @param {File} file
		*/
		async function uploadSubscriptionPhoto(subscriptionId, file) {
			if (![
				"image/jpeg",
				"image/png",
				"image/webp"
			].includes(file.type)) {
				showModal("error", "Formato de imagem inválido. Utilize JPG, PNG ou WEBP.");
				return;
			}
			if (file.size > 5 * 1024 * 1024) {
				showModal("error", "A imagem deve ter no máximo 5 MB.");
				return;
			}
			try {
				const formData = new FormData();
				formData.append("photo", file);
				const response = await apiFetch(`/v1/subscriptions/${subscriptionId}/photo`, {
					method: "POST",
					body: formData
				});
				const data = await response.json().catch(() => ({}));
				if (response.ok) {
					const updatedPhoto = data.data?.user?.photo;
					if (updatedPhoto) {
						userData = {
							...userData,
							photo: updatedPhoto
						};
						updateUser(userData);
					}
					showModal("success", "Foto enviada com sucesso! As próximas etapas da sua inscrição foram liberadas.");
					await fetchSubscriptions();
				} else showModal("error", (data.errors ? Object.values(data.errors)[0]?.[0] : null) || data.message || "Erro ao enviar a foto da inscrição.");
			} catch (err) {
				console.error("Erro ao enviar foto da inscrição: ", err);
				showModal("error", "Erro de conexão ao enviar a foto.");
			}
		}
		/** @param {any} event */
		function requestRestoreEvent(event) {
			showModal("confirm", `Deseja reativar a atividade "${event.name}"? Ela voltará a ficar disponível no sistema.`, () => {
				closeModal();
				performRestoreEvent(event.id);
			});
		}
		/** @param {number | string} eventId */
		async function performRestoreEvent(eventId) {
			try {
				loading = true;
				const response = await apiFetch(`/v1/activities/${eventId}/restore`, { method: "POST" });
				if (response.ok) showModal("success", "Atividade reativada com sucesso!", () => {
					fetchEvents(1, "", isAdmin() && showDisabledEvents);
				});
				else showModal("error", (await response.json().catch(() => ({}))).message || "Erro ao reativar a atividade.");
			} catch (err) {
				console.error("Erro ao reativar atividade: ", err);
				showModal("error", "Não foi possível conectar com o servidor.");
			} finally {
				loading = false;
			}
		}
		async function handlePaySubscription(subscriptionId) {
			let sub = subscriptions.find((s) => s.id === subscriptionId);
			if (!sub) {
				await fetchSubscriptions();
				sub = subscriptions.find((s) => s.id === subscriptionId);
			}
			if (sub) {
				const { fee, link } = resolvePaymentDetails(sub.event || sub.activity, sub.subscription_type);
				if (fee > 0 && !sub.is_fee_paid && !sub.paid_the_fee) {
					paymentFee = fee;
					paymentLink = link;
					sub.id;
					showPaymentModal = true;
				} else showModal("info", "Esta inscrição já está paga ou é gratuita.");
			}
		}
		/** @param {(() => void) | null} onSuccess */
		function requestUpdateProfile(onSuccess = null) {
			showModal("confirm", "Deseja realmente salvar as alterações no seu perfil? ", () => {
				closeModal();
				performUpdateProfile(onSuccess);
			});
		}
		function handleOpenMessage(message) {
			selectedInboxMessage = message;
			activeTab = "inbox";
		}
		/** @param {any} event */
		function openEventDetails(event) {
			selectedEvent = event;
			activeTab = "event_details";
		}
		/** @param {any} event */
		function openEventForm(event = null) {
			selectedEvent = event;
			activeTab = "event_form";
		}
		/** @param {any} event */
		function requestDeleteEvent(event) {
			showModal("confirm", "Tem certeza que deseja excluir esta atividade? Esta ação não pode ser desfeita.", () => {
				closeModal();
				performDeleteEvent(event.id);
			});
		}
		/** @param {number | string} eventId */
		async function performDeleteEvent(eventId) {
			try {
				loading = true;
				const response = await fetch(`${API_URL}/v1/activities/${eventId}`, {
					method: "DELETE",
					headers: {
						Authorization: `Bearer ${token$1()}`,
						Accept: "application/json"
					}
				});
				if (response.ok || response.status === 204) showModal("success", "Atividade excluída com sucesso!", () => {
					activeTab = "events";
					fetchEvents();
				});
				else showModal("error", (await response.json().catch(() => ({}))).message || "Erro ao excluir a atividade.");
			} catch (err) {
				console.error("Erro ao excluir atividade: ", err);
				showModal("error", "Não foi possível conectar com o servidor.");
			} finally {
				loading = false;
			}
		}
		/** @param {(() => void) | null} onSuccess */
		async function performUpdateProfile(onSuccess = null) {
			try {
				const cleanPhone = String(userData.phone || "").replace(/\D/g, "");
				if (cleanPhone.length < 10 || cleanPhone.length > 11) {
					showModal("error", "Por favor, informe um número de telefone válido com 10 ou 11 dígitos (com DDD).");
					return;
				}
				/** @type {Record<string, any>} */
				const payload = {
					name: userData.name,
					email: userData.email,
					phone: cleanPhone,
					marital_status_id: userData.marital_status_id ? Number(userData.marital_status_id) : void 0
				};
				const rawCpf = userData.cpf || userData.document;
				if (rawCpf) payload.cpf = String(rawCpf).replace(/\D/g, "");
				if (userData.address) {
					const cleanCep = String(userData.address.cep || "").replace(/\D/g, "");
					const street = String(userData.address.street || "").trim();
					const number = String(userData.address.number || "").trim();
					const complement = String(userData.address.complement || "").trim();
					const neighborhood = String(userData.address.neighborhood || "").trim();
					const city = String(userData.address.city || "").trim();
					if (Boolean(cleanCep || street || number || complement || neighborhood || city)) {
						if (cleanCep.length !== 8) {
							showModal("error", "Por favor, informe um CEP válido com 8 dígitos.");
							return;
						}
						if (!street || !neighborhood || !city) {
							showModal("error", "Preencha CEP, rua, bairro e cidade para salvar o endereço.");
							return;
						}
						let resolvedComplement = null;
						if (number === "") if (complement === "") resolvedComplement = "SN";
						else if (/^SN(?:\s*,|\s*$)/i.test(complement)) resolvedComplement = complement;
						else resolvedComplement = `SN, ${complement}`;
						else resolvedComplement = complement.replace(/^SN(?:\s*,\s*|\s*$)/i, "").trim() || null;
						payload.address = {
							cep: cleanCep,
							street,
							number: number || null,
							complement: resolvedComplement,
							neighborhood,
							city
						};
					}
				}
				const response = await fetch(`${API_URL}/v1/users/${userData.id}`, {
					method: "PUT",
					headers: {
						Authorization: `Bearer ${token$1()}`,
						"Content-Type": "application/json",
						Accept: "application/json"
					},
					body: JSON.stringify(payload)
				});
				if (response.ok) {
					const responseData = await response.json();
					userData = {
						...userData,
						...responseData.data
					};
					updateUser(userData);
					if (typeof onSuccess === "function") onSuccess();
					showModal("success", "Perfil atualizado com sucesso!");
				} else {
					const errorData = await response.json().catch(() => ({}));
					showModal("error", (errorData.errors ? Object.values(errorData.errors)[0][0] : errorData.message) || "Verifique os dados informados.");
					console.error("Erros de validação: ", errorData);
				}
			} catch (err) {
				console.error("Erro ao atualizar perfil: ", err);
				showModal("error", "Não foi possível conectar com o servidor. Tente novamente.");
			}
		}
		function handleLogout() {
			showModal("confirm", "Tem certeza que deseja sair da sua conta? ", () => {
				closeModal();
				performLogout();
			});
		}
		async function performLogout() {
			await logoutFromServer();
			goto("/");
		}
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			$$renderer.push(`<div class="min-h-screen bg-bg-primary text-text-primary transition-colors duration-300 font-['Inter']">`);
			Navbar($$renderer, {
				handleLogout,
				onOpenMessage: handleOpenMessage,
				onAddEvent: () => openEventForm(),
				get activeTab() {
					return activeTab;
				},
				set activeTab($$value) {
					activeTab = $$value;
					$$settled = false;
				}
			});
			$$renderer.push(`<!----> <main class="max-w-7xl mx-auto w-full p-6 sm:p-10 transition-all duration-300">`);
			if (loading) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="flex flex-col items-center justify-center py-20 text-text-secondary"><div class="w-10 h-10 border-[3px] border-brand border-t-transparent rounded-full animate-spin mb-4"></div> <p class="animate-pulse">Buscando dados...</p></div>`);
			} else if (activeTab === "events") {
				$$renderer.push("<!--[1-->");
				ActivitiesList($$renderer, {
					events,
					isAdmin: isAdmin(),
					fetchEvents,
					subscribedActivityIds: subscribedActivityIds(),
					onRestoreEvent: isAdmin() ? requestRestoreEvent : null,
					currentPage: eventsCurrentPage,
					totalPages: eventsTotalPages,
					openEventForm,
					openEventDetails,
					get showDisabledEvents() {
						return showDisabledEvents;
					},
					set showDisabledEvents($$value) {
						showDisabledEvents = $$value;
						$$settled = false;
					}
				});
			} else if (activeTab === "inbox") {
				$$renderer.push("<!--[2-->");
				InboxTab($$renderer, {
					showModal,
					closeModal,
					onSubscriptionUpdated: () => fetchSubscriptions(),
					onCoupleInviteAccepted: (preReg) => {
						const { fee, link } = resolvePaymentDetails(preReg?.event || preReg?.activity, preReg?.subscription_type || "Campista");
						if (fee > 0) {
							paymentFee = fee;
							paymentLink = link;
							preReg.id;
							showPaymentModal = true;
						} else {
							showModal("success", "Inscrição realizada com sucesso!");
							activeTab = "subscriptions";
							fetchSubscriptions();
						}
					},
					onPaySubscription: handlePaySubscription,
					get selectedMessage() {
						return selectedInboxMessage;
					},
					set selectedMessage($$value) {
						selectedInboxMessage = $$value;
						$$settled = false;
					}
				});
			} else if (activeTab === "subscriptions") {
				$$renderer.push("<!--[3-->");
				MySubscriptions($$renderer, {
					subscriptions,
					onGoToEvents: () => activeTab = "events",
					requestCancelSubscription,
					requestQuitSubscription,
					onUploadSubscriptionPhoto: uploadSubscriptionPhoto,
					onOpenQuestionnaire: (id) => {
						selectedSubscriptionId = id;
						activeTab = "questionnaire";
					},
					onPaySubscription: handlePaySubscription
				});
			} else if (activeTab === "users" && isStaff()) {
				$$renderer.push("<!--[4-->");
				UsersList($$renderer, {
					token: token$1(),
					isAdmin: isAdmin()
				});
			} else if (activeTab === "profile") {
				$$renderer.push("<!--[5-->");
				ProfileForm($$renderer, {
					updateProfile: requestUpdateProfile,
					defaultAvatar: defaultAvatar(),
					showModal,
					closeModal,
					onBack: handleReturnFromProfile,
					onPhotoUpdated: (updatedUser) => {
						userData = {
							...userData,
							...updatedUser
						};
						updateUser(userData);
					},
					get userData() {
						return userData;
					},
					set userData($$value) {
						userData = $$value;
						$$settled = false;
					}
				});
			} else if (activeTab === "event_details" && selectedEvent) {
				$$renderer.push("<!--[6-->");
				ActivityDetails($$renderer, {
					event: selectedEvent,
					isAlreadySubscribed: subscribedActivityIds().includes(selectedEvent.id),
					onSubscribe: requestSubscription,
					onBack: () => activeTab = "events",
					showModal
				});
			} else if (activeTab === "event_form" && isAdmin()) {
				$$renderer.push("<!--[7-->");
				ActivityForm($$renderer, {
					event: selectedEvent,
					onCancel: () => activeTab = "events",
					onDelete: () => requestDeleteEvent(selectedEvent),
					token: token$1(),
					onSaveSuccess: () => {
						showModal("success", "Atividade salva com sucesso!", () => {
							activeTab = "events";
							fetchEvents();
						});
					}
				});
			} else if (activeTab === "manage_activities" && isStaff()) {
				$$renderer.push("<!--[8-->");
				ManageActivities($$renderer, {
					token: token$1(),
					events,
					fetchEvents,
					isAdmin: isAdmin(),
					currentPage: eventsCurrentPage,
					totalPages: eventsTotalPages,
					requestDeleteEvent
				});
			} else if (activeTab === "raffle" && isStaff()) {
				$$renderer.push("<!--[9-->");
				RafflePanel($$renderer, {
					token: token$1(),
					isAdmin: isAdmin(),
					showModal,
					closeModal
				});
			} else if (activeTab === "sectors" && isAdmin()) {
				$$renderer.push("<!--[10-->");
				SectorManager($$renderer, {
					token: token$1(),
					showModal,
					closeModal
				});
			} else if (activeTab === "products" && isAdmin()) {
				$$renderer.push("<!--[11-->");
				ProductManager($$renderer, {
					token: token$1(),
					showModal,
					closeModal
				});
			} else if (activeTab === "questions_admin" && isAdmin()) {
				$$renderer.push("<!--[12-->");
				QuestionManager($$renderer, {
					token: token$1(),
					showModal,
					closeModal
				});
			} else if (activeTab === "counselor_review" && isStaff()) {
				$$renderer.push("<!--[13-->");
				ReviewPanel($$renderer, {
					token: token$1(),
					events,
					fetchEvents,
					currentPage: eventsCurrentPage,
					totalPages: eventsTotalPages,
					showModal,
					closeModal
				});
			} else if (activeTab === "questionnaire" && selectedSubscriptionId) {
				$$renderer.push("<!--[14-->");
				QuestionnaireForm($$renderer, {
					token: token$1(),
					preRegistrationId: selectedSubscriptionId,
					onBack: () => activeTab = "subscriptions",
					showModal,
					closeModal,
					onSuccess: () => {
						activeTab = "subscriptions";
						fetchSubscriptions();
					}
				});
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></main> `);
			Modal($$renderer, {
				modalState,
				closeModal
			});
			$$renderer.push(`<!----> `);
			if (showPaymentModal) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<div class="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"><div class="bg-bg-primary border border-border-ui w-full max-w-md rounded-[3rem] p-8 shadow-2xl relative overflow-hidden"><h3 class="text-2xl font-black mb-6 text-center">Pagamento da Inscrição</h3> <p class="text-text-secondary text-center text-sm font-bold uppercase tracking-wider mb-8">Valor: <span class="text-brand">${escape_html(formatCurrency(paymentFee))}</span></p> <div class="flex flex-col gap-4">`);
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<div class="bg-bg-secondary p-6 rounded-3xl border border-border-ui text-center mb-2"><p class="text-xs text-text-secondary mb-2">Simulação de Pagamento via PIX</p> <div class="w-48 h-48 bg-white mx-auto border-4 border-border-ui rounded-xl mb-4 flex items-center justify-center"><span class="text-border-ui font-black uppercase tracking-widest text-xs">QR CODE</span></div> `);
				if (paymentLink && /^https?:\/\//i.test(paymentLink)) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<a${attr("href", paymentLink)} target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-bg-primary border border-brand text-brand text-xs font-black uppercase tracking-wider hover:bg-brand hover:text-white transition-all">Abrir Link Externo de Pagamento</a>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div> <button class="w-full px-6 py-4 bg-brand text-white font-black uppercase tracking-widest rounded-2xl hover:brightness-110 active:scale-95 transition-all cursor-pointer">Simular Pagamento</button> <button class="w-full px-6 py-4 bg-bg-secondary text-text-primary font-black uppercase tracking-widest rounded-2xl hover:bg-border-ui transition-all cursor-pointer">Pagar Depois</button>`);
				$$renderer.push(`<!--]--></div></div></div>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div>`);
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
//#endregion
//#region src/routes/dashboard/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		head("x1i5gj", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Dashboard - Acampamento</title>`);
			});
		});
		if (store_get($$store_subs ??= {}, "$token", token)) {
			$$renderer.push("<!--[0-->");
			Dashboard($$renderer, {});
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
//#endregion
export { _page as default };
