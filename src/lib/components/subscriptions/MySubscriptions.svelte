<script>
    let {
        subscriptions = [],
        onGoToEvents,
        requestCancelSubscription,
        requestQuitSubscription = null,
        onOpenQuestionnaire,
        onPaySubscription,
        onUploadSubscriptionPhoto = null,
    } = $props();

    let mySubSearchQuery = $state("");
    /** @type {number | string | null} */
    let uploadingPhotoId = $state(null);

    let filteredMySubscriptions = $derived(
        subscriptions.filter(
            (sub) =>
                sub.event?.name &&
                sub.event.name
                    .toLowerCase()
                    .includes(mySubSearchQuery.toLowerCase()),
        ),
    );

    /** @param {any} sub */
    function isCampingSub(sub) {
        return sub.event?.activitable_type === "App\\Models\\Camping";
    }

    /** @param {any} sub */
    function isPaid(sub) {
        if (sub.paid_the_fee || sub.is_fee_paid) return true;
        // Eventos gratuitos não exigem pagamento
        if (!isCampingSub(sub)) {
            const price = Number(sub.event?.activitable?.ticket_price ?? 0);
            return price <= 0;
        }
        return false;
    }

    /**
     * Calcula rótulo e cor real do status da inscrição
     * @param {any} sub
     */
    function getStatusBadge(sub) {
        const camping = isCampingSub(sub);
        const paid = isPaid(sub);

        if (sub.is_quitter) {
            return {
                label: "Desistente / Rejeitada",
                tone: "bg-red-500/10 text-red-600 border-red-500/25",
            };
        }

        if (!camping) {
            if (!paid) {
                return {
                    label: "Pagamento Pendente",
                    tone: "bg-amber-500/10 text-amber-600 border-amber-500/25",
                };
            }
            return {
                label: "Inscrição Confirmada",
                tone: "bg-green-500/10 text-green-600 border-green-500/25",
            };
        }

        if (!paid) {
            return {
                label: "Pagamento Pendente",
                tone: "bg-amber-500/10 text-amber-600 border-amber-500/25",
            };
        }

        if (!sub.was_selected) {
            if (sub.substitute_position) {
                return {
                    label: `Fila de Espera (Remanescente #${sub.substitute_position})`,
                    tone: "bg-blue-500/10 text-blue-600 border-blue-500/25",
                };
            }
            return {
                label: "Aguardando Sorteio",
                tone: "bg-bg-primary text-text-secondary border-border-ui",
            };
        }

        if (!sub.has_taken_new_photo) {
            return {
                label: "Selecionado — Foto Obrigatória Pendente",
                tone: "bg-brand/10 text-brand border-brand/30",
            };
        }

        if (sub.subscription_type === "Campista") {
            if (!sub.has_answered_form) {
                return {
                    label: "Selecionado — Preencher Formulário",
                    tone: "bg-brand/10 text-brand border-brand/30",
                };
            }
            if (sub.is_form_returned) {
                return {
                    label: "Formulário Devolvido para Correção",
                    tone: "bg-red-500/10 text-red-600 border-red-500/25",
                };
            }
            if (!sub.is_approved) {
                return {
                    label: "Formulário em Análise",
                    tone: "bg-blue-500/10 text-blue-600 border-blue-500/25",
                };
            }
            return {
                label: "Inscrição Aprovada",
                tone: "bg-green-500/10 text-green-600 border-green-500/25",
            };
        }

        // Servo selecionado, pago e com foto enviada
        return {
            label: "Inscrição Confirmada",
            tone: "bg-green-500/10 text-green-600 border-green-500/25",
        };
    }

    /**
     * @param {number | string} subId
     * @param {Event} event
     */
    async function handlePhotoSelected(subId, event) {
        const input = /** @type {HTMLInputElement} */ (event.currentTarget);
        const file = input.files?.[0];
        if (!file || !onUploadSubscriptionPhoto) return;

        try {
            uploadingPhotoId = subId;
            await onUploadSubscriptionPhoto(subId, file);
        } finally {
            uploadingPhotoId = null;
            input.value = "";
        }
    }
