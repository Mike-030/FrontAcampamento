<script>
    import { onMount } from "svelte";
    import Modal from "../ui/Modal.svelte";
    import { user as authUser, updateUser } from "$lib/stores/auth.js";

    let { token, isAdmin = false } = $props();
    let canManageRoles = $derived(isAdmin || $authUser?.is_admin === true);

    const API_URL = import.meta.env.VITE_API_URL;

    let users = $state([]);
    let loadingUsers = $state(true);
    let updatingRoleUserId = $state(null);
    let searchQuery = $state("");
    let currentPage = $state(1);
    let totalPages = $state(1);

    let selectedUser = $state(null);
    let userSubscriptions = $state([]);
    let loadingSubscriptions = $state(false);
    let subSearchQuery = $state("");

    let editingSubscription = $state(null);
    let selectionMethods = $state([]);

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

    let filteredSubscriptions = $derived(
        userSubscriptions.filter(
            (s) =>
                (s.event?.name &&
                    s.event.name
                        .toLowerCase()
                        .includes(subSearchQuery.toLowerCase())) ||
                (s.subscription_type &&
                    s.subscription_type
                        .toLowerCase()
                        .includes(subSearchQuery.toLowerCase())),
        ),
    );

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

    onMount(() => {
        fetchUsers();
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
                "Erro de conexão ao carregar métodos de seleção.",
            );
        }
    }

    async function fetchUsers(page = 1) {
        try {
            loadingUsers = true;
            let url = `${API_URL}/v1/users?page=${page}`;
            if (searchQuery.trim()) {
                url += `&search=${encodeURIComponent(searchQuery.trim())}`;
            }
            const response = await fetch(url, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                },
            });
            const data = await response.json();
            if (response.ok) {
                users = data.data || [];
                currentPage = data.meta?.current_page || 1;
                totalPages = data.meta?.last_page || 1;
            } else {
                console.error("Erro ao buscar usuários: ", data);
                showModal(
                    "error",
                    data.message || "Erro ao buscar a lista de usuários.",
                );
            }
        } catch (err) {
            console.error("Erro de conexão: ", err);
            showModal(
                "error",
                "Não foi possível conectar com o servidor para carregar os usuários.",
            );
        } finally {
            loadingUsers = false;
        }
    }

    async function fetchSubscriptions(userId) {
        try {
            loadingSubscriptions = true;
            const response = await fetch(
                `${API_URL}/v1/subscriptions?user_id=${userId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        Accept: "application/json",
                    },
                },
            );
            const data = await response.json();
            if (response.ok) {
                userSubscriptions = data.data || [];
            } else {
                console.error("Erro ao buscar inscrições: ", data);
                showModal(
                    "error",
                    data.message || "Erro ao buscar as inscrições do usuário.",
                );
            }
        } catch (err) {
            console.error("Erro de conexão: ", err);
            showModal(
                "error",
                "Não foi possível conectar com o servidor para carregar as inscrições.",
            );
        } finally {
            loadingSubscriptions = false;
        }
    }

    function viewUserProfile(user) {
        selectedUser = user;
        fetchSubscriptions(user.id);
    }

    function backToList() {
        selectedUser = null;
        userSubscriptions = [];
        subSearchQuery = "";
        editingSubscription = null;
    }

    /**
     * @param {any} targetUser
     * @param {'is_admin' | 'is_counselor'} roleField
     */
    function requestToggleRole(targetUser, roleField) {
        const isAdminRole = roleField === "is_admin";
        const roleLabel = isAdminRole ? "Administrador" : "Conselheiro";
        const currentlyHasRole = Boolean(targetUser[roleField]);

        if (
            isAdminRole &&
            currentlyHasRole &&
            $authUser?.id === targetUser.id
        ) {
            showModal(
                "error",
                "Você não pode remover o seu próprio cargo de administrador.",
            );
            return;
        }

        const confirmMessage = currentlyHasRole
            ? `Tem certeza que deseja remover o cargo de ${roleLabel} de "${targetUser.name}"?`
            : `Tem certeza que deseja promover "${targetUser.name}" ao cargo de ${roleLabel}?`;

        showModal("confirm", confirmMessage, async () => {
            closeModal();
            await executeToggleRole(targetUser, roleField, !currentlyHasRole);
        });
    }

    /**
     * @param {any} targetUser
     * @param {'is_admin' | 'is_counselor'} roleField
     * @param {boolean} newValue
     */
    async function executeToggleRole(targetUser, roleField, newValue) {
        const roleLabel =
            roleField === "is_admin" ? "Administrador" : "Conselheiro";

        try {
            updatingRoleUserId = targetUser.id;
            const response = await fetch(
                `${API_URL}/v1/users/${targetUser.id}`,
                {
                    method: "PUT",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                        Accept: "application/json",
                    },
                    body: JSON.stringify({ [roleField]: newValue }),
                },
            );

            const data = await response.json().catch(() => ({}));

            if (response.ok) {
                const updated = data.data || {
                    ...targetUser,
                    [roleField]: newValue,
                };
                users = users.map((u) =>
                    u.id === targetUser.id ? { ...u, ...updated } : u,
                );
                if (selectedUser && selectedUser.id === targetUser.id) {
                    selectedUser = { ...selectedUser, ...updated };
                }
                if ($authUser?.id === targetUser.id) {
                    updateUser({ ...$authUser, ...updated });
                }

                showModal(
                    "success",
                    newValue
                        ? `"${targetUser.name}" foi promovido(a) a ${roleLabel} com sucesso!`
                        : `Cargo de ${roleLabel} removido de "${targetUser.name}" com sucesso!`,
                );
            } else {
                const errorMessage = data.errors
                    ? Object.values(data.errors)[0]?.[0]
                    : data.message;
                showModal(
                    "error",
                    errorMessage ||
                        `Erro ao atualizar o cargo de ${roleLabel}.`,
                );
            }
        } catch (err) {
            console.error("Erro ao alterar cargo do usuário: ", err);
            showModal(
                "error",
                "Não foi possível conectar com o servidor para alterar o cargo.",
            );
        } finally {
            updatingRoleUserId = null;
        }
    }

    function editSubscription(sub) {
        editingSubscription = { ...sub };
    }

    function cancelEditSubscription() {
        editingSubscription = null;
    }

    function saveSubscription() {
        showModal(
            "confirm",
            "Tem certeza que deseja salvar as alterações nesta inscrição? ",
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
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                        Accept: "application/json",
                    },
                    body: JSON.stringify(editingSubscription),
                },
            );

            if (response.ok) {
                showModal("success", "Inscrição atualizada com sucesso!");
                fetchSubscriptions(selectedUser.id);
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

    function formatCPF(cpf) {
        if (!cpf) return "-";
        const cleaned = cpf.replace(/\D/g, "");
        if (cleaned.length !== 11) return cpf;
        return cleaned.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
    }

    function formatPhone(phone) {
        if (!phone) return "-";
        const cleaned = String(phone).replace(/\D/g, "");
        if (cleaned.length === 11) {
            return cleaned.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");
        } else if (cleaned.length === 10) {
            return cleaned.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3");
        }
        return phone;
    }

    function formatDate(dateStr) {
        if (!dateStr) return "-";
        try {
            return new Date(dateStr).toLocaleDateString("pt-BR");
        } catch {
            return dateStr;
        }
    }

    function formatSex(sex) {
        if (sex === "M") return "Masculino";
        if (sex === "F") return "Feminino";
        return "-";
    }

    function formatCurrency(value) {
        if (!value && value !== 0) return "-";
        return `R$ ${parseFloat(value).toFixed(2).replace(".", ", ")}`;
    }
</script>

<div class="space-y-8 animate-fade-in">
    {#if !selectedUser}
        <div>
            <h2 class="text-3xl font-black mb-6">Usuários Cadastrados</h2>
            <div class="mb-6 flex gap-4 items-center">
                <input
                    type="text"
                    bind:value={searchQuery}
                    onkeydown={(e) => {
                        if (e.key === "Enter") fetchUsers(1);
                    }}
                    placeholder="Pesquisar por nome, email ou CPF..."
                    class="w-full bg-bg-secondary border-2 border-border-ui text-text-primary p-4 rounded-2xl focus:border-brand transition-all outline-none"
                />
                <button
                    onclick={() => fetchUsers(1)}
                    class="px-8 py-4 bg-brand text-white rounded-2xl font-bold hover:brightness-110 transition-all shrink-0"
                >
                    Buscar
                </button>
            </div>

            {#if loadingUsers}
                <div
                    class="flex flex-col items-center justify-center py-20 text-text-secondary"
                >
                    <div
                        class="w-10 h-10 border-[3px] border-brand border-t-transparent rounded-full animate-spin mb-4"
                    ></div>
                    <p class="animate-pulse">Carregando usuários...</p>
                </div>
            {:else if users.length === 0}
                <div
                    class="text-center py-24 bg-bg-secondary/30 rounded-[3rem] border-2 border-dashed border-border-ui uppercase tracking-widest"
                >
                    <p class="text-text-secondary text-xs font-bold mb-6">
                        Nenhum usuário encontrado
                    </p>
                </div>
            {:else}
                <div
                    class="bg-bg-secondary border border-border-ui rounded-[2rem] overflow-hidden shadow-xl"
                >
                    <div class="overflow-x-auto">
                        <table
                            class="w-full text-left text-sm text-text-primary"
                        >
                            <thead
                                class="text-xs uppercase bg-bg-primary border-b border-border-ui"
                            >
                                <tr>
                                    <th
                                        class="px-6 py-4 font-bold text-text-secondary"
                                        >Nome</th
                                    >
                                    <th
                                        class="px-6 py-4 font-bold text-text-secondary"
                                        >Email</th
                                    >
                                    <th
                                        class="px-6 py-4 font-bold text-text-secondary"
                                        >CPF</th
                                    >
                                    <th
                                        class="px-6 py-4 font-bold text-text-secondary"
                                        >Cargos</th
                                    >
                                    <th
                                        class="px-6 py-4 font-bold text-text-secondary text-right"
                                        >Ações</th
                                    >
                                </tr>
                            </thead>
                            <tbody>
                                {#each users as user}
                                    <tr
                                        class="border-b border-border-ui hover:bg-bg-primary/50 transition-colors"
                                    >
                                        <td class="px-6 py-4 font-medium"
                                            >{user.name}</td
                                        >
                                        <td class="px-6 py-4">{user.email}</td>
                                        <td class="px-6 py-4"
                                            >{user.masked_cpf ||
                                                formatCPF(user.cpf)}</td
                                        >
                                        <td class="px-6 py-4">
                                            <div class="flex flex-wrap gap-1.5">
                                                {#if user.is_admin}
                                                    <span
                                                        class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-brand/15 text-brand border border-brand/30"
                                                    >
                                                        Admin
                                                    </span>
                                                {/if}
                                                {#if user.is_counselor}
                                                    <span
                                                        class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                                                    >
                                                        Conselheiro
                                                    </span>
                                                {/if}
                                                {#if !user.is_admin && !user.is_counselor}
                                                    <span
                                                        class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-bg-primary text-text-secondary border border-border-ui"
                                                    >
                                                        Usuário
                                                    </span>
                                                {/if}
                                            </div>
                                        </td>
                                        <td class="px-6 py-4">
                                            <div
                                                class="flex flex-wrap justify-end gap-2"
                                            >
                                                {#if canManageRoles}
                                                    <button
                                                        type="button"
                                                        disabled={updatingRoleUserId ===
                                                            user.id ||
                                                            (user.is_admin &&
                                                                $authUser?.id ===
                                                                    user.id)}
                                                        onclick={() =>
                                                            requestToggleRole(
                                                                user,
                                                                "is_admin",
                                                            )}
                                                        class="px-3.5 py-2 rounded-full text-[10px] font-bold transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed {user.is_admin
                                                            ? 'bg-red-500/10 text-red-500 border border-red-500/25 hover:bg-red-500 hover:text-white'
                                                            : 'bg-brand/10 text-brand border border-brand/30 hover:bg-brand hover:text-white'}"
                                                        title={user.is_admin
                                                            ? "Remover cargo de Administrador"
                                                            : "Promover a Administrador"}
                                                    >
                                                        {user.is_admin
                                                            ? "Remover Admin"
                                                            : "Promover Admin"}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        disabled={updatingRoleUserId ===
                                                            user.id}
                                                        onclick={() =>
                                                            requestToggleRole(
                                                                user,
                                                                "is_counselor",
                                                            )}
                                                        class="px-3.5 py-2 rounded-full text-[10px] font-bold transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed {user.is_counselor
                                                            ? 'bg-red-500/10 text-red-500 border border-red-500/25 hover:bg-red-500 hover:text-white'
                                                            : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 hover:bg-emerald-600 hover:text-white'}"
                                                        title={user.is_counselor
                                                            ? "Remover cargo de Conselheiro"
                                                            : "Promover a Conselheiro"}
                                                    >
                                                        {user.is_counselor
                                                            ? "Remover Conselheiro"
                                                            : "Promover Conselheiro"}
                                                    </button>
                                                {/if}
                                                <button
                                                    type="button"
                                                    disabled={updatingRoleUserId ===
                                                        user.id ||
                                                        (user.is_admin &&
                                                            $authUser?.id ===
                                                                user.id)}
                                                    onclick={() =>
                                                        requestToggleRole(
                                                            user,
                                                            "is_admin",
                                                        )}
                                                    class="px-3.5 py-2 rounded-full text-[10px] font-bold transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed {user.is_admin
                                                        ? 'bg-red-500/10 text-red-500 border border-red-500/25 hover:bg-red-500 hover:text-white'
                                                        : 'bg-brand/10 text-brand border border-brand/30 hover:bg-brand hover:text-white'}"
                                                    title={user.is_admin
                                                        ? "Remover cargo de Administrador"
                                                        : "Promover a Administrador"}
                                                >
                                                    {user.is_admin
                                                        ? "Remover Admin"
                                                        : "Promover Admin"}
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={updatingRoleUserId ===
                                                        user.id}
                                                    onclick={() =>
                                                        requestToggleRole(
                                                            user,
                                                            "is_counselor",
                                                        )}
                                                    class="px-3.5 py-2 rounded-full text-[10px] font-bold transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed {user.is_counselor
                                                        ? 'bg-red-500/10 text-red-500 border border-red-500/25 hover:bg-red-500 hover:text-white'
                                                        : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 hover:bg-emerald-600 hover:text-white'}"
                                                    title={user.is_counselor
                                                        ? "Remover cargo de Conselheiro"
                                                        : "Promover a Conselheiro"}
                                                >
                                                    {user.is_counselor
                                                        ? "Remover Conselheiro"
                                                        : "Promover Conselheiro"}
                                                </button>
                                                <button
                                                    type="button"
                                                    onclick={() =>
                                                        viewUserProfile(user)}
                                                    class="px-5 py-2 bg-text-primary text-bg-primary rounded-full text-[10px] font-bold hover:bg-brand hover:text-white transition-all cursor-pointer"
                                                    title="Ver Perfil"
                                                >
                                                    Ver Perfil
                                                </button>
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
                        onclick={() => fetchUsers(currentPage - 1)}
                        class="px-6 py-2 bg-bg-secondary border border-border-ui text-text-primary rounded-xl font-bold disabled:opacity-50 hover:bg-border-ui transition-all cursor-pointer disabled:cursor-not-allowed"
                    >
                        Página Anterior
                    </button>
                    <span class="text-sm font-bold text-text-secondary"
                        >Página {currentPage} de {totalPages}</span
                    >
                    <button
                        disabled={currentPage === totalPages}
                        onclick={() => fetchUsers(currentPage + 1)}
                        class="px-6 py-2 bg-brand text-white rounded-xl font-bold disabled:opacity-50 hover:brightness-110 transition-all cursor-pointer disabled:cursor-not-allowed"
                    >
                        Próxima Página
                    </button>
                </div>
            {/if}
        </div>
    {:else}
        <div>
            <button
                onclick={backToList}
                class="flex items-center gap-2 text-text-secondary hover:text-brand transition-colors mb-6 font-bold text-sm uppercase tracking-wider"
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
                    stroke-linejoin="round"
                >
                    <path d="m15 18-6-6 6-6" />
                </svg>
                Voltar para lista
            </button>

            <div
                class="bg-bg-secondary border border-border-ui p-8 rounded-[2.5rem] mb-8"
            >
                <div
                    class="flex flex-wrap items-center justify-between gap-4 mb-6"
                >
                    <h2 class="text-2xl font-black">Informações do Usuário</h2>
                    <div class="flex flex-wrap gap-2">
                        {#if selectedUser.is_admin}
                            <span
                                class="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-brand/15 text-brand border border-brand/30"
                            >
                                Administrador
                            </span>
                        {/if}
                        {#if selectedUser.is_counselor}
                            <span
                                class="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                            >
                                Conselheiro
                            </span>
                        {/if}
                        {#if !selectedUser.is_admin && !selectedUser.is_counselor}
                            <span
                                class="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-bg-primary text-text-secondary border border-border-ui"
                            >
                                Usuário
                            </span>
                        {/if}
                    </div>
                </div>
                <div
                    class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                >
                    <div>
                        <p
                            class="text-[10px] text-text-secondary uppercase tracking-widest font-bold mb-1"
                        >
                            Nome
                        </p>
                        <p class="font-medium">{selectedUser.name || "-"}</p>
                    </div>
                    <div>
                        <p
                            class="text-[10px] text-text-secondary uppercase tracking-widest font-bold mb-1"
                        >
                            Email
                        </p>
                        <p class="font-medium">{selectedUser.email || "-"}</p>
                    </div>
                    <div>
                        <p
                            class="text-[10px] text-text-secondary uppercase tracking-widest font-bold mb-1"
                        >
                            CPF
                        </p>
                        <p class="font-medium">
                            {selectedUser.masked_cpf ||
                                formatCPF(selectedUser.cpf)}
                        </p>
                    </div>
                    <div>
                        <p
                            class="text-[10px] text-text-secondary uppercase tracking-widest font-bold mb-1"
                        >
                            Telefone
                        </p>
                        <p class="font-medium">
                            {formatPhone(selectedUser.phone)}
                        </p>
                    </div>
                    <div>
                        <p
                            class="text-[10px] text-text-secondary uppercase tracking-widest font-bold mb-1"
                        >
                            Sexo
                        </p>
                        <p class="font-medium">{formatSex(selectedUser.sex)}</p>
                    </div>
                    <div>
                        <p
                            class="text-[10px] text-text-secondary uppercase tracking-widest font-bold mb-1"
                        >
                            Data de Nascimento
                        </p>
                        <p class="font-medium">
                            {formatDate(selectedUser.birthday)}
                        </p>
                    </div>
                    {#if selectedUser.marital_status}
                        <div>
                            <p
                                class="text-[10px] text-text-secondary uppercase tracking-widest font-bold mb-1"
                            >
                                Estado Civil
                            </p>
                            <p class="font-medium">
                                {selectedUser.marital_status.title || "-"}
                            </p>
                        </div>
                    {/if}
                    {#if selectedUser.address}
                        <div class="md:col-span-2 lg:col-span-3">
                            <p
                                class="text-[10px] text-text-secondary uppercase tracking-widest font-bold mb-1"
                            >
                                Endereço
                            </p>
                            <p class="font-medium">
                                {selectedUser.address.street || ""}{selectedUser
                                    .address.number
                                    ? `, ${selectedUser.address.number}`
                                    : ""}{selectedUser.address.complement
                                    ? ` - ${selectedUser.address.complement}`
                                    : ""}
                                {selectedUser.address.neighborhood
                                    ? ` - ${selectedUser.address.neighborhood}`
                                    : ""}
                                {selectedUser.address.city
                                    ? `, ${selectedUser.address.city}`
                                    : ""}
                                {selectedUser.address.cep
                                    ? ` - CEP: ${selectedUser.address.cep}`
                                    : ""}
                            </p>
                        </div>
                    {/if}
                </div>

                <div
                    class="mt-6 pt-6 border-t border-border-ui flex flex-wrap items-center gap-3"
                >
                    <button
                        type="button"
                        onclick={() => viewDocument(selectedUser)}
                        class="px-6 py-3 bg-brand text-white font-bold rounded-xl hover:brightness-110 transition-all flex items-center gap-2 cursor-pointer"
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
                            stroke-linejoin="round"
                            ><rect
                                width="18"
                                height="18"
                                x="3"
                                y="3"
                                rx="2"
                                ry="2"
                            /><circle cx="9" cy="9" r="2" /><path
                                d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"
                            /></svg
                        >
                        Ver Documento
                    </button>

                    <button
                        type="button"
                        disabled={updatingRoleUserId === selectedUser.id ||
                            (selectedUser.is_admin &&
                                $authUser?.id === selectedUser.id)}
                        onclick={() =>
                            requestToggleRole(selectedUser, "is_admin")}
                        class="px-6 py-3 font-bold rounded-xl transition-all flex items-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed {selectedUser.is_admin
                            ? 'bg-red-500/10 text-red-500 border border-red-500/25 hover:bg-red-500 hover:text-white'
                            : 'bg-brand/10 text-brand border border-brand/30 hover:bg-brand hover:text-white'}"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2.5"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            ><path
                                d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
                            /></svg
                        >
                        {selectedUser.is_admin
                            ? "Remover Admin"
                            : "Promover Admin"}
                    </button>
                    {#if canManageRoles}
                        <button
                            type="button"
                            disabled={updatingRoleUserId === selectedUser.id ||
                                (selectedUser.is_admin &&
                                    $authUser?.id === selectedUser.id)}
                            onclick={() =>
                                requestToggleRole(selectedUser, "is_admin")}
                            class="px-6 py-3 font-bold rounded-xl transition-all flex items-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed {selectedUser.is_admin
                                ? 'bg-red-500/10 text-red-500 border border-red-500/25 hover:bg-red-500 hover:text-white'
                                : 'bg-brand/10 text-brand border border-brand/30 hover:bg-brand hover:text-white'}"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="2.5"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                ><path
                                    d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
                                /></svg
                            >
                            {selectedUser.is_admin
                                ? "Remover Admin"
                                : "Promover Admin"}
                        </button>

                        <button
                            type="button"
                            disabled={updatingRoleUserId === selectedUser.id}
                            onclick={() =>
                                requestToggleRole(selectedUser, "is_counselor")}
                            class="px-6 py-3 font-bold rounded-xl transition-all flex items-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed {selectedUser.is_counselor
                                ? 'bg-red-500/10 text-red-500 border border-red-500/25 hover:bg-red-500 hover:text-white'
                                : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 hover:bg-emerald-600 hover:text-white'}"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="2.5"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                ><path
                                    d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"
                                /><circle cx="9" cy="7" r="4" /><polyline
                                    points="16 11 18 13 22 9"
                                /></svg
                            >
                            {selectedUser.is_counselor
                                ? "Remover Conselheiro"
                                : "Promover Conselheiro"}
                        </button>
                        <button
                            type="button"
                            disabled={updatingRoleUserId === selectedUser.id}
                            onclick={() =>
                                requestToggleRole(selectedUser, "is_counselor")}
                            class="px-6 py-3 font-bold rounded-xl transition-all flex items-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed {selectedUser.is_counselor
                                ? 'bg-red-500/10 text-red-500 border border-red-500/25 hover:bg-red-500 hover:text-white'
                                : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 hover:bg-emerald-600 hover:text-white'}"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="2.5"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                ><path
                                    d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"
                                /><circle cx="9" cy="7" r="4" /><polyline
                                    points="16 11 18 13 22 9"
                                /></svg
                            >
                            {selectedUser.is_counselor
                                ? "Remover Conselheiro"
                                : "Promover Conselheiro"}
                        </button>
                    {/if}
                </div>
            </div>

            <div class="flex justify-between items-center mb-6">
                <h2 class="text-2xl font-black">Inscrições do Usuário</h2>
                <div class="w-1/2">
                    <input
                        type="text"
                        bind:value={subSearchQuery}
                        placeholder="Pesquisar inscrições..."
                        class="w-full bg-bg-secondary border-2 border-border-ui text-text-primary p-3 rounded-xl focus:border-brand transition-all outline-none"
                    />
                </div>
            </div>

            {#if loadingSubscriptions}
                <div
                    class="flex flex-col items-center justify-center py-10 text-text-secondary"
                >
                    <div
                        class="w-8 h-8 border-[3px] border-brand border-t-transparent rounded-full animate-spin mb-4"
                    ></div>
                    <p class="animate-pulse text-sm">
                        Carregando inscrições...
                    </p>
                </div>
            {:else if filteredSubscriptions.length === 0}
                <div
                    class="text-center py-12 bg-bg-secondary/30 rounded-[2rem] border-2 border-dashed border-border-ui uppercase tracking-widest"
                >
                    <p class="text-text-secondary text-xs font-bold">
                        Nenhuma inscrição encontrada
                    </p>
                </div>
            {:else}
                <div
                    class="grid grid-cols-1 xl:grid-cols-2 gap-8 text-text-primary"
                >
                    {#each filteredSubscriptions as sub}
                        <div
                            class="bg-bg-secondary border border-border-ui p-6 rounded-[2rem] relative"
                        >
                            <h3 class="text-xl font-black mb-4">
                                {sub.event?.name || "Inscrição"}
                            </h3>
                            <div class="grid grid-cols-2 gap-4 mb-6">
                                <div>
                                    <p
                                        class="text-[10px] text-text-secondary uppercase tracking-widest font-bold mb-1"
                                    >
                                        Status de Pagamento
                                    </p>
                                    <p class="font-medium text-sm">
                                        <span
                                            class="px-2 py-0.5 rounded text-xs font-bold {sub.paid_the_fee
                                                ? 'bg-green-500/10 text-green-500'
                                                : 'bg-yellow-500/10 text-yellow-500'}"
                                        >
                                            {sub.paid_the_fee
                                                ? "Confirmado"
                                                : "Pendente"}
                                        </span>
                                    </p>
                                </div>
                                <div>
                                    <p
                                        class="text-[10px] text-text-secondary uppercase tracking-widest font-bold mb-1"
                                    >
                                        Tipo
                                    </p>
                                    <p class="font-medium text-sm">
                                        {sub.subscription_type || "-"}
                                    </p>
                                </div>
                                {#if sub.event?.activitable_type !== "App\\Models\\Event"}
                                    <div>
                                        <p
                                            class="text-[10px] text-text-secondary uppercase tracking-widest font-bold mb-1"
                                        >
                                            Sorteado
                                        </p>
                                        <p class="font-medium text-sm">
                                            <span
                                                class="px-2 py-0.5 rounded text-xs font-bold {sub.was_selected
                                                    ? 'bg-green-500/10 text-green-500'
                                                    : 'bg-red-500/10 text-red-500'}"
                                            >
                                                {sub.was_selected
                                                    ? "Sim"
                                                    : "Não"}
                                            </span>
                                        </p>
                                    </div>
                                {/if}
                                {#if sub.event?.category}
                                    <div>
                                        <p
                                            class="text-[10px] text-text-secondary uppercase tracking-widest font-bold mb-1"
                                        >
                                            Categoria
                                        </p>
                                        <p class="font-medium text-sm">
                                            {sub.event.category.name}
                                        </p>
                                    </div>
                                {/if}
                                {#if sub.event?.year}
                                    <div>
                                        <p
                                            class="text-[10px] text-text-secondary uppercase tracking-widest font-bold mb-1"
                                        >
                                            Ano
                                        </p>
                                        <p class="font-medium text-sm">
                                            {sub.event.year}
                                        </p>
                                    </div>
                                {/if}
                                {#if sub.event?.activitable?.camper_fee || sub.event?.activitable?.ticket_price}
                                    <div>
                                        <p
                                            class="text-[10px] text-text-secondary uppercase tracking-widest font-bold mb-1"
                                        >
                                            Valor
                                        </p>
                                        <p
                                            class="font-medium text-sm text-brand"
                                        >
                                            {formatCurrency(
                                                sub.event.activitable
                                                    .camper_fee ||
                                                    sub.event.activitable
                                                        .ticket_price,
                                            )}
                                        </p>
                                    </div>
                                {/if}
                            </div>
                            <div
                                class="flex justify-end pt-4 border-t border-border-ui"
                            >
                                <button
                                    onclick={() => editSubscription(sub)}
                                    class="px-4 py-2 bg-text-primary text-bg-primary rounded-xl text-xs font-bold hover:bg-brand hover:text-white transition-all"
                                >
                                    Editar Inscrição
                                </button>
                            </div>
                        </div>
                    {/each}
                </div>
            {/if}
        </div>
    {/if}
</div>

{#if editingSubscription}
    <div
        class="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
    >
        <div
            class="bg-bg-secondary w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden border border-border-ui transform transition-all"
        >
            <div class="p-8">
                <h3 class="text-2xl font-black mb-6">Editar Inscrição</h3>

                <div class="space-y-6">
                    {#if editingSubscription.event?.activitable_type === "App\\Models\\Event"}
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

{#if showDocumentModal && viewingDocumentUser}
    <div
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
    >
        <div
            class="bg-bg-secondary w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col border border-border-ui transform transition-all"
        >
            <div
                class="p-6 border-b border-border-ui flex items-center justify-between bg-bg-primary/50"
            >
                <h3 class="text-2xl font-black text-text-primary">
                    Documento de {viewingDocumentUser.name}
                </h3>
                <button
                    onclick={closeDocumentModal}
                    aria-label="Fechar modal de documento"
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
            <div
                class="p-6 overflow-y-auto flex-1 bg-bg-primary flex justify-center items-center"
            >
                {#if viewingDocumentUser.photo}
                    <img
                        src={viewingDocumentUser.photo.startsWith("http") ||
                        viewingDocumentUser.photo.startsWith("data: ")
                            ? viewingDocumentUser.photo
                            : `${API_URL}/storage/${viewingDocumentUser.photo}`}
                        alt="Documento"
                        class="max-w-full max-h-[60vh] rounded-xl object-contain border border-border-ui shadow-md"
                    />
                {:else}
                    <div
                        class="text-center py-12 text-text-secondary font-bold"
                    >
                        <p>Este usuário não possui documento cadastrado.</p>
                    </div>
                {/if}
            </div>
            <div
                class="p-6 border-t border-border-ui bg-bg-secondary flex justify-end"
            >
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

<Modal {modalState} {closeModal} />
