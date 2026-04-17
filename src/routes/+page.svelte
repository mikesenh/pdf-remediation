<script>
  import { onMount, tick } from 'svelte';

  let pdfjsLib;
  let pdfDoc = null;
  let pageNum = 1;
  let numPages = 0;
  let scale = 1.5;

  let canvas;
  let overlay; // absolutely positioned div over the canvas
  let pageWidth = 0;
  let pageHeight = 0;

  // elements = text items from pdf.js, each with bbox in canvas pixels
  let elements = [];
  let showElements = true;
  let showReadingOrder = true;
  let selectedIndex = -1;

  onMount(async () => {
    pdfjsLib = await import('pdfjs-dist');
    // worker
    const workerSrc = (await import('pdfjs-dist/build/pdf.worker.mjs?url')).default;
    pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;
  });

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const buf = await file.arrayBuffer();
    pdfDoc = await pdfjsLib.getDocument({ data: buf }).promise;
    numPages = pdfDoc.numPages;
    pageNum = 1;
    await renderPage();
  }

  async function renderPage() {
    if (!pdfDoc) return;
    const page = await pdfDoc.getPage(pageNum);
    const viewport = page.getViewport({ scale });

    pageWidth = viewport.width;
    pageHeight = viewport.height;

    await tick(); // make sure canvas has its dimensions in DOM

    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext('2d');
    await page.render({ canvasContext: ctx, viewport }).promise;

    // text content -> elements with bboxes
    const textContent = await page.getTextContent();
    elements = textContent.items
      .filter(it => it.str && it.str.trim().length > 0)
      .map((it, i) => {
        // transform = [a,b,c,d,e,f]; e,f is position in PDF space
        const tx = pdfjsLib.Util.transform(viewport.transform, it.transform);
        const x = tx[4];
        const fontHeight = Math.hypot(tx[2], tx[3]); // approx height in canvas px
        const y = tx[5] - fontHeight; // pdf y is baseline; subtract height for top
        const w = it.width * scale;
        const h = fontHeight;
        return {
          index: i,
          text: it.str,
          x, y, w, h
        };
      });

    selectedIndex = -1;
  }

  async function prevPage() {
    if (pageNum > 1) { pageNum--; await renderPage(); }
  }
  async function nextPage() {
    if (pageNum < numPages) { pageNum++; await renderPage(); }
  }

  // center points for reading-order lines
  $: centers = elements.map(el => ({
    cx: el.x + el.w / 2,
    cy: el.y + el.h / 2
  }));
</script>

<h1>PDF Remediation - Bare Bones</h1>

<div>
  <input type="file" accept="application/pdf" on:change={handleFile} />
</div>

{#if pdfDoc}
  <div style="margin: 8px 0;">
    <button on:click={prevPage} disabled={pageNum <= 1}>Prev</button>
    Page {pageNum} / {numPages}
    <button on:click={nextPage} disabled={pageNum >= numPages}>Next</button>
    &nbsp;|&nbsp;
    <label><input type="checkbox" bind:checked={showElements} /> Show elements</label>
    <label><input type="checkbox" bind:checked={showReadingOrder} /> Show reading order</label>
    &nbsp;|&nbsp;
    Scale:
    <button on:click={async () => { scale = Math.max(0.5, scale - 0.25); await renderPage(); }}>-</button>
    {scale}
    <button on:click={async () => { scale = scale + 0.25; await renderPage(); }}>+</button>
  </div>

  <div style="display: flex; gap: 16px; align-items: flex-start;">
    <!-- PDF + overlay -->
    <div style="position: relative; width: {pageWidth}px; height: {pageHeight}px; border: 1px solid black;">
      <canvas bind:this={canvas} style="display: block;"></canvas>

      <!-- element highlights -->
      {#if showElements}
        <div bind:this={overlay} style="position: absolute; inset: 0; pointer-events: none;">
          {#each elements as el, i}
            <div
              style="
                position: absolute;
                left: {el.x}px;
                top: {el.y}px;
                width: {el.w}px;
                height: {el.h}px;
                border: 1px solid {selectedIndex === i ? 'red' : 'blue'};
                background: {selectedIndex === i ? 'rgba(255,0,0,0.2)' : 'rgba(0,0,255,0.08)'};
                pointer-events: auto;
                cursor: pointer;
              "
              title={el.text}
              on:click={() => selectedIndex = i}
              on:keydown={(e) => e.key === 'Enter' && (selectedIndex = i)}
              role="button"
              tabindex="0"
            ></div>
          {/each}
        </div>
      {/if}

      <!-- reading order: lines + numbered badges -->
      {#if showReadingOrder && elements.length > 0}
        <svg
          width={pageWidth}
          height={pageHeight}
          style="position: absolute; left: 0; top: 0; pointer-events: none;"
        >
          <!-- lines connecting centers in order -->
          {#each centers as c, i}
            {#if i > 0}
              <line
                x1={centers[i-1].cx}
                y1={centers[i-1].cy}
                x2={c.cx}
                y2={c.cy}
                stroke="red"
                stroke-width="1.5"
                marker-end="url(#arrow)"
              />
            {/if}
          {/each}

          <defs>
            <marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">
              <path d="M0,0 L0,6 L9,3 z" fill="red" />
            </marker>
          </defs>

          <!-- numbered badges -->
          {#each centers as c, i}
            <g>
              <circle cx={c.cx} cy={c.cy} r="10" fill="yellow" stroke="black" />
              <text x={c.cx} y={c.cy + 4} text-anchor="middle" font-size="11" font-family="sans-serif">
                {i + 1}
              </text>
            </g>
          {/each}
        </svg>
      {/if}
    </div>

    <!-- side panel: element list -->
    <div style="width: 320px; max-height: {pageHeight}px; overflow: auto; border: 1px solid black; padding: 8px;">
      <h3 style="margin-top: 0;">Elements ({elements.length}) - Reading Order</h3>
      <ol>
        {#each elements as el, i}
          <li
            on:click={() => selectedIndex = i}
            on:keydown={(e) => e.key === 'Enter' && (selectedIndex = i)}
            role="button"
            tabindex="0"
            style="
              cursor: pointer;
              padding: 2px 4px;
              background: {selectedIndex === i ? '#ffeb3b' : 'transparent'};
            "
          >
            {el.text}
          </li>
        {/each}
      </ol>
    </div>
  </div>

  {#if selectedIndex >= 0}
    <div style="margin-top: 8px; border: 1px solid black; padding: 8px;">
      <strong>Selected #{selectedIndex + 1}:</strong>
      "{elements[selectedIndex].text}"
      &nbsp; bbox: ({elements[selectedIndex].x.toFixed(1)}, {elements[selectedIndex].y.toFixed(1)},
      {elements[selectedIndex].w.toFixed(1)} x {elements[selectedIndex].h.toFixed(1)})
    </div>
  {/if}
{:else}
  <p>Upload a PDF to begin.</p>
{/if}