</script>

<div class="mb-6">
    <h2 class="text-3xl font-black mb-6">Minhas Inscrições</h2>
    <input
        type="text"
        bind:value={mySubSearchQuery}
        placeholder="Pesquisar inscrições por nome do evento..."
        class="w-full bg-bg-secondary border-2 border-border-ui text-text-primary p-4 rounded-2xl focus:border-brand transition-all outline-none"
    />
</div>

{#if subscriptions.length === 0}
    <div
        class="text-center py-24 bg-bg-secondary/30 rounded-[3rem] border-2 border-dashed border-border-ui uppercase tracking-widest"
    >
        <p class="text-text-secondary text-xs font-bold mb-6">
            Nenhuma inscrição encontrada
        </p>
        <button
            onclick={onGoToEvents}
            class="px-5 py-2 bg-text-primary text-bg-primary rounded-full text-[10px] font-bold hover:bg-brand hover:text-white transition-all cursor-pointer"
            >Ver Atividades</button
        >
    </div>
{:else if filteredMySubscriptions.length === 0}
    <div
        class="text-center py-24 bg-bg-secondary/30 rounded-[3rem] border-2 border-dashed border-border-ui uppercase tracking-widest"
    >
        <p class="text-text-secondary text-xs font-bold mb-6">
            Nenhuma inscrição corresponde à pesquisa.
        </p>
    </div>
{:else}
    <div
        class="grid grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3 gap-8 text-text-primary"
    >
        {#each filteredMySubscriptions as sub}
            {@const status = getStatusBadge(sub)}
            {@const camping = isCampingSub(sub)}
            {@const paid = isPaid(sub)}
            <div
                class="bg-bg-secondary border border-border-ui p-8 rounded-[2.5rem] hover:shadow-xl hover:-translate-y-1 transition-all group overflow-hidden relative flex flex-col justify-between"
            >
                <div>
                    <div class="flex justify-between items-start gap-3 mb-4">
                        <h3
                            class="text-2xl font-black group-hover:text-brand transition-colors line-clamp-2"
                        >
                            {sub.event?.name || "Inscrição"}
                        </h3>
                    </div>

                    <div class="mb-5">
                        <span
                            class="inline-flex items-center px-3 py-1.5 rounded-xl border text-[11px] font-black uppercase tracking-wider {status.tone}"
                        >
                            {status.label}
                        </span>
                    </div>

                    <div class="space-y-1.5 text-text-secondary text-sm leading-relaxed mb-4">
                        <p>
                            <strong class="text-text-primary">Tipo:</strong>
                            {sub.subscription_type}
                        </p>
                        {#if camping}
                            <p>
                                <strong class="text-text-primary">Sorteado:</strong>
                                {sub.was_selected ? "Sim" : "Não"}
                            </p>
                        {/if}
                        {#if sub.allocated_sector}
                            <p>
                                <strong class="text-text-primary">Setor Alocado:</strong>
                                <span class="text-brand font-bold">{sub.allocated_sector}</span>
                            </p>
                        {/if}
                        {#if sub.substitute_position && !sub.was_selected && !sub.is_quitter}
                            <p>
                                <strong class="text-text-primary">Posição Remanescente:</strong>
                                #{sub.substitute_position}
                            </p>
                        {/if}
                    </div>
                </div>

                <div class="pt-5 border-t border-border-ui mt-4 space-y-3">
                    {#if !sub.is_quitter}
                        {#if !paid}
                            <button
                                onclick={() => onPaySubscription(sub.id)}
                                class="w-full px-6 py-3 bg-brand text-white hover:brightness-110 rounded-xl text-xs font-black transition-all uppercase tracking-wider cursor-pointer"
                            >
                                Prosseguir com o pagamento da inscrição
                            </button>
                        {:else if camping && sub.was_selected && !sub.has_taken_new_photo}
                            <div class="bg-brand/10 border border-brand/25 rounded-xl p-4 space-y-3">
                                <p class="text-xs font-bold text-text-primary">
                                    Envie uma foto recente sua para liberar as próximas etapas da inscrição.
                                </p>
                                <label
                                    class="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-brand text-white hover:brightness-110 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer {uploadingPhotoId === sub.id ? 'opacity-60 pointer-events-none' : ''}"
                                >
                                    <span>
                                        {uploadingPhotoId === sub.id
                                            ? "Enviando foto..."
                                            : "Enviar Nova Foto"}
                                    </span>
                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        class="hidden"
                                        onchange={(e) => handlePhotoSelected(sub.id, e)}
                                    />
                                </label>
                            </div>
                        {:else if sub.subscription_type === "Campista" && sub.was_selected && !sub.has_answered_form}
                            <button
                                onclick={() => onOpenQuestionnaire(sub.id)}
                                class="w-full px-6 py-3 bg-brand text-white hover:brightness-110 rounded-xl text-xs font-black transition-all uppercase tracking-wider cursor-pointer"
                            >
                                Prosseguir com a inscrição
                            </button>
                        {:else if sub.has_answered_form && sub.is_form_returned}
                            <div class="space-y-3">
                                <div
                                    class="bg-red-500/10 border border-red-500/20 rounded-xl p-4"
                                >
                                    <p class="text-xs font-bold text-red-600 mb-1">
                                        Atenção: Formulário Devolvido
                                    </p>
                                    <p class="text-xs text-red-600/80">
                                        {sub.return_instructions ||
                                            "O conselheiro solicitou correções no seu formulário."}
                                    </p>
                                </div>
                                <button
                                    onclick={() => onOpenQuestionnaire(sub.id)}
                                    class="w-full px-6 py-3 bg-red-600 text-white hover:brightness-110 rounded-xl text-xs font-black transition-all uppercase tracking-wider cursor-pointer"
                                >
                                    Corrigir Formulário
                                </button>
                            </div>
                        {:else if sub.has_answered_form && !sub.is_approved}
                            <div class="flex items-center justify-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-wider py-2">
                                Formulário enviado — aguardando avaliação
                            </div>
                        {:else if sub.is_approved}
                            <div class="flex items-center justify-center gap-2 text-xs font-bold text-green-600 uppercase tracking-wider py-2">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    class="h-4 w-4"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    ><path
                                        stroke-linecap="round"
                                        stroke-linejoin="round"
                                        stroke-width="2"
                                        d="M5 13l4 4L19 7"
                                    /></svg
                                >
                                Inscrição Aprovada pela Equipe
                            </div>
                        {/if}

                        <!-- Ação de Cancelar (antes do sorteio) ou Desistir da Vaga (após sorteado) -->
                        <div class="flex justify-end pt-1">
                            {#if !sub.was_selected}
                                <button
                                    type="button"
                                    onclick={() => requestCancelSubscription(sub.id)}
                                    class="px-4 py-2 rounded-xl border border-red-500/30 text-red-600 hover:bg-red-500 hover:text-white text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer"
                                >
                                    Cancelar Inscrição
                                </button>
                            {:else if camping && requestQuitSubscription}
                                <button
                                    type="button"
                                    onclick={() => requestQuitSubscription(sub.id)}
                                    class="px-4 py-2 rounded-xl border border-red-500/30 text-red-600 hover:bg-red-500 hover:text-white text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer"
                                >
                                    Desistir da Vaga
                                </button>
                            {/if}
                        </div>
                    {:else}
                        <p class="text-xs font-semibold text-red-600 text-center py-1">
                            Esta inscrição foi encerrada por desistência ou rejeição.
                        </p>
                    {/if}
                </div>
            </div>
        {/each}
    </div>
{/if}
