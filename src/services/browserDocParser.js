// Client-side PDF & DOCX text extraction for static hosting (GitHub Pages) and fallback mode

export async function extractTextInBrowser(file) {
  const name = file?.name || "";
  const ext = name.split(".").pop()?.toLowerCase();

  if (ext === "pdf") {
    const pdfjsLib = await import("pdfjs-dist");
    const workerMod = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");
    pdfjsLib.GlobalWorkerOptions.workerSrc = workerMod.default;

    const buffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
    try {
      const pdf = await loadingTask.promise;
      const pages = [];
      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();
        let pageText = "";
        for (const item of textContent.items) {
          pageText += item.str + (item.hasEOL ? "\n" : " ");
        }
        pages.push(pageText.trim());
        page.cleanup?.();
      }
      await pdf.cleanup?.();
      return pages.join("\n\n");
    } finally {
      await loadingTask.destroy?.().catch(() => {});
    }
  }

  if (ext === "docx") {
    const mammothMod = await import("mammoth/mammoth.browser.min.js");
    const mammoth = mammothMod.default || mammothMod;
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result?.value || "";
  }

  return await file.text();
}
