import "../../../chunks/internal.js";
import { C as attr, a as ensure_array_like, c as store_get, i as derived, l as stringify, o as head, t as attr_class, u as unsubscribe_stores, w as escape_html } from "../../../chunks/server.js";
import "../../../chunks/client.js";
import { l as token } from "../../../chunks/api.js";
import { n as Modal, r as LogoComunidadeSaoMiguel_default, t as Navbar } from "../../../chunks/Navbar.js";
//#region src/lib/Register.svelte
function Register($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let formData = {
			name: "",
			email: "",
			password: "",
			password_confirmation: "",
			cpf: "",
			phone: "",
			sex: "",
			birthday: "",
			marital_status_id: "",
			address: {
				cep: "",
				street: "",
				number: "",
				complement: "",
				neighborhood: "",
				city: ""
			}
		};
		let loading = false;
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
		let maskedCpf = "";
		let maskedPhone = "";
		let maskedCep = "";
		/** @type {Array<{ id: number, title: string }>} */
		let maritalStatuses = [];
		let selectedDay = 1;
		let selectedMonth = 1;
		let selectedYear = 2e3;
		const months = [
			"Janeiro",
			"Fevereiro",
			"Março",
			"Abril",
			"Maio",
			"Junho",
			"Julho",
			"Agosto",
			"Setembro",
			"Outubro",
			"Novembro",
			"Dezembro"
		];
		const currentYear = (/* @__PURE__ */ new Date()).getFullYear();
		const years = Array.from({ length: 110 }, (_, i) => currentYear - i);
		let daysInMonth = derived(() => new Date(selectedYear, selectedMonth, 0).getDate());
		let daysList = derived(() => Array.from({ length: daysInMonth() }, (_, i) => i + 1));
		Navbar($$renderer, {});
		$$renderer.push(`<!----> <div class="w-full min-h-[calc(100vh-5rem)] flex flex-col"><div class="flex-1 flex items-center justify-center p-4 py-8"><div class="w-full max-w-5xl bg-bg-secondary border border-border-ui shadow-2xl rounded-[3rem] overflow-hidden flex flex-col md:flex-row transition-all duration-300"><div class="hidden md:block md:w-1/3 bg-bg-primary/30 border-r border-border-ui/50"><div class="sticky top-4 p-10 flex flex-col justify-between h-[calc(100vh-2rem)] max-h-full z-10"><div class="flex flex-col items-center text-center"><img${attr("src", LogoComunidadeSaoMiguel_default)} alt="Logo" class="w-full max-w-[280px] -mt-6 mb-4 drop-shadow-2xl"/> <h2 class="text-5xl font-black text-text-primary leading-[1.1] mb-6">Junte-se a <br/><span class="text-brand">Nós!</span></h2> <p class="text-text-secondary text-xs font-bold opacity-50 uppercase tracking-[0.2em] px-6">Comunidade <br/> São Miguel Arcanjo</p></div> <div class="p-8 bg-bg-secondary/60 backdrop-blur-xl rounded-[2.5rem] border border-border-ui shadow-xl"><p class="text-xs font-black text-brand uppercase tracking-widest mb-4">Instruções</p> <ul class="text-[11px] text-text-primary font-medium space-y-3 opacity-90"><li class="flex items-start gap-2"><span class="text-brand">✔</span> Nome completo
                                para o certificado</li> <li class="flex items-start gap-2"><span class="text-brand">✔</span> E-mail para recebimento
                                de avisos</li> <li class="flex items-start gap-2"><span class="text-brand">✔</span> Senha com no mínimo
                                8 caracteres</li></ul></div></div></div> <div class="w-full md:w-2/3 p-6 md:p-14 lg:p-20 py-12"><div class="flex justify-center md:hidden mb-6 -mt-4"><img${attr("src", LogoComunidadeSaoMiguel_default)} alt="Logo Mobile" class="h-48 drop-shadow-xl"/></div> <header class="text-center mb-12"><h1 class="text-text-primary text-4xl font-black mb-2">Cadastrar</h1> <p class="text-text-secondary text-xs font-bold opacity-60 uppercase tracking-widest">Preencha seus dados para continuar</p></header> `);
		{
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<form class="space-y-6">`);
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5"><div class="space-y-1.5 md:col-span-2"><label for="name" class="text-text-secondary text-[10px] font-bold uppercase tracking-widest ml-1">Nome Completo <span class="text-brand">*</span></label> <input id="name"${attr("value", formData.name)} type="text" maxlength="80" required="" class="w-full bg-bg-primary/50 border border-border-ui rounded-2xl p-4 text-text-primary focus:border-brand outline-none transition-all placeholder:text-text-secondary/60" placeholder="Seu nome aqui"/></div> <div class="space-y-1.5 md:col-span-2"><label for="reg-email" class="text-text-secondary text-[10px] font-bold uppercase tracking-widest ml-1">E-mail <span class="text-brand">*</span></label> <input id="reg-email"${attr("value", formData.email)} type="email" maxlength="100" required="" class="w-full bg-bg-primary/50 border border-border-ui rounded-2xl p-4 text-text-primary focus:border-brand outline-none transition-all placeholder:text-text-secondary/60" placeholder="exemplo@gmail.com"/></div> <div class="space-y-1.5"><label for="cpf" class="text-text-secondary text-[10px] font-bold uppercase tracking-widest ml-1">CPF <span class="text-brand">*</span></label> <input id="cpf"${attr("value", maskedCpf)} maxlength="14" placeholder="000.000.000-00" required="" class="w-full bg-bg-primary/50 border border-border-ui rounded-2xl p-4 text-text-primary focus:border-brand outline-none transition-all placeholder:text-text-secondary/60"/></div> <div class="space-y-1.5"><label for="phone" class="text-text-secondary text-[10px] font-bold uppercase tracking-widest ml-1">Número de Celular <span class="text-brand">*</span></label> <input id="phone"${attr("value", maskedPhone)} maxlength="16" placeholder="(00) 0 0000-0000" required="" class="w-full bg-bg-primary/50 border border-border-ui rounded-2xl p-4 text-text-primary focus:border-brand outline-none transition-all placeholder:text-text-secondary/60"/></div> <div class="space-y-1.5"><label for="sex" class="text-text-secondary text-[10px] font-bold uppercase tracking-widest ml-1">Gênero <span class="text-brand">*</span></label> `);
			$$renderer.select({
				id: "sex",
				value: formData.sex,
				required: true,
				class: "w-full bg-bg-primary/50 border border-border-ui rounded-2xl p-4 text-text-primary focus:border-brand outline-none transition-all appearance-none"
			}, ($$renderer) => {
				$$renderer.option({ value: "" }, ($$renderer) => {
					$$renderer.push(`Selecione...`);
				});
				$$renderer.option({ value: "M" }, ($$renderer) => {
					$$renderer.push(`Masculino`);
				});
				$$renderer.option({ value: "F" }, ($$renderer) => {
					$$renderer.push(`Feminino`);
				});
			});
			$$renderer.push(`</div> <div class="space-y-1.5"><label for="marital" class="text-text-secondary text-[10px] font-bold uppercase tracking-widest ml-1">Estado Civil <span class="text-brand">*</span></label> `);
			$$renderer.select({
				id: "marital",
				value: formData.marital_status_id,
				required: true,
				class: "w-full bg-bg-primary/50 border border-border-ui rounded-2xl p-4 text-text-primary focus:border-brand outline-none transition-all appearance-none"
			}, ($$renderer) => {
				$$renderer.option({ value: "" }, ($$renderer) => {
					$$renderer.push(`Selecione...`);
				});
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
					$$renderer.option({ value: "1" }, ($$renderer) => {
						$$renderer.push(`Solteiro`);
					});
					$$renderer.push(` `);
					$$renderer.option({ value: "2" }, ($$renderer) => {
						$$renderer.push(`Casado`);
					});
					$$renderer.push(` `);
					$$renderer.option({ value: "3" }, ($$renderer) => {
						$$renderer.push(`Namorando`);
					});
					$$renderer.push(` `);
					$$renderer.option({ value: "4" }, ($$renderer) => {
						$$renderer.push(`União estável`);
					});
					$$renderer.push(` `);
					$$renderer.option({ value: "5" }, ($$renderer) => {
						$$renderer.push(`Viúvo`);
					});
					$$renderer.push(` `);
					$$renderer.option({ value: "6" }, ($$renderer) => {
						$$renderer.push(`Divorciado`);
					});
				}
				$$renderer.push(`<!--]-->`);
			});
			$$renderer.push(`</div> <div class="space-y-3 md:col-span-2"><p class="text-text-secondary text-[10px] font-bold uppercase tracking-widest ml-1">Data de Nascimento</p> <div class="bg-bg-primary/50 border border-border-ui rounded-3xl p-6 relative overflow-hidden h-48 flex items-center justify-around group"><div class="absolute left-4 right-4 h-12 border-y-2 border-brand/20 bg-brand/5 pointer-events-none rounded-xl"></div> <div id="scroll-day" class="w-1/4 h-full overflow-y-auto no-scrollbar snap-y snap-mandatory scroll-smooth text-center z-10 select-none svelte-1p4rrxu" style="scrollbar-width: none; touch-action: pan-y;"><div class="h-[72px]"></div> <!--[-->`);
			const each_array_1 = ensure_array_like(daysList());
			for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
				let d = each_array_1[$$index_1];
				$$renderer.push(`<div${attr("data-val", d)}${attr_class(`picker-item h-12 flex items-center justify-center font-black text-xl snap-center transition-all duration-300 ${stringify(selectedDay === d ? "text-brand scale-110" : "text-text-secondary opacity-10 scale-90")}`)}>${escape_html(String(d).padStart(2, "0"))}</div>`);
			}
			$$renderer.push(`<!--]--> <div class="h-[72px]"></div></div> <div id="scroll-month" class="w-1/3 h-full overflow-y-auto no-scrollbar snap-y snap-mandatory scroll-smooth text-center z-10 select-none svelte-1p4rrxu" style="scrollbar-width: none; touch-action: pan-y;"><div class="h-[72px]"></div> <!--[-->`);
			const each_array_2 = ensure_array_like(months);
			for (let i = 0, $$length = each_array_2.length; i < $$length; i++) {
				let m = each_array_2[i];
				$$renderer.push(`<div${attr("data-val", i + 1)}${attr_class(`picker-item h-12 flex items-center justify-center font-black text-sm snap-center transition-all duration-300 ${stringify(selectedMonth === i + 1 ? "text-brand scale-110" : "text-text-secondary opacity-10 scale-90")}`)}>${escape_html(m)}</div>`);
			}
			$$renderer.push(`<!--]--> <div class="h-[72px]"></div></div> <div id="scroll-year" class="w-1/4 h-full overflow-y-auto no-scrollbar snap-y snap-mandatory scroll-smooth text-center z-10 select-none svelte-1p4rrxu" style="scrollbar-width: none; touch-action: pan-y;"><div class="h-[72px]"></div> <!--[-->`);
			const each_array_3 = ensure_array_like(years);
			for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
				let y = each_array_3[$$index_3];
				$$renderer.push(`<div${attr("data-val", y)}${attr_class(`picker-item h-12 flex items-center justify-center font-black text-xl snap-center transition-all duration-300 ${stringify(selectedYear === y ? "text-brand scale-110" : "text-text-secondary opacity-10 scale-90")}`)}>${escape_html(y)}</div>`);
			}
			$$renderer.push(`<!--]--> <div class="h-[72px]"></div></div></div> <div class="px-2 flex items-center gap-2"><div class="flex-1 h-px bg-border-ui/30"></div> <p class="text-[10px] font-bold text-text-secondary uppercase tracking-[0.2em] whitespace-nowrap">Data: <span class="text-brand">${escape_html(String(selectedDay).padStart(2, "0"))} de ${escape_html(months[selectedMonth - 1])} de
                                            ${escape_html(selectedYear)}</span></p> <div class="flex-1 h-px bg-border-ui/30"></div></div></div> <div class="md:col-span-2 pt-2"><div class="flex items-center gap-3 mb-4"><span class="text-xs font-black text-brand uppercase tracking-[0.2em]">Endereço</span> <div class="flex-1 h-px bg-border-ui/50"></div></div> <div class="grid grid-cols-1 md:grid-cols-6 gap-5"><div class="space-y-1.5 md:col-span-2"><label for="reg-cep" class="text-text-secondary text-[10px] font-bold uppercase tracking-widest ml-1">CEP <span class="text-brand">*</span></label> <div class="relative"><input id="reg-cep"${attr("value", maskedCep)} type="text" maxlength="9" required="" placeholder="00000-000" class="w-full bg-bg-primary/50 border border-border-ui rounded-2xl p-4 text-text-primary focus:border-brand outline-none transition-all placeholder:text-text-secondary/60"/> `);
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div></div> <div class="space-y-1.5 md:col-span-3"><label for="reg-street" class="text-text-secondary text-[10px] font-bold uppercase tracking-widest ml-1">Rua / Logradouro <span class="text-brand">*</span></label> <input id="reg-street"${attr("value", formData.address.street)} type="text" maxlength="255" required="" placeholder="Ex: Av. Mato Grosso" class="w-full bg-bg-primary/50 border border-border-ui rounded-2xl p-4 text-text-primary focus:border-brand outline-none transition-all placeholder:text-text-secondary/60"/></div> <div class="space-y-1.5 md:col-span-1"><label for="reg-number" class="text-text-secondary text-[10px] font-bold uppercase tracking-widest ml-1">Número</label> <input id="reg-number"${attr("value", formData.address.number)} type="text" maxlength="50" placeholder="S/N" class="w-full bg-bg-primary/50 border border-border-ui rounded-2xl p-4 text-text-primary focus:border-brand outline-none transition-all placeholder:text-text-secondary/60"/></div> <div class="space-y-1.5 md:col-span-6"><label for="reg-complement" class="text-text-secondary text-[10px] font-bold uppercase tracking-widest ml-1">Complemento</label> <input id="reg-complement"${attr("value", formData.address.complement)} type="text" maxlength="255" placeholder="Ex: Apto 204, Bloco B (opcional)" class="w-full bg-bg-primary/50 border border-border-ui rounded-2xl p-4 text-text-primary focus:border-brand outline-none transition-all placeholder:text-text-secondary/60"/></div> <div class="space-y-1.5 md:col-span-3"><label for="reg-neighborhood" class="text-text-secondary text-[10px] font-bold uppercase tracking-widest ml-1">Bairro <span class="text-brand">*</span></label> <input id="reg-neighborhood"${attr("value", formData.address.neighborhood)} type="text" maxlength="255" required="" placeholder="Ex: Primavera II" class="w-full bg-bg-primary/50 border border-border-ui rounded-2xl p-4 text-text-primary focus:border-brand outline-none transition-all placeholder:text-text-secondary/60"/></div> <div class="space-y-1.5 md:col-span-3"><label for="reg-city" class="text-text-secondary text-[10px] font-bold uppercase tracking-widest ml-1">Cidade <span class="text-brand">*</span></label> <input id="reg-city"${attr("value", formData.address.city)} type="text" maxlength="255" required="" placeholder="Ex: Primavera do Leste" class="w-full bg-bg-primary/50 border border-border-ui rounded-2xl p-4 text-text-primary focus:border-brand outline-none transition-all placeholder:text-text-secondary/60"/></div></div></div> <div class="space-y-1.5"><label for="reg-password" class="text-text-secondary text-[10px] font-bold uppercase tracking-widest ml-1">Senha <span class="text-brand">*</span></label> <input id="reg-password"${attr("value", formData.password)} type="password" minlength="8" maxlength="32" required="" class="w-full bg-bg-primary/50 border border-border-ui rounded-2xl p-4 text-text-primary focus:border-brand outline-none transition-all placeholder:text-text-secondary/60" placeholder="••••••••"/></div> <div class="space-y-1.5"><label for="confirm-password" class="text-text-secondary text-[10px] font-bold uppercase tracking-widest ml-1">Confirme a Senha <span class="text-brand">*</span></label> <input id="confirm-password"${attr("value", formData.password_confirmation)} type="password" minlength="8" maxlength="32" required="" class="w-full bg-bg-primary/50 border border-border-ui rounded-2xl p-4 text-text-primary focus:border-brand outline-none transition-all placeholder:text-text-secondary/60" placeholder="••••••••"/></div></div> <div class="pt-6"><p class="text-[10px] text-text-secondary/60 text-center uppercase tracking-widest font-bold mb-4">Campos marcados com <span class="text-brand">*</span> são obrigatórios.</p> <button type="submit"${attr("disabled", loading, true)} class="w-full bg-brand text-white p-5 rounded-2xl font-black uppercase tracking-widest hover:brightness-110 active:scale-95 transition-all disabled:opacity-50">${escape_html("Confirmar Cadastro")}</button></div></form> <footer class="mt-10 text-center"><button class="text-text-secondary text-sm hover:text-text-primary transition-all">Já tem uma conta? <span class="text-brand font-black hover:underline">Faça login</span></button></footer>`);
		}
		$$renderer.push(`<!--]--></div></div></div></div> `);
		Modal($$renderer, {
			modalState,
			closeModal
		});
		$$renderer.push(`<!---->`);
	});
}
//#endregion
//#region src/routes/register/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		head("52fghe", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Registro - Acampamento</title>`);
			});
		});
		if (!store_get($$store_subs ??= {}, "$token", token)) {
			$$renderer.push("<!--[0-->");
			Register($$renderer, {});
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
//#endregion
export { _page as default };
