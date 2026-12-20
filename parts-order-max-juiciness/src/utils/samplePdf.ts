/** 最小限の有効なPDF（デモプレビュー用） */
export function createSamplePdfDataUrl(title: string): string {
  const text = `%PDF-1.4
1 0 obj<< /Type /Catalog /Pages 2 0 R >>endobj
2 0 obj<< /Type /Pages /Kids [3 0 R] /Count 1 >>endobj
3 0 obj<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources<< /Font<< /F1 5 0 R>>>>>>endobj
4 0 obj<< /Length 44 >>stream
BT /F1 12 Tf 72 720 Td (${title}) Tj ET
endstream endobj
5 0 obj<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>endobj
xref
0 6
0000000000 65535 f
0000000009 00000 n
0000000058 00000 n
0000000115 00000 n
0000000265 00000 n
0000000370 00000 n
trailer<< /Size 6 /Root 1 0 R >>
startxref
449
%%EOF`;
  return `data:application/pdf;base64,${btoa(unescape(encodeURIComponent(text)))}`;
}

export function createSampleAttachment(
  id: string,
  fileName: string,
  category: import('../types/order').AttachmentCategory,
  title: string,
): import('../types/order').Attachment {
  const content = createSamplePdfDataUrl(title);
  return {
    id,
    fileName,
    sizeBytes: Math.round(content.length * 0.75),
    category,
    mimeType: 'application/pdf',
    previewContent: content,
  };
}