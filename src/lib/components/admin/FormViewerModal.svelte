<script>
    import { untrack } from "svelte";
    import { API_URL } from "$lib/services/api.js";

    let {
        isOpen = false,
        subscription = null,
        token = "",
        onClose = null,
        onFormReturned = null,
        showModal = null,
    } = $props();

    /** @type {any[]} */
    let answers = $state([]);
    let loadingAnswers = $state(false);
    let isReturningForm = $state(false);
    let returnInstructions = $state("");
    /** @type {number[]} */
    let returnedFields = $state([]);
    let submittingReturn = $state(false);

    let fetchSeq = 0;

    $effect(() => {
        const open = isOpen;
        const subId = subscription?.id ?? null;
        const preloadedAnswers = Array.isArray(subscription?.answers)
            ? subscription.answers
            : null;
        const hasAnswered = subscription?.has_answered_form;

        untrack(() => {
            isReturningForm = false;
            returnInstructions = "";
            returnedFields = [];

            if (!open || !subId) {
                answers = [];
                loadingAnswers = false;
                return;
            }

            if (preloadedAnswers) {
                answers = preloadedAnswers;
                loadingAnswers = false;
                return;
            }

            if (hasAnswered === false) {
                answers = [];
                loadingAnswers = false;
                return;
            }

            fetchAnswers(subId);
        });
    });

    /** @param {number | string} preRegistrationId */
    async function fetchAnswers(preRegistrationId) {
        const currentSeq = ++fetchSeq;
        loadingAnswers = true;
        answers = [];

        try {
            const res = await fetch(
                `${API_URL}/v1/answers?pre_registration_id=${preRegistrationId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        Accept: "application/json",
                    },
                },
            );
            if (currentSeq !== fetchSeq) return;

            if (res.ok) {
                const data = await res.json();
                answers = data.data || [];
            } else {
                const errData = await res.json().catch(() => ({}));
                if (showModal) {
                    showModal(
                        "error",
                        errData.message ||
                            "Erro ao buscar respostas do formulário.",
                    );
                }
            }
        } catch (err) {
            if (currentSeq !== fetchSeq) return;
            console.error(err);
            if (showModal) {
                showModal(
                    "error",
                    "Erro de conexão ao buscar respostas do formulário.",
                );
            }
        } finally {
            if (currentSeq === fetchSeq) {
                loadingAnswers = false;
            }
        }
    }

    function handleClose() {
        isReturningForm = false;
        returnInstructions = "";
        returnedFields = [];
        if (onClose) onClose();
    }

    function startReturnForm() {
        isReturningForm = true;
        returnInstructions = "";
        returnedFields = [];
    }

    function cancelReturnForm() {
        isReturningForm = false;
        returnInstructions = "";
        returnedFields = [];
    }

    /**
     * @param {number} questionId
     * @param {boolean} checked
     */
    function handleFieldToggle(questionId, checked) {
        if (checked) {
            if (!returnedFields.includes(questionId)) {
                returnedFields = [...returnedFields, questionId];
            }
        } else {
            returnedFields = returnedFields.filter((id) => id !== questionId);
        }
    }

    async function executeReturnForm() {
        if (!subscription?.id) return;

        if (!returnInstructions.trim()) {
            if (showModal) {
                showModal(
                    "error",
                    "Por favor, preencha as instruções para o usuário.",
                );
            }
            return;
        }
        if (returnedFields.length === 0) {
            if (showModal) {
                showModal(
                    "error",
                    "Por favor, selecione ao menos uma resposta para o usuário corrigir.",
                );
            }
            return;
        }

        try {
            submittingReturn = true;
            const res = await fetch(
                `${API_URL}/v1/subscriptions/${subscription.id}/return-form`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                        Accept: "application/json",
                    },
                    body: JSON.stringify({
                        return_instructions: returnInstructions.trim(),
                        returned_fields: returnedFields,
                    }),
                },
            );

            if (res.ok) {
                if (showModal) {
                    showModal("success", "Formulário devolvido com sucesso!");
                }
                handleClose();
                if (onFormReturned) {
                    onFormReturned();
                }
            } else {
                const errData = await res.json().catch(() => ({}));
                const errorMessage = errData.errors
                    ? Object.values(errData.errors)[0]?.[0]
                    : errData.message;
                if (showModal) {
                    showModal(
                        "error",
                        errorMessage || "Erro ao devolver o formulário.",
                    );
                }
            }
        } catch (err) {
            console.error(err);
            if (showModal) {
                showModal("error", "Erro de conexão ao devolver formulário.");
            }
        } finally {
            submittingReturn = false;
        }
    }
</script>

{#if isOpen && subscription}
    <div
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
    >
        <div
            class="bg-bg-secondary w-full max-w-3xl max-h-[90vh] rounded-[2rem] shadow-2xl overflow-hidden flex flex-col border border-border-ui"
        >
            <div
                class="p-6 border-b border-border-ui flex items-center justify-between gap-4 bg-bg-primary/50"
            >
                <div class="min-w-0">
                    <div class="flex flex-wrap items-center gap-3">
                        <h3 class="text-2xl font-black text-text-primary">
                            Formulário de {subscription.user?.name || "Campista"}
                        </h3>
                        {#if subscription.is_form_returned}
                            <span
                                class="px-3 py-1 bg-amber-500/10 text-amber-600 rounded-full text-xs font-bold uppercase tracking-widest"
                                >Devolvido</span
                            >
                        {:else if subscription.is_apto}
                            <span
                                class="px-3 py-1 bg-green-500/10 text-green-600 rounded-full text-xs font-bold uppercase tracking-widest"
                                >Apto</span
                            >
                        {/if}
                    </div>
                    <p class="text-text-secondary text-sm font-medium mt-1">
                        Visualize as respostas enviadas pelo campista ou devolva o
                        formulário para correção.
                    </p>
                </div>
                <button
                    type="button"
                    onclick={handleClose}
                    aria-label="Fechar formulário"
                    class="p-2 text-text-secondary hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-colors cursor-pointer shrink-0"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2.5"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        ><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg
                    >
                </button>
            </div>

            <div class="p-6 overflow-y-auto flex-1 bg-bg-primary">
                {#if loadingAnswers}
                    <div class="flex justify-center items-center py-12">
                        <div
                            class="w-10 h-10 border-4 border-brand border-t-transparent rounded-full animate-spin"
                        ></div>
                    </div>
                {:else if answers.length > 0}
                    {#if isReturningForm}
                        <div
                            class="mb-6 p-6 bg-red-500/10 border border-red-500/20 rounded-2xl"
                        >
                            <h4 class="text-xl font-black text-red-500 mb-4">
                                Devolver Formulário
                            </h4>
                            <div class="mb-4">
                                <label
                                    for="shared-return-instructions-input"
                                    class="block text-sm font-bold text-text-primary mb-2"
                                    >Instruções para o usuário</label
                                >
                                <textarea
                                    id="shared-return-instructions-input"
                                    bind:value={returnInstructions}
                                    rows="3"
                                    placeholder="Ex: Por favor, melhore a resposta da pergunta X..."
                                    class="w-full bg-bg-secondary border-2 border-border-ui text-text-primary p-4 rounded-xl focus:border-red-500 transition-all outline-none"
                                ></textarea>
                            </div>
                            <p class="text-sm font-bold text-text-secondary mb-2">
                                Selecione abaixo quais campos o usuário poderá
                                editar:
                            </p>
                        </div>
                    {:else if subscription.is_form_returned}
                        <div
                            class="mb-6 p-4 bg-amber-500/10 border border-amber-500/25 rounded-2xl"
                        >
                            <p class="text-sm font-bold text-amber-600">
                                Este formulário já foi devolvido para correção e
                                aguarda reenvio pelo campista.
                            </p>
                        </div>
                    {/if}

                    <div class="space-y-6">
                        {#each answers as answer}
                            <div
                                class="bg-bg-secondary p-5 rounded-2xl border {isReturningForm &&
                                returnedFields.includes(answer.question_id)
                                    ? 'border-red-500'
                                    : 'border-border-ui'} flex gap-4 transition-all"
                            >
                                {#if isReturningForm}
                                    <div class="pt-1">
                                        <input
                                            type="checkbox"
                                            class="w-6 h-6 text-red-500 rounded focus:ring-red-500 accent-red-500 cursor-pointer"
                                            checked={returnedFields.includes(
                                                answer.question_id,
                                            )}
                                            onchange={(e) =>
                                                handleFieldToggle(
                                                    answer.question_id,
                                                    e.currentTarget.checked,
                                                )}
                                        />
                                    </div>
                                {/if}
                                <div class="flex-1">
                                    <p class="text-sm font-black text-brand mb-2">
                                        {answer.question?.text ||
                                            "Pergunta não encontrada"}
                                    </p>
                                    <p
                                        class="text-text-primary whitespace-pre-wrap"
                                    >
                                        {answer.answer}
                                    </p>
                                </div>
                            </div>
                        {/each}
                    </div>
                {:else if subscription.has_answered_form === false}
                    <div class="text-center p-12">
                        <p class="text-text-secondary font-bold">
                            O usuário ainda não enviou o formulário.
                        </p>
                    </div>
                {:else}
                    <div class="text-center p-12">
                        <p class="text-text-secondary font-bold">
                            Nenhuma resposta encontrada.
                        </p>
                    </div>
                {/if}
            </div>

            <div
                class="p-6 border-t border-border-ui bg-bg-secondary flex justify-end gap-3"
            >
                {#if isReturningForm}
                    <button
                        type="button"
                        onclick={cancelReturnForm}
                        class="px-6 py-3 bg-bg-primary text-text-secondary font-bold rounded-xl border border-border-ui hover:bg-text-primary/5 transition-colors cursor-pointer"
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        onclick={executeReturnForm}
                        disabled={submittingReturn}
                        class="px-6 py-3 bg-red-500 text-white font-bold rounded-xl hover:brightness-110 transition-all disabled:opacity-50 cursor-pointer"
                    >
                        {submittingReturn
                            ? "Enviando..."
                            : "Confirmar Devolução"}
                    </button>
                {:else}
                    {#if answers.length > 0 && !subscription.is_form_returned}
                        <button
                            type="button"
                            onclick={startReturnForm}
                            class="px-6 py-3 bg-red-500/10 text-red-500 font-bold rounded-xl border border-red-500/20 hover:bg-red-500/20 transition-colors cursor-pointer"
                        >
                            Devolver Formulário
                        </button>
                    {/if}
                    <button
                        type="button"
                        onclick={handleClose}
                        class="px-6 py-3 bg-bg-primary text-text-secondary font-bold rounded-xl border border-border-ui hover:bg-text-primary/5 transition-colors cursor-pointer"
                    >
                        Fechar
                    </button>
                {/if}
            </div>
        </div>
    </div>
{/if}
