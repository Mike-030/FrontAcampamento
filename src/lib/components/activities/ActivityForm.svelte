<script>
    import { API_URL } from "$lib/services/api.js";
    import { onMount } from "svelte";
    import Modal from "../ui/Modal.svelte";

    let { event = null, onCancel, onDelete, token, onSaveSuccess } = $props();

    // Estado do formulário
    let loading = $state(false);
    let errorMessage = $state("");
    let activityType = $state("App\\Models\\Camping");

    // Categorias carregadas da API
    /** @type {any[]} */
    let categories = $state([]);
    let loadingCategories = $state(true);

    // Campos Gerais da Activity
    let formData = $state({
        name: "",
        place: "",
        start_date: "",
        duration_days: 1,
        total_vacancies: 0,
        image: "",
        category_id: "",
    });

    // Campos Específicos - Evento (tabela events)
    // is_paid_festival é auto-preenchido: ticket_price > 0
    let eventData = $state({
        minimal_age: 0,
        ticket_price: 0,
        sale_start_date: "",
        payment_link: "",
    });

    // Campos Específicos - Acampamento (tabela campings)
    // minimal_age, maximal_age e raffle_*_vacancies são auto-preenchidos pelo backend
    let campingData = $state({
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
        servant_payment_date: "",
    });

    // Vagas por setor para acampamento
    /** @type {any[]} */
    let sectorVacancies = $state([]);

    // Apenas categorias de acampamento (eventos são auto-atribuídos pelo backend)
    let filteredCategories = $derived(
        categories.filter((c) => c.type === "Acampamento"),
    );

    // Indicador de evento pago (auto: ticket_price > 0)
    let isPaidEvent = $derived(Number(eventData.ticket_price) > 0);

    let isUnlimitedVacancies = $derived(Number(formData.total_vacancies) <= 0);

    let modalState = $state({
        isOpen: false,
        type: "error",
        title: "",
        message: "",
        onConfirm: null,
    });

    /**
     * @param {"error"|"success"|"confirm"|"info"} type
     * @param {string} message
     * @param {(() => void)|null} [onConfirm]
     * @param {string} [title]
     */
    function showModal(type, message, onConfirm = null, title = "") {
        modalState = { isOpen: true, type, title, message, onConfirm };
    }

    function closeModal() {
        modalState.isOpen = false;
    }

    // Hierarquia cronológica das datas de acampamento (da mais alta para a mais baixa).
    // Datas abaixo na hierarquia não podem ser anteriores às datas mais altas.
    /** @type {{ key: keyof typeof campingData, label: string, errorTitle: string, required: boolean }[]} */
    const CAMPER_DATE_HIERARCHY = [
        {
            key: "raffle_camper_subscription_start_date",
            label: "Início Inscrição (Sorteio)",
            errorTitle: "Início da Inscrição Inválido (Campistas)",
            required: true,
        },
        {
            key: "raffle_camper_subscription_end_date",
            label: "Fim Inscrição (Sorteio)",
            errorTitle: "Fim da Inscrição Inválido (Campistas)",
            required: true,
        },
        {
            key: "raffle_camper_date",
            label: "Data do Sorteio",
            errorTitle: "Data do Sorteio Inválida (Campistas)",
            required: true,
        },
        {
            key: "camper_registration_start_date",
            label: "Início Registro (Geral)",
            errorTitle: "Início do Registro Inválido (Campistas)",
            required: true,
        },
        {
            key: "camper_registration_end_date",
            label: "Fim Registro (Geral)",
            errorTitle: "Fim do Registro Inválido (Campistas)",
            required: true,
        },
        {
            key: "camper_payment_date",
            label: "Data Limite de Pgto",
            errorTitle: "Data Limite de Pagamento Inválida (Campistas)",
            required: false,
        },
    ];

    /** @type {{ key: keyof typeof campingData, label: string, errorTitle: string, required: boolean }[]} */
    const SERVANT_DATE_HIERARCHY = [
        {
            key: "raffle_servant_subscription_start_date",
            label: "Início Inscrição (Sorteio)",
            errorTitle: "Início da Inscrição Inválido (Servos)",
            required: true,
        },
        {
            key: "raffle_servant_subscription_end_date",
            label: "Fim Inscrição (Sorteio)",
            errorTitle: "Fim da Inscrição Inválido (Servos)",
            required: true,
        },
        {
            key: "raffle_servant_date",
            label: "Data do Sorteio",
            errorTitle: "Data do Sorteio Inválida (Servos)",
            required: true,
        },
        {
            key: "servant_registration_start_date",
            label: "Início Registro (Geral)",
            errorTitle: "Início do Registro Inválido (Servos)",
            required: true,
        },
        {
            key: "servant_registration_end_date",
            label: "Fim Registro (Geral)",
            errorTitle: "Fim do Registro Inválido (Servos)",
            required: true,
        },
        {
            key: "servant_payment_date",
            label: "Data Limite de Pgto",
            errorTitle: "Data Limite de Pagamento Inválida (Servos)",
            required: false,
        },
    ];

    /** @param {any} raw */
    function toDateInputValue(raw) {
        if (!raw) return "";
        const str = String(raw).trim();
        const match = str.match(/^(\d{4}-\d{2}-\d{2})/);
        if (match) return match[1];
        const parsed = new Date(str);
        return Number.isNaN(parsed.getTime())
            ? ""
            : parsed.toISOString().slice(0, 10);
    }

    /** @param {any} value */
    function isValidDateStr(value) {
        if (typeof value !== "string") return false;
        const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
        if (!match) return false;
        return Number(match[1]) >= 1000;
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
        return (
            value === "" ||
            value === null ||
            value === undefined ||
            Number.isNaN(Number(value))
        );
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
            if (isValidDateStr(val) && (!minDate || val > minDate)) {
                minDate = val;
            }
        }
        return minDate || undefined;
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
                if (!violatedHigher || higherVal >= violatedHigher.value) {
                    violatedHigher = {
                        label: higherItem.label,
                        value: higherVal,
                    };
                }
            }
        }

        if (!violatedHigher) return null;

        return {
            title: lowerItem.errorTitle,
            message: `Em ${groupLabel}, a data "${lowerItem.label}" (${formatDateBR(lowerVal)}) não pode ser anterior à data "${violatedHigher.label}" (${formatDateBR(violatedHigher.value)}).`,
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

    /**
     * Valida a alteração de uma data na hierarquia e exibe o modal de erro correspondente.
     * @param {string} groupLabel
     * @param {{ key: keyof typeof campingData, label: string, errorTitle: string, required: boolean }[]} hierarchy
     * @param {number} changedIndex
     */
    function handleCampingDateChange(groupLabel, hierarchy, changedIndex) {
        const changedItem = hierarchy[changedIndex];
        const changedVal = String(campingData[changedItem.key] || "");
        if (!isValidDateStr(changedVal)) return;

        // 1. Verifica se a data selecionada ficou anterior a alguma data acima na hierarquia
        const upperViolation = getDateFieldViolation(
            groupLabel,
            hierarchy,
            changedIndex,
        );
        if (upperViolation) {
            errorMessage = upperViolation.message;
            showModal("error", upperViolation.message, null, upperViolation.title);
            return;
        }

        // 2. Verifica se avançar esta data deixou alguma data abaixo na hierarquia anterior a ela
        for (let lowerIdx = changedIndex + 1; lowerIdx < hierarchy.length; lowerIdx++) {
            const lowerItem = hierarchy[lowerIdx];
            const lowerVal = String(campingData[lowerItem.key] || "");
            if (isValidDateStr(lowerVal) && lowerVal < changedVal) {
                const msg = `Em ${groupLabel}, a data "${lowerItem.label}" (${formatDateBR(lowerVal)}) ficou anterior à data "${changedItem.label}" (${formatDateBR(changedVal)}). Ajuste as datas para respeitar a hierarquia.`;
                errorMessage = msg;
                showModal("error", msg, null, lowerItem.errorTitle);
                return;
            }
        }

        errorMessage = "";
    }

    /**
     * Valida imediatamente se a taxa informada ficou menor que 0 e exibe modal de erro dedicado.
     * @param {"camper"|"servant"|"event"} feeType
     */
    function handleFeeChange(feeType) {
        if (feeType === "camper" && isNegativeNumber(campingData.camper_fee)) {
            const msg =
                "A Taxa de Inscrição de Campistas não pode ser menor que R$ 0,00. Informe um valor igual ou maior que zero.";
            errorMessage = msg;
            showModal(
                "error",
                msg,
                null,
                "Taxa de Inscrição Inválida (Campistas)",
            );
            return;
        }
        if (feeType === "servant" && isNegativeNumber(campingData.servant_fee)) {
            const msg =
                "A Taxa de Inscrição de Servos não pode ser menor que R$ 0,00. Informe um valor igual ou maior que zero.";
            errorMessage = msg;
            showModal("error", msg, null, "Taxa de Inscrição Inválida (Servos)");
            return;
        }
        if (feeType === "event" && isNegativeNumber(eventData.ticket_price)) {
            const msg =
                "O Preço do Ingresso do Evento não pode ser menor que R$ 0,00. Informe um valor igual ou maior que zero.";
            errorMessage = msg;
            showModal("error", msg, null, "Preço do Ingresso Inválido");
            return;
        }

        errorMessage = "";
    }

    /**
     * Valida todo o formulário antes do envio e retorna o erro específico para exibição em modal.
     * @returns {{ valid: true } | { valid: false, title: string, message: string }}
     */
    function validateActivityForm() {
        // 1. Validação de taxas negativas (prioritária para exibir o modal específico de cada taxa)
        if (activityType === "App\\Models\\Camping") {
            if (isNegativeNumber(campingData.camper_fee)) {
                return {
                    valid: false,
                    title: "Taxa de Inscrição Inválida (Campistas)",
                    message:
                        "A Taxa de Inscrição de Campistas não pode ser menor que R$ 0,00. Informe um valor igual ou maior que zero.",
                };
            }
            if (isNegativeNumber(campingData.servant_fee)) {
                return {
                    valid: false,
                    title: "Taxa de Inscrição Inválida (Servos)",
                    message:
                        "A Taxa de Inscrição de Servos não pode ser menor que R$ 0,00. Informe um valor igual ou maior que zero.",
                };
            }

            // 2. Validação da hierarquia de datas (Campistas e Servos)
            const groups = [
                { groupLabel: "Campistas", hierarchy: CAMPER_DATE_HIERARCHY },
                { groupLabel: "Servos", hierarchy: SERVANT_DATE_HIERARCHY },
            ];

            for (const { groupLabel, hierarchy } of groups) {
                for (let i = 0; i < hierarchy.length; i++) {
                    const item = hierarchy[i];
                    const rawVal = String(campingData[item.key] || "");
                    if (rawVal && !isValidDateStr(rawVal)) {
                        return {
                            valid: false,
                            title: item.errorTitle,
                            message: `Em ${groupLabel}, a data "${item.label}" está inválida. Informe uma data completa válida.`,
                        };
                    }
                    if (i > 0) {
                        const violation = getDateFieldViolation(
                            groupLabel,
                            hierarchy,
                            i,
                        );
                        if (violation) {
                            return {
                                valid: false,
                                title: violation.title,
                                message: violation.message,
                            };
                        }
                    }
                }
            }
        } else if (activityType === "App\\Models\\Event") {
            if (isNegativeNumber(eventData.ticket_price)) {
                return {
                    valid: false,
                    title: "Preço do Ingresso Inválido",
                    message:
                        "O Preço do Ingresso do Evento não pode ser menor que R$ 0,00. Informe um valor igual ou maior que zero.",
                };
            }
        }

        // 3. Campos gerais obrigatórios
        if (!String(formData.name || "").trim()) {
            return {
                valid: false,
                title: "Campo Obrigatório",
                message: "Informe o Nome da Atividade.",
            };
        }
        if (!String(formData.place || "").trim()) {
            return {
                valid: false,
                title: "Campo Obrigatório",
                message: "Informe o Local da Atividade.",
            };
        }
        if (!formData.start_date || !isValidDateStr(formData.start_date)) {
            return {
                valid: false,
                title: "Data de Início Obrigatória",
                message: "Informe uma Data de Início válida para a atividade.",
            };
        }
        if (
            isEmptyNumber(formData.duration_days) ||
            Number(formData.duration_days) < 1
        ) {
            return {
                valid: false,
                title: "Duração Inválida",
                message: "A Duração (Dias) deve ser de pelo menos 1 dia.",
            };
        }

        // 4. Campos específicos obrigatórios
        if (activityType === "App\\Models\\Camping") {
            if (!formData.category_id) {
                return {
                    valid: false,
                    title: "Categoria Obrigatória",
                    message: "Selecione uma Categoria para o acampamento.",
                };
            }
            if (
                isEmptyNumber(campingData.planned_man_vacancies) ||
                isNegativeNumber(campingData.planned_man_vacancies) ||
                isEmptyNumber(campingData.planned_woman_vacancies) ||
                isNegativeNumber(campingData.planned_woman_vacancies) ||
                isEmptyNumber(campingData.planned_couple_vacancies) ||
                isNegativeNumber(campingData.planned_couple_vacancies)
            ) {
                return {
                    valid: false,
                    title: "Vagas Planejadas Inválidas",
                    message:
                        "Informe valores válidos (maiores ou iguais a 0) para todas as Vagas Planejadas.",
                };
            }
            if (isEmptyNumber(campingData.camper_fee)) {
                return {
                    valid: false,
                    title: "Taxa de Inscrição Obrigatória (Campistas)",
                    message: "Informe o valor da Taxa de Inscrição de Campistas.",
                };
            }
            if (isEmptyNumber(campingData.servant_fee)) {
                return {
                    valid: false,
                    title: "Taxa de Inscrição Obrigatória (Servos)",
                    message: "Informe o valor da Taxa de Inscrição de Servos.",
                };
            }

            const requiredGroups = [
                { groupLabel: "Campistas", hierarchy: CAMPER_DATE_HIERARCHY },
                { groupLabel: "Servos", hierarchy: SERVANT_DATE_HIERARCHY },
            ];
            for (const { groupLabel, hierarchy } of requiredGroups) {
                for (const item of hierarchy) {
                    if (item.required && !campingData[item.key]) {
                        return {
                            valid: false,
                            title: `Data Obrigatória (${groupLabel})`,
                            message: `Em ${groupLabel}, informe a data "${item.label}".`,
                        };
                    }
                }
            }

            for (const sv of sectorVacancies) {
                if (
                    isEmptyNumber(sv.base_vacancies) ||
                    isNegativeNumber(sv.base_vacancies) ||
                    !Number.isInteger(Number(sv.base_vacancies))
                ) {
                    return {
                        valid: false,
                        title: "Vagas por Setor Inválidas",
                        message: `Informe um número inteiro igual ou maior que 0 para as vagas do setor "${sv.name}".`,
                    };
                }
            }
        } else if (activityType === "App\\Models\\Event") {
            if (
                isEmptyNumber(eventData.minimal_age) ||
                isNegativeNumber(eventData.minimal_age)
            ) {
                return {
                    valid: false,
                    title: "Idade Mínima Inválida",
                    message:
                        "Informe uma Idade Mínima válida (igual ou maior que 0).",
                };
            }
            if (isEmptyNumber(eventData.ticket_price)) {
                return {
                    valid: false,
                    title: "Preço do Ingresso Obrigatório",
                    message: "Informe o Preço do Ingresso do Evento.",
                };
            }
            if (
                !eventData.sale_start_date ||
                !isValidDateStr(eventData.sale_start_date)
            ) {
                return {
                    valid: false,
                    title: "Data Obrigatória",
                    message:
                        "Informe uma data válida para o Início das Vendas do Evento.",
                };
            }
            if (isNegativeNumber(formData.total_vacancies)) {
                return {
                    valid: false,
                    title: "Total de Vagas Inválido",
                    message:
                        "O Total de Vagas do Evento não pode ser menor que 0.",
                };
            }
        }

        return { valid: true };
    }

    onMount(async () => {
        await fetchCategories();

        if (event) {
            // Edit Mode
            formData = {
                name: event.name,
                place: event.place,
                start_date: toDateInputValue(event.start_date),
                duration_days: event.duration_days,
                total_vacancies: event.total_vacancies,
                image: event.image || "",
                category_id: event.category_id || "",
            };

            if (event.activitable_type?.includes("Event")) {
                activityType = "App\\Models\\Event";
                if (event.activitable) {
                    eventData = {
                        minimal_age: event.activitable.minimal_age || 0,
                        ticket_price: event.activitable.ticket_price || 0,
                        sale_start_date: toDateInputValue(
                            event.activitable.sale_start_date,
                        ),
                        payment_link: event.activitable.payment_link || "",
                    };
                }
            } else {
                activityType = "App\\Models\\Camping";
                if (event.activitable) {
                    campingData = {
                        notice: event.activitable.notice || "",
                        term: event.activitable.term || "",
                        camper_fee: event.activitable.camper_fee || 0,
                        servant_fee: event.activitable.servant_fee || 0,
                        planned_man_vacancies:
                            event.activitable.planned_man_vacancies || 0,
                        planned_woman_vacancies:
                            event.activitable.planned_woman_vacancies || 0,
                        planned_couple_vacancies:
                            event.activitable.planned_couple_vacancies || 0,
                        raffle_camper_subscription_start_date: "",
                        raffle_camper_subscription_end_date: "",
                        raffle_camper_date: "",
                        raffle_servant_subscription_start_date: "",
                        raffle_servant_subscription_end_date: "",
                        raffle_servant_date: "",
                        camper_registration_start_date: "",
                        camper_registration_end_date: "",
                        camper_payment_link:
                            event.activitable.camper_payment_link || "",
                        camper_payment_date: "",
                        servant_registration_start_date: "",
                        servant_registration_end_date: "",
                        servant_payment_link:
                            event.activitable.servant_payment_link || "",
                        servant_payment_date: "",
                    };
                    /** @type {(keyof typeof campingData)[]} */
                    const dateFields = [
                        "raffle_camper_subscription_start_date",
                        "raffle_camper_subscription_end_date",
                        "raffle_camper_date",
                        "raffle_servant_subscription_start_date",
                        "raffle_servant_subscription_end_date",
                        "raffle_servant_date",
                        "camper_registration_start_date",
                        "camper_registration_end_date",
                        "camper_payment_date",
                        "servant_registration_start_date",
                        "servant_registration_end_date",
                        "servant_payment_date",
                    ];
                    for (const field of dateFields) {
                        if (event.activitable[field]) {
                            // @ts-ignore
                            campingData[field] = toDateInputValue(
                                event.activitable[field],
                            );
                        }
                    }
                }
            }
        }
    });

    async function fetchCategories() {
        try {
            loadingCategories = true;
            const response = await fetch(`${API_URL}/v1/categories`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                },
            });
            const data = await response.json();
            if (response.ok) {
                categories = data.data || data || [];
            } else {
                showModal(
                    "error",
                    data.message || "Erro ao carregar categorias.",
                );
            }
        } catch (err) {
            console.error("Erro ao buscar categorias: ", err);
            showModal(
                "error",
                "Não foi possível conectar com o servidor para carregar as categorias.",
            );
        } finally {
            loadingCategories = false;
        }
    }

    $effect(() => {
        if (activityType === "App\\Models\\Camping" && formData.category_id) {
            fetchSectors(formData.category_id);
        }
    });

    /** @param {string|number} categoryId */
    async function fetchSectors(categoryId) {
        try {
            const res = await fetch(
                `${API_URL}/v1/categories/${categoryId}/sectors`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                },
            );
            if (res.ok) {
                const data = await res.json();
                sectorVacancies = data.data || [];
            } else {
                const errData = await res.json().catch(() => ({}));
                showModal(
                    "error",
                    errData.message || "Erro ao carregar os setores da categoria.",
                );
            }
        } catch (error) {
            console.error("Erro ao buscar setores da categoria", error);
            showModal(
                "error",
                "Não foi possível conectar com o servidor para carregar os setores.",
            );
        }
    }

    async function handleSubmit() {
        const validation = validateActivityForm();
        if (!validation.valid) {
            errorMessage = validation.message;
            showModal("error", validation.message, null, validation.title);
            return;
        }

        loading = true;
        errorMessage = "";

        try {
            const isEditing = !!event;

            if (activityType === "App\\Models\\Camping") {
                // Total de vagas = soma das vagas planejadas
                const man = Number(campingData.planned_man_vacancies || 0);
                const woman = Number(campingData.planned_woman_vacancies || 0);
                const couple = Number(
                    campingData.planned_couple_vacancies || 0,
                );
                formData.total_vacancies = man + woman + couple * 2;
            } else if (activityType === "App\\Models\\Event") {
                // Se total_vacancies <= 0, vagas ilimitadas (0)
                if (Number(formData.total_vacancies) <= 0) {
                    formData.total_vacancies = 0;
                }
            }

            const activitableData =
                activityType === "App\\Models\\Camping"
                    ? campingData
                    : eventData;

            const payload = {
                ...formData,
                activitable_type: activityType,
                activitable_data: activitableData,
                start_date: formData.start_date.includes("T")
                    ? formData.start_date.replace("T", " ") + ":00"
                    : formData.start_date + " 00:00:00",
            };

            const method = isEditing ? "PUT" : "POST";
            const url = isEditing
                ? `${API_URL}/v1/activities/${event.id}`
                : `${API_URL}/v1/activities`;

            const response = await fetch(url, {
                method,
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                const data = await response.json().catch(() => ({}));
                const firstErr = data.errors
                    ? Object.values(data.errors)[0]?.[0]
                    : data.message;
                throw new Error(firstErr || "Erro ao salvar a atividade.");
            }

            // Save sector vacancies if camping
            if (
                activityType === "App\\Models\\Camping" &&
                sectorVacancies.length > 0
            ) {
                const sectorResponses = await Promise.all(
                    sectorVacancies.map((sv) => {
                        const sectorId = sv.id ?? sv.sector_id;
                        const vacancies = Number(sv.base_vacancies ?? 0);
                        return fetch(
                            `${API_URL}/v1/categories/${formData.category_id}/sectors/${sectorId}`,
                            {
                                method: "PUT",
                                headers: {
                                    Authorization: `Bearer ${token}`,
                                    "Content-Type": "application/json",
                                    Accept: "application/json",
                                },
                                body: JSON.stringify({
                                    base_vacancies: vacancies,
                                    raffle_vacancies: vacancies,
                                }),
                            },
                        );
                    }),
                );
                if (sectorResponses.some((r) => !r.ok)) {
                    throw new Error(
                        "Atividade salva, mas houve erro ao atualizar as vagas de um ou mais setores.",
                    );
                }
            }

            onSaveSuccess();
        } catch (err) {
            const error = /** @type {Error} */ (err);
            errorMessage = error.message || "Erro ao salvar a atividade.";
            console.error(err);
            showModal("error", errorMessage);
        } finally {
            loading = false;
        }
    }
</script>

<div>
    <h2 class="text-3xl font-black mb-6">
        {event ? "Editar Atividade" : "Criar Atividade"}
    </h2>

    <div
        class="bg-bg-secondary p-8 rounded-[3rem] shadow-xl border border-border-ui relative"
    >
        {#if errorMessage}
            <div
                class="mb-8 p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-2xl text-sm font-bold"
            >
                {errorMessage}
            </div>
        {/if}

        <form
            novalidate
            onsubmit={(e) => {
                e.preventDefault();
                const validation = validateActivityForm();
                if (!validation.valid) {
                    errorMessage = validation.message;
                    showModal(
                        "error",
                        validation.message,
                        null,
                        validation.title,
                    );
                    return;
                }
                errorMessage = "";
                if (event) {
                    showModal(
                        "confirm",
                        "Tem certeza que deseja salvar as alterações nesta atividade?",
                        async () => {
                            closeModal();
                            await handleSubmit();
                        },
                    );
                } else {
                    handleSubmit();
                }
            }}
            class="space-y-12"
        >
            <!-- SECTION 1: TIPO -->
            <section>
                <h3
                    class="text-l font-black text-brand uppercase tracking-widest mb-6"
                >
                    1. Tipo de Atividade
                </h3>
                <div class="flex gap-4">
                    <label class="flex-1 cursor-pointer">
                        <input
                            type="radio"
                            bind:group={activityType}
                            value="App\Models\Camping"
                            class="hidden peer"
                            disabled={!!event}
                        />
                        <div
                            class="p-4 rounded-2xl border-2 border-border-ui bg-bg-primary text-center peer-checked:border-brand peer-checked:bg-brand/5 transition-all"
                        >
                            <span class="font-bold text-text-primary"
                                >Acampamento</span
                            >
                        </div>
                    </label>
                    <label class="flex-1 cursor-pointer">
                        <input
                            type="radio"
                            bind:group={activityType}
                            value="App\Models\Event"
                            class="hidden peer"
                            disabled={!!event}
                        />
                        <div
                            class="p-4 rounded-2xl border-2 border-border-ui bg-bg-primary text-center peer-checked:border-brand peer-checked:bg-brand/5 transition-all"
                        >
                            <span class="font-bold text-text-primary"
                                >Evento</span
                            >
                        </div>
                    </label>
                </div>
            </section>

            <!-- SECTION 2: GERAL -->
            <section>
                <h3
                    class="text-l font-black text-brand uppercase tracking-widest mb-6"
                >
                    2. Informações Gerais
                </h3>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label
                            for="act-name"
                            class="block text-[10px] uppercase font-bold text-text-secondary mb-2"
                            >Nome da Atividade *</label
                        >
                        <input
                            id="act-name"
                            type="text"
                            bind:value={formData.name}
                            required
                            class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none transition-all"
                        />
                    </div>
                    <div>
                        <label
                            for="act-place"
                            class="block text-[10px] uppercase font-bold text-text-secondary mb-2"
                            >Local *</label
                        >
                        <input
                            id="act-place"
                            type="text"
                            bind:value={formData.place}
                            required
                            class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none transition-all"
                        />
                    </div>
                    <div>
                        <label
                            for="act-start-date"
                            class="block text-[10px] uppercase font-bold text-text-secondary mb-2"
                            >Data de Início *</label
                        >
                        <input
                            id="act-start-date"
                            type="date"
                            bind:value={formData.start_date}
                            required
                            class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none transition-all"
                        />
                    </div>
                    <div>
                        <label
                            for="act-duration-days"
                            class="block text-[10px] uppercase font-bold text-text-secondary mb-2"
                            >Duração (Dias) *</label
                        >
                        <input
                            id="act-duration-days"
                            type="number"
                            bind:value={formData.duration_days}
                            required
                            min="1"
                            class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none transition-all"
                        />
                    </div>
                    <div>
                        <label
                            for="act-image"
                            class="block text-[10px] uppercase font-bold text-text-secondary mb-2"
                            >URL da Imagem</label
                        >
                        <input
                            id="act-image"
                            type="text"
                            bind:value={formData.image}
                            class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none transition-all"
                            placeholder="Link ou path da Imagem"
                        />
                    </div>

                    {#if activityType === "App\\Models\\Camping"}
                        <div>
                            <label
                                for="act-category"
                                class="block text-[10px] uppercase font-bold text-text-secondary mb-2"
                                >Categoria *</label
                            >
                            {#if loadingCategories}
                                <div
                                    class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-secondary animate-pulse"
                                >
                                    Carregando categorias...
                                </div>
                            {:else}
                                <select
                                    id="act-category"
                                    bind:value={formData.category_id}
                                    required
                                    class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none transition-all"
                                >
                                    <option value="" disabled
                                        >Selecione uma categoria</option
                                    >
                                    {#each filteredCategories as cat}
                                        <option value={cat.id}
                                            >{cat.name}</option
                                        >
                                    {/each}
                                </select>
                            {/if}
                        </div>
                    {/if}
                </div>
            </section>

            <!-- SECTION 3: ESPECIFICO -->
            <section>
                <h3
                    class="text-l font-black text-brand uppercase tracking-widest mb-6"
                >
                    3. Configurações Específicas
                </h3>

                {#if activityType === "App\\Models\\Event"}
                    <!-- ═══ EVENTO ═══ -->
                    <div
                        class="grid grid-cols-1 md:grid-cols-2 gap-6 bg-bg-primary/50 p-6 rounded-3xl border border-border-ui"
                    >
                        <div>
                            <label
                                for="evt-minimal-age"
                                class="block text-[10px] uppercase font-bold text-text-secondary mb-2"
                                >Idade Mínima</label
                            >
                            <input
                                id="evt-minimal-age"
                                type="number"
                                bind:value={eventData.minimal_age}
                                required
                                min="0"
                                class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none"
                            />
                        </div>
                        <div>
                            <label
                                for="evt-ticket-price"
                                class="block text-[10px] uppercase font-bold text-text-secondary mb-2"
                                >Preço do Ingresso (R$)</label
                            >
                            <input
                                id="evt-ticket-price"
                                type="number"
                                bind:value={eventData.ticket_price}
                                onchange={() => handleFeeChange("event")}
                                required
                                min="0"
                                class="w-full bg-bg-primary border rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none {isNegativeNumber(
                                    eventData.ticket_price,
                                )
                                    ? 'border-red-500'
                                    : 'border-border-ui'}"
                            />
                            {#if isNegativeNumber(eventData.ticket_price)}
                                <span
                                    class="text-[10px] text-red-500 font-bold mt-1 block"
                                    >O valor não pode ser menor que R$ 0,00.</span
                                >
                            {:else if isPaidEvent}
                                <span
                                    class="text-[10px] text-brand font-bold mt-1 block"
                                    >Evento Pago</span
                                >
                            {:else}
                                <span
                                    class="text-[10px] text-green-500 font-bold mt-1 block"
                                    >Evento Gratuito</span
                                >
                            {/if}
                        </div>
                        <div>
                            <label
                                for="evt-sale-start"
                                class="block text-[10px] uppercase font-bold text-text-secondary mb-2"
                                >Início das Vendas</label
                            >
                            <input
                                id="evt-sale-start"
                                type="date"
                                bind:value={eventData.sale_start_date}
                                required
                                class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none"
                            />
                        </div>
                        <div>
                            <label
                                for="evt-payment-link"
                                class="block text-[10px] uppercase font-bold text-text-secondary mb-2"
                                >Link de Pagamento</label
                            >
                            <input
                                id="evt-payment-link"
                                type="text"
                                bind:value={eventData.payment_link}
                                class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none"
                            />
                        </div>
                        <div>
                            <label
                                for="evt-total-vacancies"
                                class="block text-[10px] uppercase font-bold text-text-secondary mb-2"
                                >Total de Vagas</label
                            >
                            <input
                                id="evt-total-vacancies"
                                type="number"
                                bind:value={formData.total_vacancies}
                                min="0"
                                class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none"
                            />
                            {#if isUnlimitedVacancies}
                                <span
                                    class="text-[10px] text-text-secondary font-bold mt-1 block"
                                    >0 = Vagas ilimitadas</span
                                >
                            {/if}
                        </div>
                    </div>
                {:else}
                    <!-- ═══ ACAMPAMENTO ═══ -->
                    <div
                        class="bg-bg-primary/50 p-6 rounded-3xl border border-border-ui space-y-8"
                    >
                        <!-- GERAL (Links e Vagas) -->
                        <div>
                            <p
                                class="text-[10px] font-black text-brand uppercase tracking-widest mb-4"
                            >
                                Geral
                            </p>
                            <div
                                class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6"
                            >
                                <div>
                                    <label
                                        for="camp-notice"
                                        class="block text-[10px] uppercase font-bold text-text-secondary mb-2"
                                        >Link do Edital</label
                                    >
                                    <input
                                        id="camp-notice"
                                        type="text"
                                        bind:value={campingData.notice}
                                        class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none"
                                    />
                                </div>
                                <div>
                                    <label
                                        for="camp-term"
                                        class="block text-[10px] uppercase font-bold text-text-secondary mb-2"
                                        >Link dos Termos</label
                                    >
                                    <input
                                        id="camp-term"
                                        type="text"
                                        bind:value={campingData.term}
                                        class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none"
                                    />
                                </div>
                            </div>

                            <div>
                                <p
                                    class="block text-[10px] font-bold text-text-secondary mb-2 uppercase tracking-widest"
                                >
                                    Vagas Planejadas
                                </p>
                                <div
                                    class="grid grid-cols-1 md:grid-cols-3 gap-4"
                                >
                                    <div>
                                        <label
                                            for="camp-man-vacancies"
                                            class="block text-[10px] font-bold text-text-secondary mb-2"
                                            >Homem</label
                                        >
                                        <input
                                            id="camp-man-vacancies"
                                            type="number"
                                            bind:value={
                                                campingData.planned_man_vacancies
                                            }
                                            required
                                            min="0"
                                            class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label
                                            for="camp-woman-vacancies"
                                            class="block text-[10px] font-bold text-text-secondary mb-2"
                                            >Mulher</label
                                        >
                                        <input
                                            id="camp-woman-vacancies"
                                            type="number"
                                            bind:value={
                                                campingData.planned_woman_vacancies
                                            }
                                            required
                                            min="0"
                                            class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label
                                            for="camp-couple-vacancies"
                                            class="block text-[10px] font-bold text-text-secondary mb-2"
                                            >Casal</label
                                        >
                                        <input
                                            id="camp-couple-vacancies"
                                            type="number"
                                            bind:value={
                                                campingData.planned_couple_vacancies
                                            }
                                            required
                                            min="0"
                                            class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none"
                                        />
                                    </div>
                                </div>
                                <p
                                    class="text-[10px] text-text-secondary font-bold mt-2"
                                >
                                    As vagas de sorteio serão preenchidas
                                    automaticamente com os mesmos valores.
                                </p>
                            </div>
                        </div>

                        <div
                            class="grid grid-cols-1 xl:grid-cols-2 gap-8 border-t border-border-ui pt-8"
                        >
                            <!-- ÁREA DO CAMPISTA -->
                            <div
                                class="bg-bg-secondary p-6 rounded-2xl border border-border-ui"
                            >
                                <p
                                    class="text-xs font-black text-brand uppercase tracking-widest mb-6"
                                >
                                    Campistas
                                </p>
                                <div class="space-y-4">
                                    <div>
                                        <label
                                            for="camp-camper-fee"
                                            class="block text-[10px] uppercase font-bold text-text-secondary mb-2"
                                            >Taxa de Inscrição (R$)</label
                                        >
                                        <input
                                            id="camp-camper-fee"
                                            type="number"
                                            bind:value={campingData.camper_fee}
                                            onchange={() =>
                                                handleFeeChange("camper")}
                                            required
                                            min="0"
                                            step="0.01"
                                            class="w-full bg-bg-primary border rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none {isNegativeNumber(
                                                campingData.camper_fee,
                                            )
                                                ? 'border-red-500'
                                                : 'border-border-ui'}"
                                        />
                                        {#if isNegativeNumber(campingData.camper_fee)}
                                            <span
                                                class="text-[10px] text-red-500 font-bold mt-1 block"
                                                >O valor não pode ser menor que
                                                R$ 0,00.</span
                                            >
                                        {/if}
                                    </div>
                                    <div class="grid grid-cols-2 gap-4 pt-2">
                                        <div>
                                            <label
                                                for="camp-raffle-camper-start"
                                                class="block text-[10px] font-bold text-text-secondary mb-2"
                                                >Início Inscrição (Sorteio)</label
                                            >
                                            <input
                                                id="camp-raffle-camper-start"
                                                type="date"
                                                bind:value={
                                                    campingData.raffle_camper_subscription_start_date
                                                }
                                                onchange={() =>
                                                    handleCampingDateChange(
                                                        "Campistas",
                                                        CAMPER_DATE_HIERARCHY,
                                                        0,
                                                    )}
                                                required
                                                class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label
                                                for="camp-raffle-camper-end"
                                                class="block text-[10px] font-bold text-text-secondary mb-2"
                                                >Fim Inscrição (Sorteio)</label
                                            >
                                            <input
                                                id="camp-raffle-camper-end"
                                                type="date"
                                                bind:value={
                                                    campingData.raffle_camper_subscription_end_date
                                                }
                                                min={getMinDateForField(
                                                    CAMPER_DATE_HIERARCHY,
                                                    1,
                                                )}
                                                onchange={() =>
                                                    handleCampingDateChange(
                                                        "Campistas",
                                                        CAMPER_DATE_HIERARCHY,
                                                        1,
                                                    )}
                                                required
                                                class="w-full bg-bg-primary border rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none {isDateFieldInvalid(
                                                    CAMPER_DATE_HIERARCHY,
                                                    1,
                                                )
                                                    ? 'border-red-500'
                                                    : 'border-border-ui'}"
                                            />
                                        </div>
                                        <div class="col-span-2">
                                            <label
                                                for="camp-raffle-camper-date"
                                                class="block text-[10px] font-bold text-text-secondary mb-2"
                                                >Data do Sorteio</label
                                            >
                                            <input
                                                id="camp-raffle-camper-date"
                                                type="date"
                                                bind:value={
                                                    campingData.raffle_camper_date
                                                }
                                                min={getMinDateForField(
                                                    CAMPER_DATE_HIERARCHY,
                                                    2,
                                                )}
                                                onchange={() =>
                                                    handleCampingDateChange(
                                                        "Campistas",
                                                        CAMPER_DATE_HIERARCHY,
                                                        2,
                                                    )}
                                                required
                                                class="w-full bg-bg-primary border rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none {isDateFieldInvalid(
                                                    CAMPER_DATE_HIERARCHY,
                                                    2,
                                                )
                                                    ? 'border-red-500'
                                                    : 'border-border-ui'}"
                                            />
                                        </div>
                                    </div>
                                    <div
                                        class="grid grid-cols-2 gap-4 pt-4 mt-2 border-t border-border-ui"
                                    >
                                        <div>
                                            <label
                                                for="camp-camper-reg-start"
                                                class="block text-[10px] font-bold text-text-secondary mb-2"
                                                >Início Registro (Geral)</label
                                            >
                                            <input
                                                id="camp-camper-reg-start"
                                                type="date"
                                                bind:value={
                                                    campingData.camper_registration_start_date
                                                }
                                                min={getMinDateForField(
                                                    CAMPER_DATE_HIERARCHY,
                                                    3,
                                                )}
                                                onchange={() =>
                                                    handleCampingDateChange(
                                                        "Campistas",
                                                        CAMPER_DATE_HIERARCHY,
                                                        3,
                                                    )}
                                                required
                                                class="w-full bg-bg-primary border rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none {isDateFieldInvalid(
                                                    CAMPER_DATE_HIERARCHY,
                                                    3,
                                                )
                                                    ? 'border-red-500'
                                                    : 'border-border-ui'}"
                                            />
                                        </div>
                                        <div>
                                            <label
                                                for="camp-camper-reg-end"
                                                class="block text-[10px] font-bold text-text-secondary mb-2"
                                                >Fim Registro (Geral)</label
                                            >
                                            <input
                                                id="camp-camper-reg-end"
                                                type="date"
                                                bind:value={
                                                    campingData.camper_registration_end_date
                                                }
                                                min={getMinDateForField(
                                                    CAMPER_DATE_HIERARCHY,
                                                    4,
                                                )}
                                                onchange={() =>
                                                    handleCampingDateChange(
                                                        "Campistas",
                                                        CAMPER_DATE_HIERARCHY,
                                                        4,
                                                    )}
                                                required
                                                class="w-full bg-bg-primary border rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none {isDateFieldInvalid(
                                                    CAMPER_DATE_HIERARCHY,
                                                    4,
                                                )
                                                    ? 'border-red-500'
                                                    : 'border-border-ui'}"
                                            />
                                        </div>
                                        <div class="col-span-2">
                                            <label
                                                for="camp-camper-pay-link"
                                                class="block text-[10px] font-bold text-text-secondary mb-2"
                                                >Link de Pagamento</label
                                            >
                                            <input
                                                id="camp-camper-pay-link"
                                                type="text"
                                                bind:value={
                                                    campingData.camper_payment_link
                                                }
                                                class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary"
                                            />
                                        </div>
                                        <div class="col-span-2">
                                            <label
                                                for="camp-camper-pay-date"
                                                class="block text-[10px] font-bold text-text-secondary mb-2"
                                                >Data Limite de Pgto</label
                                            >
                                            <input
                                                id="camp-camper-pay-date"
                                                type="date"
                                                bind:value={
                                                    campingData.camper_payment_date
                                                }
                                                min={getMinDateForField(
                                                    CAMPER_DATE_HIERARCHY,
                                                    5,
                                                )}
                                                onchange={() =>
                                                    handleCampingDateChange(
                                                        "Campistas",
                                                        CAMPER_DATE_HIERARCHY,
                                                        5,
                                                    )}
                                                class="w-full bg-bg-primary border rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none {isDateFieldInvalid(
                                                    CAMPER_DATE_HIERARCHY,
                                                    5,
                                                )
                                                    ? 'border-red-500'
                                                    : 'border-border-ui'}"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- ÁREA DO SERVO -->
                            <div
                                class="bg-bg-secondary p-6 rounded-2xl border border-border-ui"
                            >
                                <p
                                    class="text-xs font-black text-brand uppercase tracking-widest mb-6"
                                >
                                    Servos
                                </p>
                                <div class="space-y-4">
                                    <div>
                                        <label
                                            for="camp-servant-fee"
                                            class="block text-[10px] uppercase font-bold text-text-secondary mb-2"
                                            >Taxa de Inscrição (R$)</label
                                        >
                                        <input
                                            id="camp-servant-fee"
                                            type="number"
                                            bind:value={campingData.servant_fee}
                                            onchange={() =>
                                                handleFeeChange("servant")}
                                            required
                                            min="0"
                                            step="0.01"
                                            class="w-full bg-bg-primary border rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none {isNegativeNumber(
                                                campingData.servant_fee,
                                            )
                                                ? 'border-red-500'
                                                : 'border-border-ui'}"
                                        />
                                        {#if isNegativeNumber(campingData.servant_fee)}
                                            <span
                                                class="text-[10px] text-red-500 font-bold mt-1 block"
                                                >O valor não pode ser menor que
                                                R$ 0,00.</span
                                            >
                                        {/if}
                                    </div>
                                    <div class="grid grid-cols-2 gap-4 pt-2">
                                        <div>
                                            <label
                                                for="camp-raffle-servant-start"
                                                class="block text-[10px] font-bold text-text-secondary mb-2"
                                                >Início Inscrição (Sorteio)</label
                                            >
                                            <input
                                                id="camp-raffle-servant-start"
                                                type="date"
                                                bind:value={
                                                    campingData.raffle_servant_subscription_start_date
                                                }
                                                onchange={() =>
                                                    handleCampingDateChange(
                                                        "Servos",
                                                        SERVANT_DATE_HIERARCHY,
                                                        0,
                                                    )}
                                                required
                                                class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label
                                                for="camp-raffle-servant-end"
                                                class="block text-[10px] font-bold text-text-secondary mb-2"
                                                >Fim Inscrição (Sorteio)</label
                                            >
                                            <input
                                                id="camp-raffle-servant-end"
                                                type="date"
                                                bind:value={
                                                    campingData.raffle_servant_subscription_end_date
                                                }
                                                min={getMinDateForField(
                                                    SERVANT_DATE_HIERARCHY,
                                                    1,
                                                )}
                                                onchange={() =>
                                                    handleCampingDateChange(
                                                        "Servos",
                                                        SERVANT_DATE_HIERARCHY,
                                                        1,
                                                    )}
                                                required
                                                class="w-full bg-bg-primary border rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none {isDateFieldInvalid(
                                                    SERVANT_DATE_HIERARCHY,
                                                    1,
                                                )
                                                    ? 'border-red-500'
                                                    : 'border-border-ui'}"
                                            />
                                        </div>
                                        <div class="col-span-2">
                                            <label
                                                for="camp-raffle-servant-date"
                                                class="block text-[10px] font-bold text-text-secondary mb-2"
                                                >Data do Sorteio</label
                                            >
                                            <input
                                                id="camp-raffle-servant-date"
                                                type="date"
                                                bind:value={
                                                    campingData.raffle_servant_date
                                                }
                                                min={getMinDateForField(
                                                    SERVANT_DATE_HIERARCHY,
                                                    2,
                                                )}
                                                onchange={() =>
                                                    handleCampingDateChange(
                                                        "Servos",
                                                        SERVANT_DATE_HIERARCHY,
                                                        2,
                                                    )}
                                                required
                                                class="w-full bg-bg-primary border rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none {isDateFieldInvalid(
                                                    SERVANT_DATE_HIERARCHY,
                                                    2,
                                                )
                                                    ? 'border-red-500'
                                                    : 'border-border-ui'}"
                                            />
                                        </div>
                                    </div>
                                    <div
                                        class="grid grid-cols-2 gap-4 pt-4 mt-2 border-t border-border-ui"
                                    >
                                        <div>
                                            <label
                                                for="camp-servant-reg-start"
                                                class="block text-[10px] font-bold text-text-secondary mb-2"
                                                >Início Registro (Geral)</label
                                            >
                                            <input
                                                id="camp-servant-reg-start"
                                                type="date"
                                                bind:value={
                                                    campingData.servant_registration_start_date
                                                }
                                                min={getMinDateForField(
                                                    SERVANT_DATE_HIERARCHY,
                                                    3,
                                                )}
                                                onchange={() =>
                                                    handleCampingDateChange(
                                                        "Servos",
                                                        SERVANT_DATE_HIERARCHY,
                                                        3,
                                                    )}
                                                required
                                                class="w-full bg-bg-primary border rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none {isDateFieldInvalid(
                                                    SERVANT_DATE_HIERARCHY,
                                                    3,
                                                )
                                                    ? 'border-red-500'
                                                    : 'border-border-ui'}"
                                            />
                                        </div>
                                        <div>
                                            <label
                                                for="camp-servant-reg-end"
                                                class="block text-[10px] font-bold text-text-secondary mb-2"
                                                >Fim Registro (Geral)</label
                                            >
                                            <input
                                                id="camp-servant-reg-end"
                                                type="date"
                                                bind:value={
                                                    campingData.servant_registration_end_date
                                                }
                                                min={getMinDateForField(
                                                    SERVANT_DATE_HIERARCHY,
                                                    4,
                                                )}
                                                onchange={() =>
                                                    handleCampingDateChange(
                                                        "Servos",
                                                        SERVANT_DATE_HIERARCHY,
                                                        4,
                                                    )}
                                                required
                                                class="w-full bg-bg-primary border rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none {isDateFieldInvalid(
                                                    SERVANT_DATE_HIERARCHY,
                                                    4,
                                                )
                                                    ? 'border-red-500'
                                                    : 'border-border-ui'}"
                                            />
                                        </div>
                                        <div class="col-span-2">
                                            <label
                                                for="camp-servant-pay-link"
                                                class="block text-[10px] font-bold text-text-secondary mb-2"
                                                >Link de Pagamento</label
                                            >
                                            <input
                                                id="camp-servant-pay-link"
                                                type="text"
                                                bind:value={
                                                    campingData.servant_payment_link
                                                }
                                                class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary"
                                            />
                                        </div>
                                        <div class="col-span-2">
                                            <label
                                                for="camp-servant-pay-date"
                                                class="block text-[10px] font-bold text-text-secondary mb-2"
                                                >Data Limite de Pgto</label
                                            >
                                            <input
                                                id="camp-servant-pay-date"
                                                type="date"
                                                bind:value={
                                                    campingData.servant_payment_date
                                                }
                                                min={getMinDateForField(
                                                    SERVANT_DATE_HIERARCHY,
                                                    5,
                                                )}
                                                onchange={() =>
                                                    handleCampingDateChange(
                                                        "Servos",
                                                        SERVANT_DATE_HIERARCHY,
                                                        5,
                                                    )}
                                                class="w-full bg-bg-primary border rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none {isDateFieldInvalid(
                                                    SERVANT_DATE_HIERARCHY,
                                                    5,
                                                )
                                                    ? 'border-red-500'
                                                    : 'border-border-ui'}"
                                            />
                                        </div>
                                    </div>

                                    {#if sectorVacancies.length > 0}
                                        <div
                                            class="pt-4 mt-2 border-t border-border-ui"
                                        >
                                            <p
                                                class="text-xs font-bold text-text-secondary uppercase tracking-widest mb-4"
                                            >
                                                Vagas por Setor
                                            </p>
                                            <div class="grid grid-cols-2 gap-4">
                                                {#each sectorVacancies as sv}
                                                    <div>
                                                        <label
                                                            for="sector-vac-{sv.sector_id ?? sv.id ?? sv.name}"
                                                            class="block text-[10px] font-bold text-text-secondary mb-2"
                                                            >{sv.name}</label
                                                        >
                                                        <input
                                                            id="sector-vac-{sv.sector_id ?? sv.id ?? sv.name}"
                                                            type="number"
                                                            bind:value={
                                                                sv.base_vacancies
                                                            }
                                                            min="0"
                                                            class="w-full bg-bg-primary border border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand outline-none"
                                                        />
                                                    </div>
                                                {/each}
                                            </div>
                                            <p
                                                class="text-[10px] text-text-secondary mt-2"
                                            >
                                                O número de vagas preenchido no
                                                sorteio usará esses mesmos
                                                valores.
                                            </p>
                                        </div>
                                    {/if}
                                </div>
                            </div>
                        </div>
                    </div>
                {/if}
            </section>

            <!-- BOTÕES -->
            <div
                class="pt-8 border-t border-border-ui flex justify-between items-center gap-4"
            >
                <div>
                    {#if event}
                        <button
                            type="button"
                            onclick={onDelete}
                            class="px-6 py-4 rounded-xl text-sm font-bold text-red-500 hover:bg-red-500 hover:text-white border border-red-500/20 hover:border-red-500 transition-all"
                        >
                            Excluir Atividade
                        </button>
                    {/if}
                </div>
                <div class="flex gap-4">
                    <button
                        type="button"
                        onclick={onCancel}
                        class="px-6 py-4 rounded-xl text-sm font-bold text-text-secondary hover:bg-bg-primary border border-border-ui transition-all"
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        class="px-8 py-4 bg-brand text-white rounded-xl text-sm font-black uppercase tracking-widest hover:brightness-110 transition-all disabled:opacity-50 flex items-center gap-3"
                    >
                        {loading ? "Salvando..." : "Salvar Atividade"}
                    </button>
                </div>
            </div>
        </form>
    </div>
</div>

<Modal {modalState} {closeModal} />
