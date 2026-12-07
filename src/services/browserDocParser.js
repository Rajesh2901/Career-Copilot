// Client-side PDF, Scanned PDF (OCR), Image (OCR), DOCX, and TXT/MD extraction

async function ocrCanvasOrFile(source) {
  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker("eng");
  try {
    const result = await worker.recognize(source);
    return result?.data?.text || "";
  } finally {
    await worker.terminate();
  }
}

export async function extractTextInBrowser(file, onProgress) {
  const name = file?.name || "";
  const ext = name.split(".").pop()?.toLowerCase();

  if (["png", "jpg", "jpeg", "webp"].includes(ext)) {
    onProgress?.("Running OCR on resume image...");
    return await ocrCanvasOrFile(file);
  }

  if (ext === "pdf") {
    onProgress?.("Extracting text from PDF...");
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

      const combinedText = pages.join("\n\n").trim();
      if (combinedText.length >= 40) {
        await pdf.cleanup?.();
        return combinedText;
      }

      // Scanned / Image-based / Outlined-font PDF fallback -> Render to canvas & run Tesseract OCR
      const maxOcrPages = Math.min(pdf.numPages, 4);
      const { createWorker } = await import("tesseract.js");
      onProgress?.(`Scanned PDF detected — initializing OCR engine (0/${maxOcrPages})...`);
      const worker = await createWorker("eng");
      const ocrPages = [];
      try {
        for (let pageNum = 1; pageNum <= maxOcrPages; pageNum++) {
          onProgress?.(`Running OCR on scanned PDF (Page ${pageNum}/${maxOcrPages})...`);
          const page = await pdf.getPage(pageNum);
          const viewport = page.getViewport({ scale: 2.0 });
          const canvas = document.createElement("canvas");
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          const ctx = canvas.getContext("2d");
          await page.render({ canvasContext: ctx, viewport }).promise;
          const res = await worker.recognize(canvas);
          if (res?.data?.text) ocrPages.push(res.data.text.trim());
          page.cleanup?.();
          canvas.width = 0;
          canvas.height = 0;
        }
      } finally {
        await worker.terminate();
      }

      await pdf.cleanup?.();
      return ocrPages.join("\n\n");
    } finally {
      await loadingTask.destroy?.().catch(() => {});
    }
  }

  if (ext === "docx") {
    onProgress?.("Extracting text from DOCX...");
    const mammothMod = await import("mammoth/mammoth.browser.min.js");
    const mammoth = mammothMod.default || mammothMod;
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result?.value || "";
  }

  return await file.text();
}
