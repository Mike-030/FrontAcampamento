/**
 * Svelte action que torna as colunas (<th>) de qualquer <table> expansíveis/redimensionáveis
 * respeitando estritamente a largura máxima da própria tabela (100% do contêiner).
 *
 * - Arraste horizontal na divisória entre colunas (mouse/touch) redistribui a largura sem ultrapassar o tamanho máximo da tabela.
 * - Duplo clique na divisória autoajusta a coluna ao conteúdo dentro do espaço disponível.
 * - Setas esquerda/direita no teclado permitem ajuste fino com foco na divisória.
 *
 * @param {HTMLTableElement} table
 * @param {{ minWidth?: number, maxAutoFitWidth?: number }} [options]
 */
export function resizableColumns(table, options = {}) {
    let minWidth = options.minWidth ?? 96;
    let maxAutoFitWidth = options.maxAutoFitWidth ?? 640;

    /** @type {Array<() => void>} */
    let cleanups = [];
    let isLocked = false;

    table.classList.add("resizable-table");

    function getHeaderCells() {
        const thead = table.tHead;
        if (!thead || !thead.rows.length) return [];
        return Array.from(thead.rows[0].cells).filter(
            (cell) => cell.tagName === "TH",
        );
    }

    /**
     * Aplica um array de larguras em pixels como porcentagens exatas (soma = 100%)
     * garantindo que a tabela nunca ultrapasse seu tamanho máximo.
     *
     * @param {HTMLTableCellElement[]} headers
     * @param {number[]} pixelWidths
     * @param {number} totalWidth
     */
    function applyWidths(headers, pixelWidths, totalWidth) {
        if (!headers.length || totalWidth <= 0) return;

        headers.forEach((th, index) => {
            const pct = (pixelWidths[index] / totalWidth) * 100;
            th.style.width = `${pct.toFixed(4)}%`;
        });
    }

    function lockColumnWidths() {
        const headers = getHeaderCells();
        if (!headers.length) return;

        if (!isLocked) {
            const measured = headers.map((th) =>
                th.getBoundingClientRect().width,
            );
            const total = measured.reduce((sum, w) => sum + w, 0);

            if (total > 0) {
                applyWidths(headers, measured, total);
                table.style.tableLayout = "fixed";
                table.style.width = "100%";
                table.style.maxWidth = "100%";
                table.classList.add("resizable-table-active");
                isLocked = true;
            }
        }
    }

    /**
     * Calcula novas larguras para todas as colunas ao alterar a coluna `colIndex` por `delta`,
     * mantendo a soma total estritamente igual a `startTotalWidth` (limite máximo da tabela).
     *
     * @param {number[]} startWidths
     * @param {number} colIndex
     * @param {number} delta
     * @returns {number[]}
     */
    function computeBoundedWidths(startWidths, colIndex, delta) {
        const count = startWidths.length;
        const nextWidths = [...startWidths];
        if (colIndex < 0 || colIndex >= count - 1 || delta === 0) {
            return nextWidths;
        }

        const total = startWidths.reduce((acc, w) => acc + w, 0);
        const effectiveMin = Math.min(minWidth, Math.floor(total / count));

        if (delta > 0) {
            // Expande colIndex retirando espaço das colunas à direita sem ultrapassar o total da tabela
            let maxAvailable = 0;
            for (let j = colIndex + 1; j < count; j++) {
                maxAvailable += Math.max(0, startWidths[j] - effectiveMin);
            }

            const applied = Math.min(delta, maxAvailable);
            if (applied <= 0) return nextWidths;

            nextWidths[colIndex] = startWidths[colIndex] + applied;

            let remainingToTake = applied;
            for (let j = colIndex + 1; j < count && remainingToTake > 0; j++) {
                const canTake = Math.max(0, startWidths[j] - effectiveMin);
                const take = Math.min(canTake, remainingToTake);
                nextWidths[j] = startWidths[j] - take;
                remainingToTake -= take;
            }
        } else {
            // Reduz colIndex (até o mínimo) transferindo o espaço liberado para a coluna adjacente à direita
            const maxShrink = Math.max(0, startWidths[colIndex] - effectiveMin);
            const shrink = Math.min(-delta, maxShrink);
            if (shrink <= 0) return nextWidths;

            nextWidths[colIndex] = startWidths[colIndex] - shrink;
            nextWidths[colIndex + 1] = startWidths[colIndex + 1] + shrink;
        }

        return nextWidths;
    }

    /**
     * Calcula a largura ideal do conteúdo de uma coluna para autoajuste (duplo clique),
     * limitada ao espaço disponível dentro da largura máxima da tabela.
     *
     * @param {HTMLTableCellElement} th
     * @param {number} colIndex
     */
    function autoFitColumn(th, colIndex) {
        lockColumnWidths();
        const headers = getHeaderCells();
        if (colIndex >= headers.length - 1) return;

        const startWidths = headers.map((h) => h.getBoundingClientRect().width);
        const total = startWidths.reduce((acc, w) => acc + w, 0);

        let needed = minWidth;
        const measureEl = (el) => {
            const clone = el.cloneNode(true);
            if (!(clone instanceof HTMLElement)) return 0;
            clone
                .querySelectorAll(".col-resize-handle")
                .forEach((node) => node.remove());

            const style = window.getComputedStyle(el);
            const probe = document.createElement("div");
            probe.style.position = "fixed";
            probe.style.visibility = "hidden";
            probe.style.pointerEvents = "none";
            probe.style.whiteSpace = "nowrap";
            probe.style.width = "max-content";
            probe.style.font = style.font;
            probe.style.letterSpacing = style.letterSpacing;
            probe.style.textTransform = style.textTransform;
            probe.style.paddingLeft = style.paddingLeft;
            probe.style.paddingRight = style.paddingRight;
            probe.style.boxSizing = "border-box";
            probe.appendChild(clone);

            document.body.appendChild(probe);
            const width = Math.ceil(probe.getBoundingClientRect().width);
            probe.remove();
            return width;
        };

        needed = Math.max(needed, measureEl(th) + 12);

        const bodyRows = table.tBodies[0] ? Array.from(table.tBodies[0].rows) : [];
        const sampleRows = bodyRows.slice(0, 60);
        for (const row of sampleRows) {
            const cell = row.cells[colIndex];
            if (cell && cell.colSpan === 1) {
                needed = Math.max(needed, measureEl(cell) + 8);
            }
        }

        const desired = Math.min(maxAutoFitWidth, Math.max(minWidth, needed));
        const delta = desired - startWidths[colIndex];
        const nextWidths = computeBoundedWidths(startWidths, colIndex, delta);
        applyWidths(headers, nextWidths, total);
    }

    function clearHandles() {
        cleanups.forEach((fn) => fn());
        cleanups = [];
        table
            .querySelectorAll(".col-resize-handle")
            .forEach((handle) => handle.remove());
    }

    function setupHandles() {
        clearHandles();
        const headers = getHeaderCells();
        if (!headers.length) return;

        // Se o número de colunas mudou dinamicamente (ex: {#if}), restaura o layout natural
        if (isLocked && headers.some((th) => !th.style.width)) {
            isLocked = false;
            table.style.tableLayout = "";
            table.style.width = "";
            table.style.maxWidth = "";
            table.classList.remove("resizable-table-active");
            headers.forEach((th) => {
                th.style.width = "";
            });
        }

        headers.forEach((th, colIndex) => {
            th.classList.add("resizable-th");

            // A última coluna já encosta no limite máximo da tabela; ela é redimensionada pela divisória à sua esquerda
            if (colIndex === headers.length - 1) {
                return;
            }

            const handle = document.createElement("span");
            handle.className = "col-resize-handle";
            handle.setAttribute("role", "separator");
            handle.setAttribute("aria-orientation", "vertical");
            handle.setAttribute(
                "aria-label",
                `Redimensionar coluna ${th.textContent?.trim() || colIndex + 1}`,
            );
            handle.setAttribute(
                "title",
                "Arraste para redimensionar dentro do limite da tabela · Duplo clique para autoajustar",
            );
            handle.tabIndex = 0;

            /** @param {PointerEvent} event */
            const onPointerDown = (event) => {
                if (event.button !== 0 && event.pointerType === "mouse") return;
                event.preventDefault();
                event.stopPropagation();

                lockColumnWidths();

                const currentHeaders = getHeaderCells();
                const startX = event.clientX;
                const startWidths = currentHeaders.map((h) =>
                    h.getBoundingClientRect().width,
                );
                const startTotal = startWidths.reduce((acc, w) => acc + w, 0);

                handle.classList.add("is-resizing");
                document.body.classList.add("col-resizing");

                if (handle.setPointerCapture) {
                    try {
                        handle.setPointerCapture(event.pointerId);
                    } catch {
                        // Fallback para listeners na window
                    }
                }

                /** @param {PointerEvent} moveEvent */
                const onPointerMove = (moveEvent) => {
                    const delta = moveEvent.clientX - startX;
                    const nextWidths = computeBoundedWidths(
                        startWidths,
                        colIndex,
                        delta,
                    );
                    applyWidths(currentHeaders, nextWidths, startTotal);
                };

                const onPointerUp = () => {
                    handle.classList.remove("is-resizing");
                    document.body.classList.remove("col-resizing");
                    window.removeEventListener("pointermove", onPointerMove);
                    window.removeEventListener("pointerup", onPointerUp);
                    window.removeEventListener("pointercancel", onPointerUp);
                };

                window.addEventListener("pointermove", onPointerMove);
                window.addEventListener("pointerup", onPointerUp);
                window.addEventListener("pointercancel", onPointerUp);
            };

            /** @param {MouseEvent} event */
            const onDoubleClick = (event) => {
                event.preventDefault();
                event.stopPropagation();
                autoFitColumn(th, colIndex);
            };

            /** @param {KeyboardEvent} event */
            const onKeyDown = (event) => {
                if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
                    return;
                }
                event.preventDefault();
                lockColumnWidths();

                const currentHeaders = getHeaderCells();
                const startWidths = currentHeaders.map((h) =>
                    h.getBoundingClientRect().width,
                );
                const total = startWidths.reduce((acc, w) => acc + w, 0);
                const step = event.shiftKey ? 40 : 16;
                const delta = event.key === "ArrowRight" ? step : -step;
                const nextWidths = computeBoundedWidths(
                    startWidths,
                    colIndex,
                    delta,
                );
                applyWidths(currentHeaders, nextWidths, total);
            };

            /** @param {MouseEvent} event */
            const onClickStop = (event) => {
                event.stopPropagation();
            };

            handle.addEventListener("pointerdown", onPointerDown);
            handle.addEventListener("dblclick", onDoubleClick);
            handle.addEventListener("keydown", onKeyDown);
            handle.addEventListener("click", onClickStop);

            th.appendChild(handle);

            cleanups.push(() => {
                handle.removeEventListener("pointerdown", onPointerDown);
                handle.removeEventListener("dblclick", onDoubleClick);
                handle.removeEventListener("keydown", onKeyDown);
                handle.removeEventListener("click", onClickStop);
            });
        });
    }

    setupHandles();

    const observer = new MutationObserver((mutations) => {
        const headerChanged = mutations.some((m) =>
            Array.from(m.addedNodes)
                .concat(Array.from(m.removedNodes))
                .some(
                    (node) =>
                        node instanceof HTMLElement &&
                        !node.classList.contains("col-resize-handle"),
                ),
        );
        if (headerChanged) {
            setupHandles();
        }
    });

    if (table.tHead) {
        observer.observe(table.tHead, { childList: true, subtree: true });
    }

    return {
        update(newOptions = {}) {
            minWidth = newOptions.minWidth ?? 96;
            maxAutoFitWidth = newOptions.maxAutoFitWidth ?? 640;
        },
        destroy() {
            observer.disconnect();
            clearHandles();
            document.body.classList.remove("col-resizing");
            table.classList.remove("resizable-table", "resizable-table-active");
        },
    };
}
