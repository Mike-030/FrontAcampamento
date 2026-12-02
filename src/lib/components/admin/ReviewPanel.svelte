<script>
    import { API_URL } from "$lib/services/api.js";
    import { resizableColumns } from "$lib/actions/resizableColumns.js";
    import FormViewerModal from "./FormViewerModal.svelte";

    let {
        token,
        events = [],
        fetchEvents = null,
        currentPage = 1,
        totalPages = 1,
        showModal,
        closeModal,
    } = $props();

    // Lista de atividades (apenas Acampamentos)
    let eventSearchQuery = $state("");
    let campingEvents = $derived(
        events.filter((e) => {
            if (e.activitable_type !== "App\\Models\\Camping") return false;
            if (
                eventSearchQuery.trim() &&
                !String(e.name || "")
                    .toLowerCase()
                    .includes(eventSearchQuery.trim().toLowerCase())
            ) {
                return false;
            }
            return true;
        }),
    );

    // Visualização de formulários da atividade selecionada
    let isViewingForms = $state(false);
    /** @type {any} */
    let selectedEvent = $state(null);
    /** @type {any[]} */
    let campers = $state([]);
    let loadingCampers = $state(false);
    let campersCurrentPage = $state(1);
    let campersTotalPages = $state(1);
    let camperSearchTerm = $state("");

    // Modal compartilhado de visualização / devolução de formulário
    /** @type {any} */
    let viewingCamper = $state(null);
    let showFormModal = $state(false);

    /** @type {{ show: boolean, type: string, message: string }} */
    let notification = $state({ show: false, type: "", message: "" });

    /**
     * @param {string} type
     * @param {string} message
     */
    function showNotification(type, message) {
        if (type === "error" && showModal) {
            showModal("error", message);
            return;
        }
        notification = { show: true, type, message };
        setTimeout(() => {
            notification.show = false;
        }, 3000);
    }

    /** @param {any} event */
    function openFormsList(event) {
        selectedEvent = event;
        isViewingForms = true;
        camperSearchTerm = "";
        campersCurrentPage = 1;
        fetchCampers(1, "", event.id);
    }

    function closeFormsList() {
        isViewingForms = false;
        selectedEvent = null;
        campers = [];
        camperSearchTerm = "";
        campersCurrentPage = 1;
        campersTotalPages = 1;
    }

    /**
     * @param {number} [page]
     * @param {string} [searchQuery]
     * @param {number|string|null} [activityIdOverride]
     */
    async function fetchCampers(
        page = 1,
        searchQuery = camperSearchTerm,
        activityIdOverride = null,
    ) {
        const activityId = activityIdOverride ?? selectedEvent?.id;
        if (!activityId) {
            campers = [];
            return;
        }

        try {
            loadingCampers = true;
            let url = `${API_URL}/v1/reviews?activity_id=${activityId}&page=${page}`;
            if (searchQuery.trim()) {
                url += `&search=${encodeURIComponent(searchQuery.trim())}`;
            }

            const res = await fetch(url, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                },
            });
            if (res.ok) {
                const data = await res.json();
                campers = data.data || [];
                campersCurrentPage = data.current_page || 1;
                campersTotalPages = data.last_page || 1;
            } else {
                const errData = await res.json().catch(() => ({}));
                showNotification(
                    "error",
                    errData.message || "Erro ao buscar formulários da atividade.",
                );
            }
        } catch (err) {
            console.error(err);
            showNotification(
                "error",
                "Não foi possível conectar com o servidor para carregar os formulários.",
            );
        } finally {
            loadingCampers = false;
        }
    }

    /** @param {any} camper */
    function viewForm(camper) {
        viewingCamper = camper;
        showFormModal = true;
    }

    function closeFormModal() {
        showFormModal = false;
        viewingCamper = null;
    }

    function handleSearchEvents() {
        if (fetchEvents) {
            fetchEvents(1, eventSearchQuery);
        }
    }
</script>

{#if notification.show}
    <div
        class="mb-6 p-4 rounded-xl border font-medium text-sm {notification.type ===
        'success'
            ? 'bg-green-500/10 border-green-500/20 text-green-500'
            : 'bg-red-500/10 border-red-500/20 text-red-500'}"
    >
        {notification.message}
    </div>
{/if}

