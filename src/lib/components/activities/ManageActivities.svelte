<script>
    import { onMount } from "svelte";
    import ActivityForm from "./ActivityForm.svelte";
    import Modal from "../ui/Modal.svelte";
    import { API_URL, resolveMediaUrl } from "$lib/services/api.js";
    import { resizableColumns } from "$lib/actions/resizableColumns.js";

    let {
        events = [],
        token,
        fetchEvents,
        requestDeleteEvent,
        isAdmin = false,
        currentPage = 1,
        totalPages = 1,
    } = $props();

    let eventSearchQuery = $state("");
    let isEditingEvent = $state(false);
    let selectedEvent = $state(null);
    let typeFilter = $state("all"); //"all", "camping", "event"

    let filteredEvents = $derived(
        events.filter((e) => {
            if (
                typeFilter === "camping" &&
                e.activitable_type !== "App\\Models\\Camping"
            )
                return false;
            if (
                typeFilter === "event" &&
                e.activitable_type !== "App\\Models\\Event"
            )
                return false;
            return true;
        }),
    );

    let isViewingSubscribers = $state(false);
    let subscribersList = $state([]);
    let loadingSubscribers = $state(false);
    let subscribersCurrentPage = $state(1);
    let subscribersTotalPages = $state(1);

    let showFormModal = $state(false);
    let viewingSubscriber = $state(null);
    let viewingAnswers = $state([]);
    let loadingAnswers = $state(false);

    async function viewForm(sub) {
        viewingSubscriber = sub;
        showFormModal = true;

        if (!sub.has_answered_form) {
            loadingAnswers = false;
            viewingAnswers = [];
            return;
        }

        loadingAnswers = true;
        viewingAnswers = [];
        try {
            const res = await fetch(
                `${API_URL}/v1/answers?pre_registration_id=${sub.id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        Accept: "application/json",
                    },
                },
            );
            if (res.ok) {
                const data = await res.json();
                viewingAnswers = data.data || [];
            } else {
                const errData = await res.json().catch(() => ({}));
                console.error("Erro ao buscar respostas");
                showModal(
                    "error",
                    errData.message || "Erro ao buscar respostas do formulário.",
                );
            }
        } catch (err) {
            console.error(err);
            showModal(
                "error",
                "Erro de conexão ao buscar respostas do formulário.",
            );
        } finally {
            loadingAnswers = false;
        }
    }

    function closeFormModal() {
        showFormModal = false;
        viewingSubscriber = null;
        viewingAnswers = [];
        isReturningForm = false;
        returnInstructions = "";
        returnedFields = [];
    }

    let showDocumentModal = $state(false);
    let viewingDocumentUser = $state(null);

    function viewDocument(user) {
        viewingDocumentUser = user;
        showDocumentModal = true;
    }

    function closeDocumentModal() {
        showDocumentModal = false;
        viewingDocumentUser = null;
    }

    let isReturningForm = $state(false);
    let returnInstructions = $state("");
    let returnedFields = $state([]);
    let submittingReturn = $state(false);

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

    function handleFieldToggle(questionId, checked) {
        if (checked) {
            returnedFields = [...returnedFields, questionId];
        } else {
            returnedFields = returnedFields.filter(id => id !== questionId);
        }
    }

    async function executeReturnForm() {
        if (!returnInstructions) {
            showModal("error", "Por favor, preencha as instruções para o usuário.");
            return;
        }
        if (returnedFields.length === 0) {
            showModal("error", "Por favor, selecione ao menos uma resposta para o usuário corrigir.");
            return;
        }

        try {
            submittingReturn = true;
            const res = await fetch(`${API_URL}/v1/subscriptions/${viewingSubscriber.id}/return-form`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`, "Content-Type" : "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify({
                    return_instructions: returnInstructions,
                    returned_fields: returnedFields
                })
            });

            if (res.ok) {
                showModal("success", "Formulário devolvido com sucesso!");
                closeFormModal();
            } else {
                const errData = await res.json().catch(() => ({}));
                const errorMessage = errData.errors
                    ? Object.values(errData.errors)[0]?.[0]
                    : errData.message;
                showModal("error", errorMessage || "Erro ao devolver o formulário.");
            }
        } catch (e) {
            showModal("error", "Erro de conexão ao devolver formulário.");
        } finally {
            submittingReturn = false;
        }
    }

    let selectionMethods = $state([]);

    onMount(() => {
        fetchSelectionMethods();
    });

    async function fetchSelectionMethods() {
        try {
            const res = await fetch(`${API_URL}/v1/selection-methods`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                },
            });
            if (res.ok) {
                const data = await res.json();
                selectionMethods = data.data || [];
            } else {
                const errData = await res.json().catch(() => ({}));
                showModal(
                    "error",
                    errData.message || "Erro ao carregar métodos de seleção.",
                );
            }
        } catch (err) {
            console.error("Erro ao buscar métodos de seleção: ", err);
            showModal(
                "error",
                "Não foi possível conectar com o servidor para carregar os métodos de seleção.",
            );
        }
    }

    let editingSubscription = $state(null);
    let modalState = $state({
        isOpen: false,
        type: "error",
        message: "",
        onConfirm: null,
    });

    function showModal(type, message, onConfirm = null) {
        modalState = { isOpen: true, type, message, onConfirm };
    }

    function closeModal() {
        modalState.isOpen = false;
    }

    function editSubscription(sub) {
        editingSubscription = { ...sub };
    }

    function cancelEditSubscription() {
        editingSubscription = null;
    }

    function saveSubscription() {
        showModal(
           "confirm", "Tem certeza que deseja salvar as alterações nesta inscrição? ",
            async () => {
                closeModal();
                await executeSaveSubscription();
            },
        );
    }

    async function executeSaveSubscription() {
        try {
            const response = await fetch(
                `${API_URL}/v1/subscriptions/${editingSubscription.id}`,
                {
                    method: "PUT",
                    headers: {
                        Authorization: `Bearer ${token}`, "Content-Type" : "application/json",
                        Accept: "application/json",
                    },
                    body: JSON.stringify(editingSubscription),
                },
            );

            if (response.ok) {
                showModal("success", "Inscrição atualizada com sucesso!");
                // Refresh subscribers list
                openSubscribersList(
                    selectedEvent,
                    subscribersCurrentPage,
                    isViewingOnlySelected,
                );
                editingSubscription = null;
            } else {
                const errorData = await response.json();
                const errorMessage = errorData.errors
                    ? Object.values(errorData.errors)[0][0]
                    : errorData.message;
                showModal(
                   "error",
                    errorMessage || "Erro ao atualizar inscrição.",
                );
            }
        } catch (err) {
            console.error("Erro de conexão ao salvar: ", err);
            showModal("error", "Não foi possível conectar com o servidor.");
        }
    }

    let isViewingOnlySelected = $state(false);
    let subscriberVacancyTypeFilter = $state("todos");

    async function openSubscribersList(event, page = 1, onlySelected = false, vacancyType = subscriberVacancyTypeFilter) {
        selectedEvent = event;
        isViewingSubscribers = true;
        isViewingOnlySelected = onlySelected;
        subscriberVacancyTypeFilter = vacancyType;
        loadingSubscribers = true;
        try {
            let url = `${API_URL}/v1/subscriptions?activity_id=${event.id}&page=${page}`;
            if (onlySelected) {
                url += `&was_selected=true`;
            }
            if (vacancyType !== "todos") {
                url += `&vacancy_type=${vacancyType}`;
            }
            const response = await fetch(url, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                },
            });
            const data = await response.json();
            if (response.ok) {
                subscribersList = data.data || [];
                subscribersCurrentPage = data.meta?.current_page || 1;
                subscribersTotalPages = data.meta?.last_page || 1;
            } else {
                console.error("Erro ao buscar inscritos", data);
                subscribersList = [];
                showModal(
                    "error",
                    data.message || "Erro ao buscar a lista de inscritos.",
                );
            }
        } catch (err) {
            console.error("Erro de conexão", err);
            showModal(
                "error",
                "Não foi possível conectar com o servidor para carregar os inscritos.",
            );
        } finally {
            loadingSubscribers = false;
        }
    }

    function closeSubscribersList() {
        isViewingSubscribers = false;
        selectedEvent = null;
        subscribersList = [];
    }

    function openEditModal(event) {
        selectedEvent = event;
        isEditingEvent = true;
    }

    function closeEditModal() {
        isEditingEvent = false;
        selectedEvent = null;
    }
