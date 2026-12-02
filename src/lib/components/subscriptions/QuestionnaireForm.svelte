<script>
    import { API_URL } from "$lib/services/api.js";
    import { onMount } from 'svelte';

    let {
        preRegistrationId,
        token,
        onBack,
        onSuccess,
        showModal,
        closeModal
    } = $props();

    let loading = $state(true);
    let submitting = $state(false);
    let error = $state("");
    
    /** @type {any} */
    let preRegistration = $state(null);
    /** @type {any[]} */
    let questions = $state([]);
    
    // Store answers as { question_id: answer_value }
    /** @type {Record<number, any>} */
    let formData = $state({});

    onMount(() => {
        fetchData();
    });

    /**
     * Verifica se uma pergunta condicional deve estar visível e obrigatória com base na resposta da pergunta pai
     * @param {any} q
     */
    function isQuestionApplicable(q) {
        if (!q.depends_on_option_id || !q.depends_on_option) {
            return true;
        }
        const parentOpt = q.depends_on_option;
        const parentQuestionId = parentOpt.question_id;
        const expectedText = String(parentOpt.text || "").trim();
        const currentParentVal = formData[parentQuestionId];

        if (Array.isArray(currentParentVal)) {
            return currentParentVal.map((v) => String(v).trim()).includes(expectedText);
        }
        return String(currentParentVal || "").trim() === expectedText;
    }

    /**
     * Verifica se a pergunta pode ser editada (formulário novo, campo devolvido ou filha condicional de campo devolvido)
     * @param {any} q
     */
    function isQuestionEditable(q) {
        if (!preRegistration?.is_form_returned) {
            return !preRegistration?.has_answered_form;
        }
        const returnedIds = Array.isArray(preRegistration.returned_fields)
            ? preRegistration.returned_fields.map(Number)
            : [];
        if (returnedIds.includes(Number(q.id))) {
            return true;
        }
        const parentQuestionId = q.depends_on_option?.question_id;
        if (parentQuestionId && returnedIds.includes(Number(parentQuestionId))) {
            return true;
        }
        return false;
    }

    async function fetchData() {
        try {
            loading = true;
            const subRes = await fetch(`${API_URL}/v1/subscriptions/${preRegistrationId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                },
            });

            if (!subRes.ok) throw new Error("Erro ao buscar detalhes da inscrição.");
            const subData = await subRes.json();
            preRegistration = subData.data;

            if (!preRegistration.event || !preRegistration.event.category) {
                throw new Error("A atividade desta inscrição não possui uma categoria com perguntas.");
            }

            const categoryId = preRegistration.event.category.id;

            const qRes = await fetch(`${API_URL}/v1/questions?category_id=${categoryId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                },
            });

            if (!qRes.ok) throw new Error("Erro ao buscar perguntas.");
            const qData = await qRes.json();
            questions = qData.data || [];
            
            questions.forEach(q => {
                formData[q.id] = q.type === 'Fechada (Múltipla Escolha)' ? [] : "";
            });

            if (preRegistration.is_form_returned || preRegistration.has_answered_form) {
                const ansRes = await fetch(`${API_URL}/v1/answers?pre_registration_id=${preRegistrationId}`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        Accept: "application/json",
                    },
                });
                
                if (ansRes.ok) {
                    const ansData = await ansRes.json();
                    if (ansData.data) {
                        ansData.data.forEach(ans => {
                            const q = questions.find(question => question.id === ans.question_id);
                            if (q) {
                                if (q.type === 'Fechada (Múltipla Escolha)') {
                                    formData[q.id] = ans.answer ? ans.answer.split(',').map(s => s.trim()).filter(Boolean) : [];
                                } else {
                                    formData[q.id] = ans.answer || "";
                                }
                            }
                        });
                    }
                }
            }

        } catch (err) {
            error = err.message || "Erro ao carregar o questionário.";
            if (showModal) {
                showModal("error", error);
            }
        } finally {
            loading = false;
        }
    }

    function requestSubmit(e) {
        e.preventDefault();

        // Valida perguntas visíveis e editáveis (especialmente opções fechadas radio/checkbox)
        for (const q of questions) {
            if (!isQuestionApplicable(q) || !isQuestionEditable(q)) continue;

            const ans = formData[q.id];
            const isEmpty = Array.isArray(ans)
                ? ans.length === 0
                : String(ans || "").trim() === "";

            if (isEmpty) {
                if (showModal) {
                    showModal("error", `Por favor, responda a pergunta obrigatória: "${q.text}"`);
                }
                return;
            }
        }

        showModal(
           "confirm", "Tem certeza que deseja enviar o formulário? Após o envio, as respostas não poderão ser alteradas.",
            () => {
                closeModal();
                performSubmit();
            }
        );
    }

    async function performSubmit() {
        try {
            submitting = true;
            error = "";

            const answersArray = questions.map(q => {
                if (!isQuestionApplicable(q)) {
                    return {
                        question_id: q.id,
                        answer: "",
                    };
                }
                let ans = formData[q.id];
                if (Array.isArray(ans)) {
                    ans = ans.join(', ');
                }
                return {
                    question_id: q.id,
                    answer: String(ans ?? "")
                };
            });

            const res = await fetch(`${API_URL}/v1/answers`, {
                method: "POST",
                headers: {
                   "Content-Type" : "application/json",
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                },
                body: JSON.stringify({
                    pre_registration_id: parseInt(preRegistrationId),
                    answers: answersArray
                })
            });

            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                const errorMessage = data.errors
                    ? Object.values(data.errors)[0]?.[0]
                    : data.message;
                throw new Error(errorMessage || "Erro ao enviar respostas.");
            }

            showModal("success", "Respostas enviadas com sucesso! Aguarde a avaliação dos conselheiros.", () => {
                if (onSuccess) onSuccess();
                else onBack();
            });
            
        } catch (err) {
            error = err.message || "Erro ao enviar respostas.";
            if (showModal) {
                showModal("error", error);
            }
        } finally {
            submitting = false;
        }
    }

    function handleCheckbox(questionId, value, checked) {
        if (!formData[questionId]) formData[questionId] = [];
        if (checked) {
            formData[questionId] = [...formData[questionId], value];
        } else {
            formData[questionId] = formData[questionId].filter(v => v !== value);
        }
    }