{#if isViewingForms && selectedEvent}
    <div class="mb-6">
        <button
            type="button"
            onclick={closeFormsList}
            class="mb-4 flex items-center gap-2 text-text-secondary hover:text-brand font-bold transition-colors cursor-pointer"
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
                Formulários da Atividade: {selectedEvent.name}
            </h3>
        </div>

        <div class="mb-6 flex gap-4 items-center">
            <input
                type="text"
                bind:value={camperSearchTerm}
                onkeydown={(e) => {
                    if (e.key === "Enter") fetchCampers(1, camperSearchTerm);
                }}
                placeholder="Pesquisar campista por nome, email ou CPF..."
                class="w-full bg-bg-primary border-2 border-border-ui text-text-primary p-4 rounded-2xl focus:border-brand transition-all outline-none"
            />
            <button
                type="button"
                onclick={() => fetchCampers(1, camperSearchTerm)}
                class="px-8 py-4 bg-brand text-white rounded-2xl font-bold hover:brightness-110 transition-all shrink-0 cursor-pointer"
            >
                Buscar
            </button>
        </div>

        {#if loadingCampers}
            <div class="flex justify-center items-center py-12">
                <div
                    class="w-10 h-10 border-4 border-brand border-t-transparent rounded-full animate-spin"
                ></div>
            </div>
        {:else if campers.length === 0}
            <div
                class="text-center py-12 bg-bg-secondary/30 rounded-[2rem] border-2 border-dashed border-border-ui uppercase tracking-widest"
            >
                <p class="text-text-secondary text-xs font-bold">
                    Nenhum formulário enviado para esta atividade.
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
                            <th
                                class="px-6 py-4 font-bold text-text-secondary text-right"
                                >Ações</th
                            >
                        </tr>
                    </thead>
                    <tbody>
                        {#each campers as camper}
                            <tr
                                class="border-b border-border-ui hover:bg-bg-primary/50 transition-colors"
                            >
                                <td class="px-6 py-4 font-medium"
                                    >{camper.user?.name || "-"}</td
                                >
                                <td class="px-6 py-4 text-text-secondary"
                                    >{camper.user?.email || "-"}</td
                                >
                                <td class="px-6 py-4"
                                    >{camper.user?.masked_cpf ||
                                        camper.user?.cpf ||
                                        "-"}</td
                                >
                                <td class="px-6 py-4">
                                    <div
                                        class="flex flex-wrap justify-end gap-2"
                                    >
                                        <button
                                            type="button"
                                            onclick={() => viewForm(camper)}
                                            class="p-2 bg-text-primary/5 text-brand rounded-lg hover:bg-brand/10 transition-colors text-sm font-bold flex items-center gap-2 cursor-pointer"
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
                                    </div>
                                </td>
                            </tr>
                        {/each}
                    </tbody>
                </table>
            </div>

            <div
                class="p-6 border-t border-border-ui bg-bg-secondary flex justify-between items-center gap-3 mt-4"
            >
                <button
                    type="button"
                    disabled={campersCurrentPage === 1}
                    onclick={() =>
                        fetchCampers(campersCurrentPage - 1, camperSearchTerm)}
                    class="px-6 py-2 bg-bg-secondary border border-border-ui text-text-primary rounded-xl font-bold disabled:opacity-50 hover:bg-border-ui transition-all cursor-pointer disabled:cursor-not-allowed"
                >
                    Página Anterior
                </button>
                <span class="text-sm font-bold text-text-secondary"
                    >Página {campersCurrentPage} de {campersTotalPages}</span
                >
                <button
                    type="button"
                    disabled={campersCurrentPage === campersTotalPages}
                    onclick={() =>
                        fetchCampers(campersCurrentPage + 1, camperSearchTerm)}
                    class="px-6 py-2 bg-brand text-white rounded-xl font-bold disabled:opacity-50 hover:brightness-110 transition-all cursor-pointer disabled:cursor-not-allowed"
                >
                    Próxima Página
                </button>
                <div class="flex-grow flex justify-end">
                    <button
                        type="button"
                        onclick={closeFormsList}
                        class="px-6 py-2 border border-border-ui text-text-primary rounded-xl font-bold hover:bg-text-primary/5 transition-all cursor-pointer"
                    >
                        Fechar
                    </button>
                </div>
            </div>
        {/if}
    </div>
{:else}
    <h2 class="text-3xl font-black mb-6">Formulários de Inscrição</h2>
    <div class="mb-6 flex gap-4 items-center">
        <input
            type="text"
            bind:value={eventSearchQuery}
            onkeydown={(e) => {
                if (e.key === "Enter") handleSearchEvents();
            }}
            placeholder="Pesquisar por nome do acampamento..."
            class="w-full bg-bg-secondary border-2 border-border-ui text-text-primary p-4 rounded-2xl focus:border-brand transition-all outline-none"
        />
        <button
            type="button"
            onclick={handleSearchEvents}
            class="px-8 py-4 bg-brand text-white rounded-2xl font-bold hover:brightness-110 transition-all shrink-0 cursor-pointer"
        >
            Buscar
        </button>
    </div>

    {#if events.length === 0}
        <div
            class="text-center py-24 bg-bg-secondary/30 rounded-[3rem] border-2 border-dashed border-border-ui uppercase tracking-widest"
        >
            <p class="text-text-secondary text-xs font-bold mb-6">
                Nenhum acampamento cadastrado.
            </p>
            {#if fetchEvents}
                <button
                    type="button"
                    onclick={() => fetchEvents(1)}
                    class="px-5 py-2 bg-text-primary text-bg-primary rounded-full text-[10px] font-bold hover:bg-brand hover:text-white transition-all cursor-pointer"
                >
                    Recarregar
                </button>
            {/if}
        </div>
    {:else if campingEvents.length === 0}
        <div
            class="text-center py-24 bg-bg-secondary/30 rounded-[3rem] border-2 border-dashed border-border-ui uppercase tracking-widest"
        >
            <p class="text-text-secondary text-xs font-bold mb-6">
                Nenhum acampamento corresponde à pesquisa.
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
                        {#each campingEvents as event}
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
                                    <div
                                        class="flex flex-wrap justify-end gap-2"
                                    >
                                        <button
                                            type="button"
                                            onclick={() => openFormsList(event)}
                                            class="px-4 py-2 bg-text-primary/5 text-brand rounded-lg hover:bg-brand/10 transition-colors text-sm font-bold flex items-center gap-2 cursor-pointer"
                                            title="Visualizar Formulários"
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
                                            Visualizar Formulários
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        {/each}
                    </tbody>
                </table>
            </div>
        </div>

        {#if fetchEvents}
            <div class="flex justify-between items-center mt-6">
                <button
                    type="button"
                    disabled={currentPage === 1}
                    onclick={() => fetchEvents(currentPage - 1, eventSearchQuery)}
                    class="px-6 py-2 bg-bg-secondary border border-border-ui text-text-primary rounded-xl font-bold disabled:opacity-50 hover:bg-border-ui transition-all cursor-pointer disabled:cursor-not-allowed"
                >
                    Página Anterior
                </button>
                <span class="text-sm font-bold text-text-secondary"
                    >Página {currentPage} de {totalPages}</span
                >
                <button
                    type="button"
                    disabled={currentPage === totalPages}
                    onclick={() => fetchEvents(currentPage + 1, eventSearchQuery)}
                    class="px-6 py-2 bg-brand text-white rounded-xl font-bold disabled:opacity-50 hover:brightness-110 transition-all cursor-pointer disabled:cursor-not-allowed"
                >
                    Próxima Página
                </button>
            </div>
        {/if}
    {/if}
{/if}

<!-- Modal Visualizar / Devolver Formulário (compartilhado) -->
<FormViewerModal
    isOpen={showFormModal}
    subscription={viewingCamper}
    {token}
    onClose={closeFormModal}
    onFormReturned={() => fetchCampers(campersCurrentPage, camperSearchTerm)}
    {showModal}
/>
