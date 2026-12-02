<script>
    // Props recebidas: estado geral do modal (tipo, mensagem, etc.) e a função para fechá-lo
    let { modalState = {}, closeModal } = $props();
</script>

<!-- Renderização Condicional: O Modal só aparece se isOpen for true -->
{#if modalState.isOpen}
    <!-- Fundo Escurecido (Backdrop) -->
    <div
        class="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 backdrop-blur-sm transition-opacity p-4"
    >
        <!-- Container Principal do Modal -->
        <div
            class="bg-bg-primary border border-border-ui p-8 rounded-3xl shadow-2xl max-w-md w-full transform transition-all animate-in fade-in zoom-in-95 duration-200"
        >
            <div class="flex flex-col items-center text-center">
                
                <!-- Variação: Modal de Erro -->
                {#if modalState.type === "error"}
                    <div
                        class="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-6 text-red-500 border border-red-500/20"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            class="h-8 w-8"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                stroke-width="2"
                                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                            />
                        </svg>
                    </div>
                    <h3 class="text-2xl font-black text-red-500 mb-3">
                        {modalState.title || "Ops, algo falhou!"}
                    </h3>
                <!-- Variação: Modal de Sucesso -->
                {:else if modalState.type === "success"}
                    <div
                        class="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mb-6 text-green-500 border border-green-500/20"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            class="h-8 w-8"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                stroke-width="3"
                                d="M5 13l4 4L19 7"
                            />
                        </svg>
                    </div>
                    <h3 class="text-2xl font-black text-green-500 mb-3">
                        {modalState.title || "Sucesso!"}
                    </h3>
                <!-- Variação: Modal de Confirmação (Pergunta ao usuário) -->
                {:else if modalState.type === "confirm"}
                    <div
                        class="w-16 h-16 rounded-full bg-yellow-500/10 flex items-center justify-center mb-6 text-yellow-500 border border-yellow-500/20"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            class="h-8 w-8"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                stroke-width="2"
                                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                            />
                        </svg>
                    </div>
                    <h3 class="text-2xl font-black text-yellow-500 mb-3">
                        {modalState.title || "Atenção"}
                    </h3>
                <!-- Variação: Modal de Informação / Aviso -->
                {:else if modalState.type === "info"}
                    <div
                        class="w-16 h-16 rounded-full bg-brand/10 flex items-center justify-center mb-6 text-brand border border-brand/20"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            class="h-8 w-8"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                stroke-width="2"
                                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                        </svg>
                    </div>
                    <h3 class="text-2xl font-black text-brand mb-3">
                        {modalState.title || "Aviso"}
                    </h3>
                {/if}


                <!-- Mensagem Exibida no Modal -->
                <p
                    class="text-text-secondary text-sm font-medium leading-relaxed mb-8 whitespace-pre-line"
                >
                    {modalState.message}
                </p>

                <!-- Botões de Ação do Modal -->
                {#if modalState.type === "confirm"}
                    <!-- Botões para Modal de Confirmação: Voltar / Confirmar -->
                    <div class="flex gap-4 w-full">
                        <button
                            onclick={closeModal}
                            class="w-1/2 py-3.5 rounded-xl text-sm font-black uppercase tracking-wider bg-bg-secondary text-text-secondary border border-border-ui hover:border-brand hover:text-text-primary transition-all"
                        >
                            Voltar
                        </button>
                        <button
                            onclick={modalState.onConfirm}
                            class="w-1/2 py-3.5 rounded-xl text-sm font-black uppercase tracking-wider bg-red-500 hover:bg-red-600 text-white transition-all"
                        >
                            Confirmar
                        </button>
                    </div>
                {:else}
                    <!-- Botão Padrão para Modais de Erro/Sucesso: Entendi -->
                    <button
                        onclick={() => {
                            if (modalState.onConfirm) modalState.onConfirm();
                            closeModal();
                        }}
                        class="w-full py-3.5 rounded-xl text-sm font-black uppercase tracking-wider transition-all cursor-pointer {modalState.type ===
                       'error'
                            ? 'bg-red-500 hover:bg-red-600 text-white'
                            : modalState.type === 'info'
                              ? 'bg-brand hover:brightness-110 text-white'
                              : 'bg-green-500 hover:bg-green-600 text-white'}"
                    >
                        Entendi
                    </button>
                {/if}
            </div>
        </div>
    </div>
{/if}