</script>

<div class="min-h-screen bg-bg-primary text-text-primary p-6 lg:p-12 font-sans">
    <div class="max-w-3xl mx-auto">
        <button
            onclick={onBack}
            class="flex items-center gap-2 text-text-secondary hover:text-brand transition-colors font-bold text-sm uppercase tracking-wider mb-8"
        >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6" /></svg>
            Voltar
        </button>

        <h1 class="text-4xl font-black mb-2">
            {preRegistration?.is_form_returned ? 'Corrigir Formulário' : 'Formulário de Inscrição'}
        </h1>
        {#if preRegistration && preRegistration.event}
            <h2 class="text-xl font-bold text-brand mb-2">{preRegistration.event.category?.name} - {preRegistration.event.name}</h2>
        {/if}
        <p class="text-text-secondary font-bold mb-10">
            {preRegistration?.is_form_returned ? 'Corrija as respostas indicadas abaixo e envie novamente.' : 'Responda o questionário abaixo para prosseguir com a confirmação da sua inscrição.'}
        </p>

        {#if preRegistration?.is_form_returned && preRegistration?.return_instructions}
            <div class="mb-10 bg-red-500/10 border border-red-500/20 p-6 rounded-3xl">
                <h3 class="text-red-500 font-black text-lg mb-2 flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                    Instruções da Equipe
                </h3>
                <p class="text-text-primary font-medium whitespace-pre-wrap">{preRegistration.return_instructions}</p>
            </div>
        {/if}

        {#if loading}
            <div class="flex justify-center items-center py-24">
                <div class="w-12 h-12 border-4 border-brand border-t-transparent rounded-full animate-spin"></div>
            </div>
        {:else if error}
            <div class="bg-red-500/10 border border-red-500/20 text-red-500 p-6 rounded-2xl mb-6 font-bold">
                {error}
            </div>
        {:else if questions.length === 0}
            <div class="bg-bg-secondary p-8 rounded-3xl text-center border-2 border-dashed border-border-ui">
                <p class="text-text-secondary font-bold">Nenhuma pergunta configurada para este acampamento.</p>
                <button
                    onclick={onBack}
                    class="mt-4 px-6 py-3 bg-brand text-white font-bold rounded-xl"
                >Voltar</button>
            </div>
        {:else}
            <form onsubmit={requestSubmit} class="space-y-8 bg-bg-secondary p-8 md:p-12 rounded-[3rem] shadow-xl border border-border-ui">
                {#each questions as q}
                    {#if isQuestionApplicable(q)}
                        {@const isEditable = isQuestionEditable(q)}
                        <div class="space-y-3 {isEditable ? '' : 'opacity-60 pointer-events-none grayscale'}">
                            <div class="text-lg font-black text-text-primary flex justify-between items-center gap-3">
                                <span>
                                    {q.text}
                                    <span class="text-brand">*</span>
                                </span>
                                {#if !isEditable}
                                    <span class="text-xs bg-bg-primary px-3 py-1 rounded-full text-text-secondary border border-border-ui uppercase tracking-widest shrink-0">
                                        Bloqueado
                                    </span>
                                {/if}
                            </div>

                            {#if q.type === 'Fechada (Única Escolha)' && q.options}
                                <div class="space-y-3 mt-4">
                                    {#each q.options as opt}
                                        <label class="flex items-center gap-3 p-4 border border-border-ui rounded-xl {isEditable ? 'cursor-pointer hover:bg-bg-primary' : 'cursor-not-allowed'} transition-colors">
                                            <input
                                                type="radio"
                                                name="question_{q.id}"
                                                value={opt.text}
                                                bind:group={formData[q.id]}
                                                disabled={!isEditable}
                                                class="w-5 h-5 text-brand focus:ring-brand accent-brand"
                                            />
                                            <span class="text-text-primary font-medium">{opt.text}</span>
                                        </label>
                                    {/each}
                                </div>
                            {:else if q.type === 'Fechada (Múltipla Escolha)' && q.options}
                                <div class="space-y-3 mt-4">
                                    {#each q.options as opt}
                                        <label class="flex items-center gap-3 p-4 border border-border-ui rounded-xl {isEditable ? 'cursor-pointer hover:bg-bg-primary' : 'cursor-not-allowed'} transition-colors">
                                            <input
                                                type="checkbox"
                                                value={opt.text}
                                                checked={Array.isArray(formData[q.id]) && formData[q.id].includes(opt.text)}
                                                onchange={(e) => handleCheckbox(q.id, opt.text, e.currentTarget.checked)}
                                                disabled={!isEditable}
                                                class="w-5 h-5 text-brand rounded focus:ring-brand accent-brand"
                                            />
                                            <span class="text-text-primary font-medium">{opt.text}</span>
                                        </label>
                                    {/each}
                                </div>
                            {:else}
                                <textarea 
                                    required={isEditable}
                                    bind:value={formData[q.id]}
                                    disabled={!isEditable}
                                    rows="4"
                                    class="w-full bg-bg-primary border-2 border-border-ui rounded-xl px-4 py-3 text-text-primary focus:border-brand focus:outline-none transition-colors mt-4 {isEditable ? '' : 'cursor-not-allowed'}"
                                ></textarea>
                            {/if}
                        </div>
                    {/if}
                {/each}

                {#if !preRegistration?.has_answered_form || preRegistration?.is_form_returned}
                    <div class="pt-6 border-t border-border-ui flex justify-end">
                        <button
                            type="submit"
                            disabled={submitting}
                            class="px-8 py-4 bg-brand text-white font-black uppercase tracking-widest rounded-2xl hover:brightness-110 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                        >
                            {submitting ? 'Enviando...' : 'Enviar Respostas'}
                        </button>
                    </div>
                {/if}
            </form>
        {/if}
    </div>
</div>
