/**
 * Svelte action que torna as colunas (<th>) de qualquer <table> expansíveis/redimensionáveis
 * via arraste horizontal (mouse/touch), teclado (setas esquerda/direita) e duplo clique para autoajuste.
 *
 * @param {HTMLTableElement} table
 * @param {{ minWidth?: number, maxAutoFitWidth?: number }} [options]
 */
export function resizableColumns(table, options = {}) {
    let minWidth = options.minWidth ?? 80;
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

    function lockColumnWidths() {
        const headers = getHeaderCells();
        if (!headers.length) return;

        if (!isLocked) {
            const measured = headers.map((th) =>
                Math.max(minWidth, Math.round(th.getBoundingClientRect().width)),
            );
            const total = measured.reduce((sum, w) => sum + w, 0);

            headers.forEach((th, index) => {
                th.style.width = `${measured[index]}px`;
                th.style.minWidth = `${minWidth}px`;
            });

            table.style.tableLayout = "fixed";
            table.style.minWidth = "100%";
            table.style.width = `${total}px`;
            table.classList.add("resizable-table-active");
            isLocked = true;
        }
    }

    function syncTableTotalWidth() {
        const headers = getHeaderCells();
        if (!headers.length || !isLocked) return;

        const sum = headers.reduce((acc, th) => {
            const parsed = parseFloat(th.style.width);
            const w = Number.isFinite(parsed)
                ? parsed
                : th.getBoundingClientRect().width;
            return acc + Math.max(minWidth, Math.round(w));
        }, 0);

        const parentWidth = table.parentElement
            ? table.parentElement.clientWidth
            : 0;
        table.style.width = `${Math.max(parentWidth, sum)}px`;
    }

    /**
     * Calcula a largura ideal do conteúdo de uma coluna para autoajuste (duplo clique).
     * @param {HTMLTableCellElement} th
     * @param {number} colIndex
     */
    function autoFitColumn(th, colIndex) {
        lockColumnWidths();

        // Cria medidor temporário invisível respeitando o estilo real da célula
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

        const clamped = Math.min(maxAutoFitWidth, Math.max(minWidth, needed));
        th.style.width = `${clamped}px`;
        syncTableTotalWidth();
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

        // Se a tabela já estava travada e o número de colunas mudou (ex: {#if}),
        // libera para que a nova coluna entre com largura natural antes do próximo arraste.
        if (
            isLocked &&
            headers.some((th) => !th.style.width)
        ) {
            isLocked = false;
            table.style.tableLayout = "";
            table.style.width = "";
            table.style.minWidth = "";
            table.classList.remove("resizable-table-active");
            headers.forEach((th) => {
                th.style.width = "";
                th.style.minWidth = "";
            });
        }

        headers.forEach((th, colIndex) => {
            th.classList.add("resizable-th");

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
                "Arraste para expandir ou recolher · Duplo clique para autoajustar",
            );
            handle.tabIndex = 0;

            /** @param {PointerEvent} event */
            const onPointerDown = (event) => {
                if (event.button !== 0 && event.pointerType === "mouse") return;
                event.preventDefault();
                event.stopPropagation();

                lockColumnWidths();

                const startX = event.clientX;
                const startColWidth = Math.round(
                    th.getBoundingClientRect().width,
                );
                const startTableWidth = Math.round(
                    table.getBoundingClientRect().width,
                );
                const containerWidth = table.parentElement
                    ? table.parentElement.clientWidth
                    : 0;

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
                    const nextColWidth = Math.max(
                        minWidth,
                        Math.round(startColWidth + delta),
                    );
                    const appliedDelta = nextColWidth - startColWidth;

                    th.style.width = `${nextColWidth}px`;
                    table.style.width = `${Math.max(containerWidth, startTableWidth + appliedDelta)}px`;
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
                const current = Math.round(th.getBoundingClientRect().width);
                const step = event.shiftKey ? 40 : 16;
                const next = Math.max(
                    minWidth,
                    current + (event.key === "ArrowRight" ? step : -step),
                );
                th.style.width = `${next}px`;
                syncTableTotalWidth();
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
            minWidth = newOptions.minWidth ?? 80;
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
