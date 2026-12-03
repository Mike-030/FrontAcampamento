<script>
    import { onMount } from "svelte";
    import { API_URL } from "$lib/services/api.js";
    // Imagens utilizadas
    import logo from "../assets/LogoComunidadeSaoMiguel.png";
    import bgHero from "../assets/SaoMiguelArcanjo.png";
    import Navbar from "./components/layout/Navbar.svelte";
    import Modal from "./components/ui/Modal.svelte";

    import { goto } from "$app/navigation";

    // Estado dos dados do formulário de registro
    let formData = $state({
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
            city: "",
        },
    });

    // Controle de estado da requisição e erros
    let loading = $state(false); // Indica carregamento ao enviar
    let error = $state(""); // Mensagem de erro (se houver)
    let success = $state(false); // Indica sucesso no cadastro

    /** @type {{ isOpen: boolean, type: string, message: string, onConfirm: (() => void) | null }} */
    let modalState = $state({
        isOpen: false,
        type: "error",
        message: "",
        onConfirm: null,
    });

    /**
     * @param {string} type
     * @param {string} message
     * @param {(() => void) | null} onConfirm
     */
    function showModal(type, message, onConfirm = null) {
        modalState = { isOpen: true, type, message, onConfirm };
    }

    function closeModal() {
        modalState.isOpen = false;
    }

    // Campos com máscara (visualização para o usuário)
    let maskedCpf = $state("");
    let maskedPhone = $state("");
    let maskedCep = $state("");
    let loadingCep = $state(false);

    /** @type {Array<{ id: number, title: string }>} */
    let maritalStatuses = $state([]);

    onMount(async () => {
        try {
            const res = await fetch(`${API_URL}/v1/marital-statuses`, {
                headers: { Accept: "application/json" },
            });
            if (res.ok) {
                const json = await res.json();
                maritalStatuses = json.data || json || [];
            }
        } catch {
            // Usa lista padrão se o servidor estiver temporariamente indisponível
        }
    });

    // Estados do Seletor de Data de Nascimento (Date Picker customizado)
    let selectedDay = $state(1);
    let selectedMonth = $state(1);
    let selectedYear = $state(2000);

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
        "Dezembro",
    ];
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 110 }, (_, i) => currentYear - i);

    // LÓGICA DINÂMICA DE DIAS
    let daysInMonth = $derived(
        new Date(selectedYear, selectedMonth, 0).getDate(),
    );
    let daysList = $derived(
        Array.from({ length: daysInMonth }, (_, i) => i + 1),
    );

    $effect(() => {
        if (selectedDay > daysInMonth) {
            selectedDay = daysInMonth;
        }
    });
    // Funções para aplicar máscaras nos inputs
    /** @param {string} val */
    function applyCpfMask(val) {
        let v = val.replace(/\D/g, "");
        if (v.length > 11) v = v.slice(0, 11);
        if (v.length > 9)
            v = `${v.slice(0, 3)}.${v.slice(3, 6)}.${v.slice(6, 9)}-${v.slice(9)}`;
        else if (v.length > 6)
            v = `${v.slice(0, 3)}.${v.slice(3, 6)}.${v.slice(6)}`;
        else if (v.length > 3) v = `${v.slice(0, 3)}.${v.slice(3)}`;
        return v;
    }

    /** @param {string} val */
    function applyPhoneMask(val) {
        let v = val.replace(/\D/g, "");
        if (v.length > 11) v = v.slice(0, 11);
        if (v.length > 10) {
            return `(${v.slice(0, 2)}) ${v.slice(2, 7)}-${v.slice(7)}`;
        }
        if (v.length > 6) {
            return `(${v.slice(0, 2)}) ${v.slice(2, 6)}-${v.slice(6)}`;
        }
        if (v.length > 2) {
            return `(${v.slice(0, 2)}) ${v.slice(2)}`;
        }
        return v;
    }

    /** @param {string} val */
    function applyCepMask(val) {
        let v = val.replace(/\D/g, "");
        if (v.length > 8) v = v.slice(0, 8);
        if (v.length > 5) v = `${v.slice(0, 5)}-${v.slice(5)}`;
        return v;
    }

    /** @param {string} rawValue */
    async function handleCepInput(rawValue) {
        maskedCep = applyCepMask(rawValue);
        const cleanCep = maskedCep.replace(/\D/g, "");
        formData.address.cep = cleanCep;

        if (cleanCep.length === 8) {
            try {
                loadingCep = true;
                const res = await fetch(
                    `https://viacep.com.br/ws/${cleanCep}/json/`,
                );
                if (res.ok) {
                    const data = await res.json();
                    if (!data.erro) {
                        if (data.logradouro)
                            formData.address.street = data.logradouro;
                        if (data.bairro)
                            formData.address.neighborhood = data.bairro;
                        if (data.localidade)
                            formData.address.city = data.localidade;
                    }
                }
            } catch {
                // Permite preenchimento manual caso o serviço ViaCEP esteja indisponível
            } finally {
                loadingCep = false;
            }
        }
    }

    // Função responsável por validar e submeter o formulário de cadastro
    /** @param {SubmitEvent} e */
    async function handleRegister(e) {
        if (e) e.preventDefault();
        loading = true;
        error = "";

        const rawCpf = maskedCpf.replace(/\D/g, "");
        if (rawCpf.length !== 11) {
            error = "Por favor, informe um CPF válido com 11 dígitos.";
            showModal("error", error);
            loading = false;
            return;
        }

        const rawPhone = maskedPhone.replace(/\D/g, "");
        if (rawPhone.length < 10 || rawPhone.length > 11) {
            error =
                "Por favor, informe um número de telefone válido com 10 ou 11 dígitos (com DDD).";
            showModal("error", error);
            loading = false;
            return;
        }

        if (formData.name.length > 80) {
            error = "O nome é muito longo.";
            showModal("error", error);
            loading = false;
            return;
        }

        const rawCep = maskedCep.replace(/\D/g, "");
        if (rawCep.length !== 8) {
            error = "Por favor, informe um CEP válido com 8 dígitos.";
            showModal("error", error);
            loading = false;
            return;
        }

        if (
            !formData.address.street.trim() ||
            !formData.address.neighborhood.trim() ||
            !formData.address.city.trim()
        ) {
            error =
                "Por favor, preencha todos os campos obrigatórios do endereço.";
            showModal("error", error);
            loading = false;
            return;
        }

        if (formData.password !== formData.password_confirmation) {
            error = "As senhas não coincidem.";
            showModal("error", error);
            loading = false;
            return;
        }

        const birthDateObj = new Date(
            selectedYear,
            selectedMonth - 1,
            selectedDay,
            0,
            0,
            0,
            0,
        );
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        if (birthDateObj >= todayStart) {
            error = "A data de nascimento deve ser anterior à data de hoje.";
            showModal("error", error);
            loading = false;
            return;
        }

        const trimmedNumber = formData.address.number.trim();
        const trimmedComplement = formData.address.complement.trim();
        const resolvedComplement =
            trimmedNumber === ""
                ? trimmedComplement === ""
                    ? "SN"
                    : /^SN(?:\s*,|\s*$)/i.test(trimmedComplement)
                      ? trimmedComplement
                      : `SN, ${trimmedComplement}`
                : trimmedComplement || null;

        const payload = {
            ...formData,
            cpf: maskedCpf.replace(/\D/g, ""),
            phone: maskedPhone.replace(/\D/g, ""),
            marital_status_id: Number(formData.marital_status_id),
            birthday: `${selectedYear}-${String(selectedMonth).padStart(2, "0")}-${String(selectedDay).padStart(2, "0")}`,
            address: {
                cep: rawCep,
                street: formData.address.street.trim(),
                number: trimmedNumber || null,
                complement: resolvedComplement,
                neighborhood: formData.address.neighborhood.trim(),
                city: formData.address.city.trim(),
            },
        };

        try {
            const response = await fetch(`${API_URL}/v1/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify(payload),
            });

            const data = await response.json();

            if (response.ok) {
                success = true;
                setTimeout(() => goto("/?login=true"), 3000);
            } else {
                error = data.message || "Erro ao realizar cadastro.";
                if (data.errors) error = Object.values(data.errors)[0][0];
                showModal("error", error);
            }
        } catch (err) {
            error = "Erro de conexão com o servidor.";
            showModal("error", error);
        } finally {
            loading = false;
        }
    }

    // Função que permite rolar as opções de data através do clique e arrasto do mouse ou scroll (1 casa por vez)
    /** @param {HTMLElement} node */
    function dragScroll(node) {
        let isDown = false;
        let startY = 0;
        let scrollTop = 0;
        let targetIndex = -1;
        /** @type {ReturnType<typeof setTimeout> | null} */
        let wheelResetTimer = null;

        /**
         * @param {string} nodeId
         * @param {number} val
         */
        const updateSelectedValue = (nodeId, val) => {
            if (nodeId === "scroll-day" && selectedDay !== val)
                selectedDay = val;
            if (nodeId === "scroll-month" && selectedMonth !== val)
                selectedMonth = val;
            if (nodeId === "scroll-year" && selectedYear !== val)
                selectedYear = val;
        };

        /** @param {HTMLElement[]} items */
        const getClosestItemIndex = (items) => {
            const containerCenter =
                node.getBoundingClientRect().top + node.offsetHeight / 2;
            let closestIndex = 0;
            let minDistance = Infinity;

            items.forEach((item, idx) => {
                const rect = item.getBoundingClientRect();
                const itemCenter = rect.top + rect.height / 2;
                const distance = Math.abs(containerCenter - itemCenter);

                if (distance < minDistance) {
                    minDistance = distance;
                    closestIndex = idx;
                }
            });

            return closestIndex;
        };

        /** @param {HTMLElement} item */
        const getCenteredScrollTop = (item) => {
            const nodeRect = node.getBoundingClientRect();
            const itemRect = item.getBoundingClientRect();
            const itemCenterInScroll =
                node.scrollTop +
                (itemRect.top - nodeRect.top) +
                itemRect.height / 2;
            return itemCenterInScroll - node.clientHeight / 2;
        };

        /** @param {MouseEvent} e */
        const handleMouseDown = (e) => {
            isDown = true;
            targetIndex = -1;
            node.classList.add("cursor-grabbing");
            startY = e.pageY - node.offsetTop;
            scrollTop = node.scrollTop;
            e.preventDefault();
        };

        const endDrag = () => {
            isDown = false;
            node.classList.remove("cursor-grabbing");
        };

        /** @param {MouseEvent} e */
        const handleMouseMove = (e) => {
            if (!isDown) return;
            if (e.buttons === 1) {
                const y = e.pageY - node.offsetTop;
                const walk = (y - startY) * 1.5;
                node.scrollTop = scrollTop - walk;
            }
        };

        /** @param {WheelEvent} e */
        const handleWheel = (e) => {
            if (e.deltaY === 0) return;
            e.preventDefault();

            const items = /** @type {HTMLElement[]} */ (
                Array.from(node.querySelectorAll(".picker-item"))
            );
            if (items.length === 0) return;

            if (targetIndex < 0) {
                targetIndex = getClosestItemIndex(items);
            }

            const direction = e.deltaY > 0 ? 1 : -1;
            targetIndex = Math.max(
                0,
                Math.min(items.length - 1, targetIndex + direction),
            );

            const targetItem = items[targetIndex];
            node.scrollTo({
                top: getCenteredScrollTop(targetItem),
                behavior: "smooth",
            });

            const valAttr = targetItem.getAttribute("data-val");
            if (valAttr) {
                updateSelectedValue(node.id, parseInt(valAttr, 10));
            }

            if (wheelResetTimer) clearTimeout(wheelResetTimer);
            wheelResetTimer = setTimeout(() => {
                targetIndex = -1;
            }, 250);
        };

        const handleScroll = () => {
            const items = /** @type {HTMLElement[]} */ (
                Array.from(node.querySelectorAll(".picker-item"))
            );
            if (items.length === 0) return;

            const closestIdx = getClosestItemIndex(items);
            const valAttr = items[closestIdx]?.getAttribute("data-val");
            if (valAttr) {
                updateSelectedValue(node.id, parseInt(valAttr, 10));
            }
        };

        node.addEventListener("mousedown", handleMouseDown);
        window.addEventListener("mouseup", endDrag);
        node.addEventListener("mousemove", handleMouseMove);
        node.addEventListener("wheel", handleWheel, { passive: false });
        node.addEventListener("scroll", handleScroll);

        return {
            destroy() {
                if (wheelResetTimer) clearTimeout(wheelResetTimer);
                node.removeEventListener("mousedown", handleMouseDown);
                window.removeEventListener("mouseup", endDrag);
                node.removeEventListener("mousemove", handleMouseMove);
                node.removeEventListener("wheel", handleWheel);
                node.removeEventListener("scroll", handleScroll);
            },
        };
    }
</script>

<!-- NAVBAR UNIFICADA -->
<Navbar />

<div class="w-full min-h-[calc(100vh-5rem)] flex flex-col">
    <div class="flex-1 flex items-center justify-center p-4 py-8">
        <div
            class="w-full max-w-5xl bg-bg-secondary border border-border-ui shadow-2xl rounded-[3rem] overflow-hidden flex flex-col md:flex-row transition-all duration-300"
        >
            <!-- Lado Visual: Exibido apenas em telas maiores (Desktop) -->
            <div
                class="hidden md:block md:w-1/3 bg-bg-primary/30 border-r border-border-ui/50"
            >
                <div
                    class="sticky top-4 p-10 flex flex-col justify-between h-[calc(100vh-2rem)] max-h-full z-10"
                >
                    <div class="flex flex-col items-center text-center">
                        <img
                            src={logo}
                            alt="Logo"
                            class="w-full max-w-[280px] -mt-6 mb-4 drop-shadow-2xl"
                        />
                        <h2
                            class="text-5xl font-black text-text-primary leading-[1.1] mb-6"
                        >
                            Junte-se a <br /><span class="text-brand">
                                Nós!
                            </span>
                        </h2>
                        <p
                            class="text-text-secondary text-xs font-bold opacity-50 uppercase tracking-[0.2em] px-6"
                        >
                            Comunidade <br /> São Miguel Arcanjo
                        </p>
                    </div>

                    <div
                        class="p-8 bg-bg-secondary/60 backdrop-blur-xl rounded-[2.5rem] border border-border-ui shadow-xl"
                    >
                        <p
                            class="text-xs font-black text-brand uppercase tracking-widest mb-4"
                        >
                            Instruções
                        </p>
                        <ul
                            class="text-[11px] text-text-primary font-medium space-y-3 opacity-90"
                        >
                            <li class="flex items-start gap-2">
                                <span class="text-brand">✔</span> Nome completo
                                para o certificado
                            </li>
                            <li class="flex items-start gap-2">
                                <span class="text-brand">✔</span> E-mail para recebimento
                                de avisos
                            </li>
                            <li class="flex items-start gap-2">
                                <span class="text-brand">✔</span> Senha com no mínimo
                                8 caracteres
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            <!-- Área do Formulário de Registro -->
            <div class="w-full md:w-2/3 p-6 md:p-14 lg:p-20 py-12">
                <!-- LOGO MOBILE -->
                <div class="flex justify-center md:hidden mb-6 -mt-4">
                    <img
                        src={logo}
                        alt="Logo Mobile"
                        class="h-48 drop-shadow-xl"
                    />
                </div>

                <header class="text-center mb-12">
                    <h1 class="text-text-primary text-4xl font-black mb-2">
                        Cadastrar
                    </h1>
                    <p
                        class="text-text-secondary text-xs font-bold opacity-60 uppercase tracking-widest"
                    >
                        Preencha seus dados para continuar
                    </p>
                </header>

                {#if success}
                    <div
                        class="bg-brand/10 border border-brand/30 text-brand p-10 rounded-3xl text-center"
                    >
                        <p class="text-5xl mb-4">🛡️</p>
                        <h3 class="font-bold text-xl mb-1">Bem-vindo!</h3>
                        <p class="text-sm text-text-secondary">
                            Seu acesso foi criado. Redirecionando...
                        </p>
                    </div>
                {:else}
                    <form onsubmit={handleRegister} class="space-y-6">
                        {#if error}
                            <div
                                class="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-xl text-xs text-center border-dashed mb-4"
                            >
                                {error}
                            </div>
                        {/if}

                        <div
                            class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5"
                        >
                            <div class="space-y-1.5 md:col-span-2">
                                <label
                                    for="name"
                                    class="text-text-secondary text-[10px] font-bold uppercase tracking-widest ml-1"
                                >
                                    Nome Completo <span class="text-brand">
                                        *
                                    </span>
                                </label>
                                <input
                                    id="name"
                                    bind:value={formData.name}
                                    type="text"
                                    maxlength="80"
                                    required
                                    class="w-full bg-bg-primary/50 border border-border-ui rounded-2xl p-4 text-text-primary focus:border-brand outline-none transition-all placeholder:text-text-secondary/60"
                                    placeholder="Seu nome aqui"
                                />
                            </div>
                            <div class="space-y-1.5 md:col-span-2">
                                <label
                                    for="reg-email"
                                    class="text-text-secondary text-[10px] font-bold uppercase tracking-widest ml-1"
                                >
                                    E-mail <span class="text-brand">*</span>
                                </label>
                                <input
                                    id="reg-email"
                                    bind:value={formData.email}
                                    type="email"
                                    maxlength="100"
                                    required
                                    class="w-full bg-bg-primary/50 border border-border-ui rounded-2xl p-4 text-text-primary focus:border-brand outline-none transition-all placeholder:text-text-secondary/60"
                                    placeholder="exemplo@gmail.com"
                                />
                            </div>

                            <div class="space-y-1.5">
                                <label
                                    for="cpf"
                                    class="text-text-secondary text-[10px] font-bold uppercase tracking-widest ml-1"
                                >
                                    CPF <span class="text-brand">*</span>
                                </label>
                                <input
                                    id="cpf"
                                    value={maskedCpf}
                                    oninput={(e) =>
                                        (maskedCpf = applyCpfMask(
                                            e.currentTarget.value,
                                        ))}
                                    maxlength="14"
                                    placeholder="000.000.000-00"
                                    required
                                    class="w-full bg-bg-primary/50 border border-border-ui rounded-2xl p-4 text-text-primary focus:border-brand outline-none transition-all placeholder:text-text-secondary/60"
                                />
                            </div>

                            <div class="space-y-1.5">
                                <label
                                    for="phone"
                                    class="text-text-secondary text-[10px] font-bold uppercase tracking-widest ml-1"
                                >
                                    Número de Celular <span class="text-brand">
                                        *
                                    </span>
                                </label>
                                <input
                                    id="phone"
                                    value={maskedPhone}
                                    oninput={(e) =>
                                        (maskedPhone = applyPhoneMask(
                                            e.currentTarget.value,
                                        ))}
                                    maxlength="15"
                                    placeholder="(00) 0 0000-0000"
                                    required
                                    class="w-full bg-bg-primary/50 border border-border-ui rounded-2xl p-4 text-text-primary focus:border-brand outline-none transition-all placeholder:text-text-secondary/60"
                                />
                            </div>

                            <div class="space-y-1.5">
                                <label
                                    for="sex"
                                    class="text-text-secondary text-[10px] font-bold uppercase tracking-widest ml-1"
                                >
                                    Gênero <span class="text-brand">*</span>
                                </label>
                                <select
                                    id="sex"
                                    bind:value={formData.sex}
                                    required
                                    class="w-full bg-bg-primary/50 border border-border-ui rounded-2xl p-4 text-text-primary focus:border-brand outline-none transition-all appearance-none"
                                >
                                    <option value="">Selecione...</option>
                                    <option value="M">Masculino</option>
                                    <option value="F">Feminino</option>
                                </select>
                            </div>

                            <div class="space-y-1.5">
                                <label
                                    for="marital"
                                    class="text-text-secondary text-[10px] font-bold uppercase tracking-widest ml-1"
                                >
                                    Estado Civil <span class="text-brand">
                                        *
                                    </span>
                                </label>
                                <select
                                    id="marital"
                                    bind:value={formData.marital_status_id}
                                    required
                                    class="w-full bg-bg-primary/50 border border-border-ui rounded-2xl p-4 text-text-primary focus:border-brand outline-none transition-all appearance-none"
                                >
                                    <option value="">Selecione...</option>
                                    {#if maritalStatuses.length > 0}
                                        {#each maritalStatuses as ms}
                                            <option value={ms.id}>
                                                {ms.title}
                                            </option>
                                        {/each}
                                    {:else}
                                        <option value="1">Solteiro</option>
                                        <option value="2">Casado</option>
                                        <option value="3">Namorando</option>
                                        <option value="4">União estável</option>
                                        <option value="5">Viúvo</option>
                                        <option value="6">Divorciado</option>
                                    {/if}
                                </select>
                            </div>

                            <!-- Campo customizado: Data de Nascimento (Seletor rolável) -->
                            <div class="space-y-3 md:col-span-2">
                                <p
                                    class="text-text-secondary text-[10px] font-bold uppercase tracking-widest ml-1"
                                >
                                    Data de Nascimento
                                </p>
                                <div
                                    class="bg-bg-primary/50 border border-border-ui rounded-3xl p-6 relative overflow-hidden h-48 flex items-center justify-around group"
                                >
                                    <div
                                        class="absolute left-4 right-4 h-12 border-y-2 border-brand/20 bg-brand/5 pointer-events-none rounded-xl"
                                    ></div>

                                    <!-- Dia -->
                                    <div
                                        id="scroll-day"
                                        use:dragScroll
                                        class="w-1/4 h-full overflow-y-auto no-scrollbar snap-y snap-mandatory scroll-smooth text-center z-10 select-none"
                                        style="scrollbar-width: none; touch-action: pan-y;"
                                    >
                                        <div class="h-[72px]"></div>
                                        {#each daysList as d}
                                            <div
                                                data-val={d}
                                                class="picker-item h-12 flex items-center justify-center font-black text-xl snap-center transition-all duration-300 {selectedDay ===
                                                d
                                                    ? 'text-brand scale-110'
                                                    : 'text-text-secondary opacity-10 scale-90'}"
                                            >
                                                {String(d).padStart(2, "0")}
                                            </div>
                                        {/each}
                                        <div class="h-[72px]"></div>
                                    </div>

                                    <!-- Mês -->
                                    <div
                                        id="scroll-month"
                                        use:dragScroll
                                        class="w-1/3 h-full overflow-y-auto no-scrollbar snap-y snap-mandatory scroll-smooth text-center z-10 select-none"
                                        style="scrollbar-width: none; touch-action: pan-y;"
                                    >
                                        <div class="h-[72px]"></div>
                                        {#each months as m, i}
                                            <div
                                                data-val={i + 1}
                                                class="picker-item h-12 flex items-center justify-center font-black text-sm snap-center transition-all duration-300 {selectedMonth ===
                                                i + 1
                                                    ? 'text-brand scale-110'
                                                    : 'text-text-secondary opacity-10 scale-90'}"
                                            >
                                                {m}
                                            </div>
                                        {/each}
                                        <div class="h-[72px]"></div>
                                    </div>

                                    <!-- Ano -->
                                    <div
                                        id="scroll-year"
                                        use:dragScroll
                                        class="w-1/4 h-full overflow-y-auto no-scrollbar snap-y snap-mandatory scroll-smooth text-center z-10 select-none"
                                        style="scrollbar-width: none; touch-action: pan-y;"
                                    >
                                        <div class="h-[72px]"></div>
                                        {#each years as y}
                                            <div
                                                data-val={y}
                                                class="picker-item h-12 flex items-center justify-center font-black text-xl snap-center transition-all duration-300 {selectedYear ===
                                                y
                                                    ? 'text-brand scale-110'
                                                    : 'text-text-secondary opacity-10 scale-90'}"
                                            >
                                                {y}
                                            </div>
                                        {/each}
                                        <div class="h-[72px]"></div>
                                    </div>
                                </div>
                                <div class="px-2 flex items-center gap-2">
                                    <div
                                        class="flex-1 h-px bg-border-ui/30"
                                    ></div>
                                    <p
                                        class="text-[10px] font-bold text-text-secondary uppercase tracking-[0.2em] whitespace-nowrap"
                                    >
                                        Data: <span class="text-brand">
                                            {String(selectedDay).padStart(
                                                2,
                                                "0",
                                            )} de {months[selectedMonth - 1]} de
                                            {selectedYear}
                                        </span>
                                    </p>
                                    <div
                                        class="flex-1 h-px bg-border-ui/30"
                                    ></div>
                                </div>
                            </div>

                            <!-- Seção: Endereço -->
                            <div class="md:col-span-2 pt-2">
                                <div class="flex items-center gap-3 mb-4">
                                    <span
                                        class="text-xs font-black text-brand uppercase tracking-[0.2em]"
                                    >
                                        Endereço
                                    </span>
                                    <div
                                        class="flex-1 h-px bg-border-ui/50"
                                    ></div>
                                </div>

                                <div
                                    class="grid grid-cols-1 md:grid-cols-6 gap-5"
                                >
                                    <div class="space-y-1.5 md:col-span-2">
                                        <label
                                            for="reg-cep"
                                            class="text-text-secondary text-[10px] font-bold uppercase tracking-widest ml-1"
                                        >
                                            CEP <span class="text-brand">
                                                *
                                            </span>
                                        </label>
                                        <div class="relative">
                                            <input
                                                id="reg-cep"
                                                value={maskedCep}
                                                oninput={(e) =>
                                                    handleCepInput(
                                                        e.currentTarget.value,
                                                    )}
                                                type="text"
                                                maxlength="9"
                                                required
                                                placeholder="00000-000"
                                                class="w-full bg-bg-primary/50 border border-border-ui rounded-2xl p-4 text-text-primary focus:border-brand outline-none transition-all placeholder:text-text-secondary/60"
                                            />
                                            {#if loadingCep}
                                                <div
                                                    class="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-brand border-t-transparent rounded-full animate-spin"
                                                ></div>
                                            {/if}
                                        </div>
                                    </div>

                                    <div class="space-y-1.5 md:col-span-3">
                                        <label
                                            for="reg-street"
                                            class="text-text-secondary text-[10px] font-bold uppercase tracking-widest ml-1"
                                        >
                                            Rua / Logradouro <span
                                                class="text-brand"
                                            >
                                                *
                                            </span>
                                        </label>
                                        <input
                                            id="reg-street"
                                            bind:value={formData.address.street}
                                            type="text"
                                            maxlength="255"
                                            required
                                            placeholder="Ex: Av. Mato Grosso"
                                            class="w-full bg-bg-primary/50 border border-border-ui rounded-2xl p-4 text-text-primary focus:border-brand outline-none transition-all placeholder:text-text-secondary/60"
                                        />
                                    </div>

                                    <div class="space-y-1.5 md:col-span-1">
                                        <label
                                            for="reg-number"
                                            class="text-text-secondary text-[10px] font-bold uppercase tracking-widest ml-1"
                                        >
                                            Número
                                        </label>
                                        <input
                                            id="reg-number"
                                            bind:value={formData.address.number}
                                            type="text"
                                            maxlength="50"
                                            placeholder="S/N"
                                            class="w-full bg-bg-primary/50 border border-border-ui rounded-2xl p-4 text-text-primary focus:border-brand outline-none transition-all placeholder:text-text-secondary/60"
                                        />
                                    </div>

                                    <div class="space-y-1.5 md:col-span-6">
                                        <label
                                            for="reg-complement"
                                            class="text-text-secondary text-[10px] font-bold uppercase tracking-widest ml-1"
                                        >
                                            Complemento
                                        </label>
                                        <input
                                            id="reg-complement"
                                            bind:value={
                                                formData.address.complement
                                            }
                                            type="text"
                                            maxlength="255"
                                            placeholder="Ex: Apto 204, Bloco B (opcional)"
                                            class="w-full bg-bg-primary/50 border border-border-ui rounded-2xl p-4 text-text-primary focus:border-brand outline-none transition-all placeholder:text-text-secondary/60"
                                        />
                                    </div>

                                    <div class="space-y-1.5 md:col-span-3">
                                        <label
                                            for="reg-neighborhood"
                                            class="text-text-secondary text-[10px] font-bold uppercase tracking-widest ml-1"
                                        >
                                            Bairro <span class="text-brand">
                                                *
                                            </span>
                                        </label>
                                        <input
                                            id="reg-neighborhood"
                                            bind:value={
                                                formData.address.neighborhood
                                            }
                                            type="text"
                                            maxlength="255"
                                            required
                                            placeholder="Ex: Primavera II"
                                            class="w-full bg-bg-primary/50 border border-border-ui rounded-2xl p-4 text-text-primary focus:border-brand outline-none transition-all placeholder:text-text-secondary/60"
                                        />
                                    </div>

                                    <div class="space-y-1.5 md:col-span-3">
                                        <label
                                            for="reg-city"
                                            class="text-text-secondary text-[10px] font-bold uppercase tracking-widest ml-1"
                                        >
                                            Cidade <span class="text-brand">
                                                *
                                            </span>
                                        </label>
                                        <input
                                            id="reg-city"
                                            bind:value={formData.address.city}
                                            type="text"
                                            maxlength="255"
                                            required
                                            placeholder="Ex: Primavera do Leste"
                                            class="w-full bg-bg-primary/50 border border-border-ui rounded-2xl p-4 text-text-primary focus:border-brand outline-none transition-all placeholder:text-text-secondary/60"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div class="space-y-1.5">
                                <label
                                    for="reg-password"
                                    class="text-text-secondary text-[10px] font-bold uppercase tracking-widest ml-1"
                                >
                                    Senha <span class="text-brand">*</span>
                                </label>
                                <input
                                    id="reg-password"
                                    bind:value={formData.password}
                                    type="password"
                                    minlength="8"
                                    maxlength="32"
                                    required
                                    class="w-full bg-bg-primary/50 border border-border-ui rounded-2xl p-4 text-text-primary focus:border-brand outline-none transition-all placeholder:text-text-secondary/60"
                                    placeholder="••••••••"
                                />
                            </div>

                            <div class="space-y-1.5">
                                <label
                                    for="confirm-password"
                                    class="text-text-secondary text-[10px] font-bold uppercase tracking-widest ml-1"
                                >
                                    Confirme a Senha <span class="text-brand">
                                        *
                                    </span>
                                </label>
                                <input
                                    id="confirm-password"
                                    bind:value={formData.password_confirmation}
                                    type="password"
                                    minlength="8"
                                    maxlength="32"
                                    required
                                    class="w-full bg-bg-primary/50 border border-border-ui rounded-2xl p-4 text-text-primary focus:border-brand outline-none transition-all placeholder:text-text-secondary/60"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>

                        <!-- Rodapé do formulário: Aviso de obrigatoriedade e Botão de Envio -->
                        <div class="pt-6">
                            <p
                                class="text-[10px] text-text-secondary/60 text-center uppercase tracking-widest font-bold mb-4"
                            >
                                Campos marcados com <span class="text-brand">
                                    *
                                </span> são obrigatórios.
                            </p>
                            <button
                                type="submit"
                                disabled={loading}
                                class="w-full bg-brand text-white p-5 rounded-2xl font-black uppercase tracking-widest hover:brightness-110 active:scale-95 transition-all disabled:opacity-50"
                            >
                                {loading
                                    ? "Cadastrando..."
                                    : "Confirmar Cadastro"}
                            </button>
                        </div>
                    </form>

                    <footer class="mt-10 text-center">
                        <button
                            onclick={() => goto("/?login=true")}
                            class="text-text-secondary text-sm hover:text-text-primary transition-all"
                        >
                            Já tem uma conta? <span
                                class="text-brand font-black hover:underline"
                            >
                                Faça login
                            </span>
                        </button>
                    </footer>
                {/if}
            </div>
        </div>
    </div>
</div>

<Modal {modalState} {closeModal} />

<style>
    .no-scrollbar::-webkit-scrollbar {
        display: none;
    }
    .no-scrollbar {
        -ms-overflow-style: none;
        scrollbar-width: none;
    }
</style>