</script>

{#if isEditingEvent}
    <div class="mb-6">
        <button
            onclick={closeEditModal}
            class="mb-4 flex items-center gap-2 text-text-secondary hover:text-brand font-bold transition-colors"
        >
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
                stroke-linecap="round"
                stroke-linejoin="round"><path d="m15 18-6-6 6-6" /></svg
            >
            Voltar para a Lista
        </button>
    </div>
    <ActivityForm
        event={selectedEvent}
        onCancel={closeEditModal}
        onDelete={() => {
            closeEditModal();
            requestDeleteEvent(selectedEvent);
        }}
        {token}
        onSaveSuccess={() => {
            closeEditModal();
            fetchEvents();
        }}
    />
{:else if isViewingSubscribers}
    <div class="mb-6">
        <button
            onclick={closeSubscribersList}
            class="mb-4 flex items-center gap-2 text-text-secondary hover:text-brand font-bold transition-colors"
        >
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
                stroke-linecap="round"
                stroke-linejoin="round"><path d="m15 18-6-6 6-6" /></svg
            >
            Voltar para a Lista
        </button>
    </div>

    <div
        class="bg-bg-secondary border border-border-ui rounded-[2.5rem] p-8 shadow-xl"
    >
        <div>
            <h3 class="text-2xl font-black mb-6">
                {isViewingOnlySelected ? "Sorteados" : "Inscritos"} na Atividade:
                {selectedEvent?.name}
            </h3>
        </div>

        <!-- Filtro de Vaga -->
        <div class="mb-6 flex flex-wrap gap-2">
            <button
                onclick={() => openSubscribersList(selectedEvent, 1, isViewingOnlySelected, "todos")}
                class="px-4 py-2 rounded-xl text-xs font-bold transition-all {subscriberVacancyTypeFilter ===
               'todos'
                    ? 'bg-brand text-white'
                    : 'bg-bg-secondary border border-border-ui text-text-secondary hover:text-text-primary'}"
            >
                Todos
            </button>
            <button
                onclick={() => openSubscribersList(selectedEvent, 1, isViewingOnlySelected, "masculina")}
                class="px-4 py-2 rounded-xl text-xs font-bold transition-all {subscriberVacancyTypeFilter ===
               'masculina'
                    ? 'bg-brand text-white'
                    : 'bg-bg-secondary border border-border-ui text-text-secondary hover:text-text-primary'}"
            >
                Masculina
            </button>
            <button
                onclick={() => openSubscribersList(selectedEvent, 1, isViewingOnlySelected, "feminina")}
                class="px-4 py-2 rounded-xl text-xs font-bold transition-all {subscriberVacancyTypeFilter ===
               'feminina'
                    ? 'bg-brand text-white'
                    : 'bg-bg-secondary border border-border-ui text-text-secondary hover:text-text-primary'}"
            >
                Feminina
            </button>
            <button
                onclick={() => openSubscribersList(selectedEvent, 1, isViewingOnlySelected, "casal")}
                class="px-4 py-2 rounded-xl text-xs font-bold transition-all {subscriberVacancyTypeFilter ===
               'casal'
                    ? 'bg-brand text-white'
                    : 'bg-bg-secondary border border-border-ui text-text-secondary hover:text-text-primary'}"
            >
                Casal
            </button>
        </div>

        {#if loadingSubscribers}
            <div class="flex justify-center items-center py-12">
                <div
                    class="w-10 h-10 border-4 border-brand border-t-transparent rounded-full animate-spin"
                ></div>
            </div>
        {:else if subscribersList.length === 0}
            <div
                class="text-center py-12 bg-bg-secondary/30 rounded-[2rem] border-2 border-dashed border-border-ui uppercase tracking-widest"
            >
                <p class="text-text-secondary text-xs font-bold">
                    Nenhum usuário inscrito nesta atividade.
                </p>
            </div>
        {:else}
            <div class="overflow-x-auto">
                <table
                    use:resizableColumns
                    class="w-full text-left text-sm text-text-primary"
                >
                    <thead
                        class="text-xs uppercase bg-bg-primary border-b border-border-ui"
                    >
                        <tr>
                            <th class="px-6 py-4 font-bold text-text-secondary"
                                >Nome</th
                            >
                            <th class="px-6 py-4 font-bold text-text-secondary"
                                >Email</th
                            >
                            <th class="px-6 py-4 font-bold text-text-secondary"
                                >CPF</th
                            >
                            <th class="px-6 py-4 font-bold text-text-secondary"
                                >Tipo de Inscrição</th
                            >
                            {#if isViewingOnlySelected}
                                <th
                                    class="px-6 py-4 font-bold text-text-secondary"
                                    >Status</th
                                >
                            {/if}
                            <th
                                class="px-6 py-4 font-bold text-text-secondary text-right"
                                >Ações</th
                            >
                        </tr>
                    </thead>
                    <tbody>
                        {#each subscribersList as sub}
                            <tr
                                class="border-b border-border-ui hover:bg-bg-primary/50 transition-colors"
                            >
                                <td class="px-6 py-4 font-medium"
                                    >{sub.user?.name || "-"}</td
                                >
                                <td class="px-6 py-4 text-text-secondary"
                                    >{sub.user?.email || "-"}</td
                                >
                                <td class="px-6 py-4"
                                    >{sub.user?.masked_cpf ||
                                        sub.user?.cpf ||
                                       "-"}</td
                                >
                                <td class="px-6 py-4">
                                    <span
                                        class="px-3 py-1 bg-brand/10 text-brand rounded-full text-xs font-bold"
                                        >{sub.subscription_type}</span
                                    >
                                </td>
                                {#if isViewingOnlySelected}
                                    <td class="px-6 py-4">
                                        {#if sub.was_selected && sub.has_answered_form && sub.paid_the_fee}
                                            <span
                                                class="px-3 py-1 bg-green-500/10 text-green-500 rounded-full text-xs font-bold uppercase tracking-widest"
                                                >Apto</span
                                            >
                                        {:else}
                                            <span
                                                class="px-3 py-1 bg-red-500/10 text-red-500 rounded-full text-xs font-bold uppercase tracking-widest"
                                                >Inapto</span
                                            >
                                        {/if}
                                    </td>
                                {/if}
                                <td class="px-6 py-4">
                                    <div class="flex flex-wrap justify-end gap-2">
                                    {#if isViewingOnlySelected}
                                        <button
                                            onclick={() => viewForm(sub)}
                                            class="p-2 bg-text-primary/5 text-brand rounded-lg hover:bg-brand/10 transition-colors text-sm font-bold flex items-center gap-2"
                                            title="Ver Formulário"
                                        >
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                width="16"
                                                height="16"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                stroke-width="2.5"
                                                stroke-linecap="round"
                                                stroke-linejoin="round"
                                                ><path
                                                    d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
                                                /><polyline
                                                    points="14 2 14 8 20 8"
                                                /><line
                                                    x1="16"
                                                    y1="13"
                                                    x2="8"
                                                    y2="13"
                                                /><line
                                                    x1="16"
                                                    y1="17"
                                                    x2="8"
                                                    y2="17"
                                                /><polyline
                                                    points="10 9 9 9 8 9"
                                                /></svg
                                            >
                                            Ver Formulário
                                        </button>
                                    {/if}
                                    <button
                                        onclick={() => viewDocument(sub.user)}
                                        class="p-2 bg-text-primary/5 text-brand rounded-lg hover:bg-brand/10 transition-colors text-sm font-bold flex items-center gap-2"
                                        title="Ver Documento"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
                                        Ver Documento
                                    </button>
                                    <button
                                        onclick={() => editSubscription(sub)}
                                        class="p-2 bg-text-primary/5 text-brand rounded-lg hover:bg-brand/10 transition-colors text-sm font-bold flex items-center gap-2"
                                        title="Editar Inscrição"
                                    >
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="16"
                                            height="16"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            stroke-width="2.5"
                                            stroke-linecap="round"
                                            stroke-linejoin="round"
                                            ><path
                                                d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"
                                            /></svg
                                        >
                                        Editar Inscrição
                                    </button>
                                    </div>
                                </td>
                            </tr>
                        {/each}
                    </tbody>
                </table>
            </div>

            <div
                class="p-6 border-t border-border-ui bg-bg-secondary flex justify-between items-center gap-3"
            >
                <button
                    disabled={subscribersCurrentPage === 1}
                    onclick={() =>
                        openSubscribersList(
                            selectedEvent,
                            subscribersCurrentPage - 1,
                            isViewingOnlySelected,
                            subscriberVacancyTypeFilter,
                        )}
                    class="px-6 py-2 bg-bg-secondary border border-border-ui text-text-primary rounded-xl font-bold disabled:opacity-50 hover:bg-border-ui transition-all cursor-pointer disabled:cursor-not-allowed"
                >
                    Página Anterior
                </button>
                <span class="text-sm font-bold text-text-secondary"
                    >Página {subscribersCurrentPage} de {subscribersTotalPages}</span
                >
                <button
                    disabled={subscribersCurrentPage === subscribersTotalPages}
                    onclick={() =>
                        openSubscribersList(
                            selectedEvent,
                            subscribersCurrentPage + 1,
                            isViewingOnlySelected,
                            subscriberVacancyTypeFilter,
                        )}
                    class="px-6 py-2 bg-brand text-white rounded-xl font-bold disabled:opacity-50 hover:brightness-110 transition-all cursor-pointer disabled:cursor-not-allowed"
                >
                    Próxima Página
                </button>
                <div class="flex-grow flex justify-end">
                    <button
                        onclick={() => (isViewingSubscribers = false)}
                        class="px-6 py-2 border border-border-ui text-text-primary rounded-xl font-bold hover:bg-text-primary/5 transition-all"
                    >
                        Fechar
                    </button>
                </div>
            </div>
        {/if}
    </div>

    <!-- Modal Visualizar Formulário -->
    {#if showFormModal && viewingSubscriber}
        <div
            class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        >
            <div
                class="bg-bg-secondary w-full max-w-3xl max-h-[90vh] rounded-[2rem] shadow-2xl overflow-hidden flex flex-col border border-border-ui"
            >
                <div
                    class="p-6 border-b border-border-ui flex items-center justify-between bg-bg-primary/50"
                >
                    <div>
                        <h3 class="text-2xl font-black text-text-primary">
                            Formulário de {viewingSubscriber.user?.name}
                        </h3>
                    </div>
                    <button
                        onclick={closeFormModal}
                        aria-label="Fechar formulário"
                        class="p-2 text-text-secondary hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-colors"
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
                    {:else if viewingAnswers && viewingAnswers.length > 0}
                        {#if isReturningForm}
                            <div class="mb-6 p-6 bg-red-500/10 border border-red-500/20 rounded-2xl">
                                <h4 class="text-xl font-black text-red-500 mb-4">Devolver Formulário</h4>
                                <div class="mb-4">
                                    <label for="return-instructions-input" class="block text-sm font-bold text-text-primary mb-2">Instruções para o usuário</label>
                                    <textarea
                                        id="return-instructions-input"
                                        bind:value={returnInstructions}
                                        rows="3"
                                        placeholder="Ex: Por favor, melhore a resposta da pergunta X..."
                                        class="w-full bg-bg-secondary border-2 border-border-ui text-text-primary p-4 rounded-xl focus:border-red-500 transition-all outline-none"
                                    ></textarea>
                                </div>
                                <p class="text-sm font-bold text-text-secondary mb-4">Selecione abaixo quais campos o usuário poderá editar:</p>
                            </div>
                        {/if}
                        <div class="space-y-6">
                            {#each viewingAnswers as answer}
                                <div
                                    class="bg-bg-secondary p-5 rounded-2xl border {isReturningForm && returnedFields.includes(answer.question_id) ? 'border-red-500' : 'border-border-ui'} flex gap-4 transition-all"
                                >
                                    {#if isReturningForm}
                                        <div class="pt-1">
                                            <input 
                                                type="checkbox" 
                                                class="w-6 h-6 text-red-500 rounded focus:ring-red-500 accent-red-500 cursor-pointer"
                                                checked={returnedFields.includes(answer.question_id)}
                                                onchange={(e) => handleFieldToggle(answer.question_id, e.currentTarget.checked)}
                                            />
                                        </div>
                                    {/if}
                                    <div class="flex-1">
                                        <p
                                            class="text-sm font-black text-brand mb-2"
                                        >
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
                    {:else if !viewingSubscriber.has_answered_form}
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
                            onclick={cancelReturnForm}
                            class="px-6 py-3 bg-bg-primary text-text-secondary font-bold rounded-xl border border-border-ui hover:bg-text-primary/5 transition-colors"
                        >
                            Cancelar
                        </button>
                        <button
                            onclick={executeReturnForm}
                            disabled={submittingReturn}
                            class="px-6 py-3 bg-red-500 text-white font-bold rounded-xl hover:brightness-110 transition-all disabled:opacity-50"
                        >
                            {submittingReturn ? 'Enviando...' : 'Confirmar Devolução'}
                        </button>
                    {:else}
                        {#if viewingAnswers && viewingAnswers.length > 0 && !viewingSubscriber.is_form_returned}
                            <button
                                onclick={startReturnForm}
                                class="px-6 py-3 bg-red-500/10 text-red-500 font-bold rounded-xl border border-red-500/20 hover:bg-red-500/20 transition-colors"
                            >
                                Devolver Formulário
                            </button>
                        {/if}
                        <button
                            onclick={closeFormModal}
                            class="px-6 py-3 bg-bg-primary text-text-secondary font-bold rounded-xl border border-border-ui hover:bg-text-primary/5 transition-colors"
                        >
                            Fechar
                        </button>
                    {/if}
                </div>
            </div>
        </div>
    {/if}

    <!-- Modal Visualizar Documento -->
    {#if showDocumentModal && viewingDocumentUser}
        <div
            class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in "
        >
            <div class="bg-bg-secondary w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col border border-border-ui transform transition-all">
                <div class="p-6 border-b border-border-ui flex items-center justify-between bg-bg-primary/50">
                    <h3 class="text-2xl font-black text-text-primary">
                        Documento de {viewingDocumentUser.name}
                    </h3>
                    <button
                        onclick={closeDocumentModal}
                        aria-label="Fechar documento"
                        class="p-2 text-text-secondary hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                    </button>
                </div>
                <div class="p-6 overflow-y-auto flex-1 bg-bg-primary flex justify-center items-center">
                    {#if viewingDocumentUser.photo}
                        <img 
                            src={resolveMediaUrl(viewingDocumentUser.photo)} 
                            alt="Documento" 
                            class="max-w-full max-h-[60vh] rounded-xl object-contain border border-border-ui shadow-md" 
                        />
                    {:else}
                        <div class="text-center py-12 text-text-secondary font-bold">
                            <p>Este usuário não possui documento cadastrado.</p>
                        </div>
                    {/if}
                </div>
                <div class="p-6 border-t border-border-ui bg-bg-secondary flex justify-end">
                    <button
                        onclick={closeDocumentModal}
                        class="px-6 py-3 bg-bg-primary text-text-secondary font-bold rounded-xl border border-border-ui hover:bg-text-primary/5 transition-colors"
                    >
                        Fechar
                    </button>
                </div>
            </div>
        </div>
    {/if}
{:else}
    <h2 class="text-3xl font-black mb-6">Gerenciar Atividades</h2>
    <div class="mb-6 flex gap-4 items-center">
        <input
            type="text"
            bind:value={eventSearchQuery}
            onkeydown={(e) => {
                if (e.key === "Enter") fetchEvents(1, eventSearchQuery);
            }}
            placeholder="Pesquisar por nome da atividade..."
            class="w-full bg-bg-secondary border-2 border-border-ui text-text-primary p-4 rounded-2xl focus:border-brand transition-all outline-none"
        />
        <button
            onclick={() => fetchEvents(1, eventSearchQuery)}
            class="px-8 py-4 bg-brand text-white rounded-2xl font-bold hover:brightness-110 transition-all shrink-0"
        >
            Buscar
        </button>
    </div>

    <!-- Filtro por tipo -->
    <div class="mb-6 flex flex-wrap gap-2">
        <button
            onclick={() => (typeFilter = "all")}
            class="px-4 py-2 rounded-xl text-xs font-bold transition-all {typeFilter ===
           'all'
                ? 'bg-brand text-white'
                : 'bg-bg-secondary border border-border-ui text-text-secondary hover:text-text-primary'}"
        >
            Todos
        </button>
        <button
            onclick={() => (typeFilter = "camping")}
            class="px-4 py-2 rounded-xl text-xs font-bold transition-all {typeFilter ===
           'camping'
                ? 'bg-brand text-white'
                : 'bg-bg-secondary border border-border-ui text-text-secondary hover:text-text-primary'}"
        >
            Acampamentos
        </button>
        <button
            onclick={() => (typeFilter = "event")}
            class="px-4 py-2 rounded-xl text-xs font-bold transition-all {typeFilter ===
           'event'
                ? 'bg-brand text-white'
                : 'bg-bg-secondary border border-border-ui text-text-secondary hover:text-text-primary'}"
        >
            Eventos
        </button>
    </div>

    {#if events.length === 0}
        <div
            class="text-center py-24 bg-bg-secondary/30 rounded-[3rem] border-2 border-dashed border-border-ui uppercase tracking-widest"
        >
            <p class="text-text-secondary text-xs font-bold mb-6">
                Nenhuma atividade cadastrada.
            </p>
            <button
                onclick={fetchEvents}
                class="px-5 py-2 bg-text-primary text-bg-primary rounded-full text-[10px] font-bold hover:bg-brand hover:text-white transition-all"
            >
                Recarregar
            </button>
        </div>
    {:else if filteredEvents.length === 0}
        <div
            class="text-center py-24 bg-bg-secondary/30 rounded-[3rem] border-2 border-dashed border-border-ui uppercase tracking-widest"
        >
            <p class="text-text-secondary text-xs font-bold mb-6">
                Nenhuma atividade corresponde ao filtro.
            </p>
        </div>
    {:else}
        <div
            class="bg-bg-secondary border border-border-ui rounded-[2rem] overflow-hidden shadow-xl"
        >
            <div class="overflow-x-auto">
                <table
                    use:resizableColumns
                    class="w-full text-left text-sm text-text-primary"
                >
                    <thead
                        class="text-xs uppercase bg-bg-primary border-b border-border-ui"
                    >
                        <tr>
                            <th class="px-6 py-4 font-bold text-text-secondary"
                                >Nome</th
                            >
                            <th class="px-6 py-4 font-bold text-text-secondary"
                                >Data Início</th
                            >
                            <th
                                class="px-6 py-4 font-bold text-text-secondary text-center"
                                >Inscritos</th
                            >
                            <th
                                class="px-6 py-4 font-bold text-text-secondary text-right"
                                >Ações</th
                            >
                        </tr>
                    </thead>
                    <tbody>
                        {#each filteredEvents as event}
                            <tr
                                class="border-b border-border-ui hover:bg-bg-primary/50 transition-colors"
                            >
                                <td class="px-6 py-4 font-medium"
                                    >{event.name}</td
                                >
                                <td class="px-6 py-4">
                                    {event.start_date
                                        ? new Date(
                                              event.start_date,
                                          ).toLocaleDateString("pt-BR")
                                        : "N/A"}
                                </td>
                                <td class="px-6 py-4 text-center font-medium">
                                    {event.pre_registrations_count || 0}
                                </td>
                                <td class="px-6 py-4">
                                    <div class="flex flex-wrap justify-end gap-2">
                                    <button
                                        onclick={() =>
                                            openSubscribersList(event)}
                                        class="p-2 bg-text-primary/5 text-blue-500 rounded-lg hover:bg-blue-500/10 transition-colors"
                                        title="Ver Inscritos"
                                    >
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="16"
                                            height="16"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            stroke-width="2.5"
                                            stroke-linecap="round"
                                            stroke-linejoin="round"
                                            ><path
                                                d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"
                                            ></path><circle cx="9" cy="7" r="4"
                                            ></circle><path
                                                d="M23 21v-2a4 4 0 0 0-3-3.87"
                                            ></path><path
                                                d="M16 3.13a4 4 0 0 1 0 7.75"
                                            ></path></svg
                                        >
                                    </button>
                                    {#if event.activitable_type === "App\\Models\\Camping"}
                                        <button
                                            onclick={() =>
                                                openSubscribersList(
                                                    event,
                                                    1,
                                                    true,
                                                )}
                                            class="p-2 bg-green-500/10 text-green-500 rounded-lg hover:bg-green-500/20 transition-colors"
                                            title="Ver Sorteados"
                                        >
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                width="16"
                                                height="16"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                stroke-width="2.5"
                                                stroke-linecap="round"
                                                stroke-linejoin="round"
                                                ><path
                                                    d="M5 12l5 5l10 -10"
                                                /></svg
                                            >
                                        </button>
                                    {/if}
                                    {#if isAdmin}
                                        <button
                                            onclick={() => openEditModal(event)}
                                            class="p-2 bg-text-primary/5 text-brand rounded-lg hover:bg-brand/10 transition-colors cursor-pointer"
                                            title="Editar"
                                        >
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                width="16"
                                                height="16"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                stroke-width="2.5"
                                                stroke-linecap="round"
                                                stroke-linejoin="round"
                                                ><path
                                                    d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"
                                                /></svg
                                            >
                                        </button>
                                        <button
                                            onclick={() =>
                                                requestDeleteEvent(event)}
                                            class="p-2 bg-text-primary/5 text-red-500 rounded-lg hover:bg-red-500/10 transition-colors cursor-pointer"
                                            title="Excluir"
                                        >
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                width="16"
                                                height="16"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                stroke-width="2.5"
                                                stroke-linecap="round"
                                                stroke-linejoin="round"
                                                ><path d="M3 6h18" /><path
                                                    d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"
                                                /><path
                                                    d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"
                                                /></svg
                                            >
                                        </button>
                                    {/if}
                                    </div>
                                </td>
                            </tr>
                        {/each}
                    </tbody>
                </table>
            </div>
        </div>

        <div class="flex justify-between items-center mt-6">
            <button
                disabled={currentPage === 1}
                onclick={() => fetchEvents(currentPage - 1)}
                class="px-6 py-2 bg-bg-secondary border border-border-ui text-text-primary rounded-xl font-bold disabled:opacity-50 hover:bg-border-ui transition-all cursor-pointer disabled:cursor-not-allowed"
            >
                Página Anterior
            </button>
            <span class="text-sm font-bold text-text-secondary"
                >Página {currentPage} de {totalPages}</span
            >
            <button
                disabled={currentPage === totalPages}
                onclick={() => fetchEvents(currentPage + 1)}
                class="px-6 py-2 bg-brand text-white rounded-xl font-bold disabled:opacity-50 hover:brightness-110 transition-all cursor-pointer disabled:cursor-not-allowed"
            >
                Próxima Página
            </button>
        </div>
    {/if}
{/if}

{#if editingSubscription}
    <div
        class="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in "
    >
        <div
            class="bg-bg-secondary w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden border border-border-ui transform transition-all"
        >
            <div class="p-8">
                <h3 class="text-2xl font-black mb-6">Editar Inscrição</h3>

                <div class="space-y-6">
                    {#if selectedEvent?.activitable_type === "App\\Models\\Event"}
                        <div
                            class="flex items-center gap-4 p-4 bg-bg-primary border-2 border-border-ui rounded-2xl"
                        >
                            <input
                                id="paid_the_fee"
                                type="checkbox"
                                bind:checked={editingSubscription.paid_the_fee}
                                class="w-5 h-5 accent-brand rounded"
                            />
                            <label
                                class="text-sm font-bold cursor-pointer select-none flex-grow"
                                for="paid_the_fee"
                            >
                                Taxa Paga?
                            </label>
                        </div>
                    {:else}
                        <div
                            class="flex items-center gap-4 p-4 bg-bg-primary border-2 border-border-ui rounded-2xl"
                        >
                            <input
                                id="was_selected"
                                type="checkbox"
                                bind:checked={editingSubscription.was_selected}
                                onchange={() => {
                                    if (!editingSubscription.was_selected) {
                                        editingSubscription.selection_method_id =
                                            null;
                                    }
                                }}
                                class="w-5 h-5 accent-brand rounded"
                            />
                            <label
                                class="text-sm font-bold cursor-pointer select-none flex-grow"
                                for="was_selected"
                            >
                                Escolhido
                            </label>
                        </div>

                        <div
                            class="p-4 bg-bg-primary border-2 border-border-ui rounded-2xl {editingSubscription.was_selected
                                ? ''
                                : 'opacity-50'}"
                        >
                            <p class="text-sm font-bold mb-3">
                                Método de Escolha:
                            </p>
                            <div class="space-y-2">
                                {#each selectionMethods as method}
                                    <div class="flex items-center gap-3">
                                        <input
                                            type="radio"
                                            id={`method_${method.id}`}
                                            name="selection_method"
                                            value={method.id}
                                            bind:group={
                                                editingSubscription.selection_method_id
                                            }
                                            disabled={!editingSubscription.was_selected}
                                            class="w-4 h-4 accent-brand disabled:cursor-not-allowed"
                                        />
                                        <label
                                            class="text-sm select-none {editingSubscription.was_selected
                                                ? 'cursor-pointer'
                                                : 'cursor-not-allowed'}"
                                            for={`method_${method.id}`}
                                        >
                                            {method.method}
                                        </label>
                                    </div>
                                {/each}
                            </div>
                        </div>

                        <div
                            class="flex items-center gap-4 p-4 bg-bg-primary border-2 border-border-ui rounded-2xl"
                        >
                            <input
                                id="paid_the_fee"
                                type="checkbox"
                                bind:checked={editingSubscription.paid_the_fee}
                                class="w-5 h-5 accent-brand rounded"
                            />
                            <label
                                class="text-sm font-bold cursor-pointer select-none flex-grow"
                                for="paid_the_fee"
                            >
                                Inscrição Paga
                            </label>
                        </div>
                    {/if}
                </div>

                <div class="flex gap-4 mt-8">
                    <button
                        onclick={cancelEditSubscription}
                        class="flex-1 py-4 border-2 border-border-ui text-text-primary rounded-2xl font-bold hover:bg-text-primary/5 transition-all"
                    >
                        Cancelar
                    </button>
                    <button
                        onclick={saveSubscription}
                        class="flex-1 py-4 bg-brand text-white rounded-2xl font-bold hover:scale-[1.02] active:scale-[0.98] transition-all"
                    >
                        Salvar
                    </button>
                </div>
            </div>
        </div>
    </div>
{/if}

<Modal {modalState} {closeModal} />
