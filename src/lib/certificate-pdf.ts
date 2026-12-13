import { certificateDate, certificateLabel, certificateRows, type Certificate } from "./certificate";

/** Drawn from the data, so the file is sharp on paper and never depends on a screenshot. */
export async function certificatePdf(certificate: Certificate, verifyUrl: string): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const w = doc.internal.pageSize.getWidth(), h = doc.internal.pageSize.getHeight(), cx = w / 2;
  const label = certificateLabel(certificate.level);
  doc.setDrawColor(24, 119, 92).setLineWidth(1.6).rect(10, 10, w - 20, h - 20);
  doc.setLineWidth(0.4).rect(14, 14, w - 28, h - 28);
  doc.setTextColor(24, 119, 92).setFont("helvetica", "bold").setFontSize(16).text("NanoLingo", cx, 32, { align: "center" });
  doc.setTextColor(30, 30, 30).setFontSize(30).text(`Certificado de nível ${label}`, cx, 50, { align: "center" });
  doc.setFont("helvetica", "normal").setFontSize(13).text("Certifica-se que", cx, 66, { align: "center" });
  doc.setFont("helvetica", "bold").setFontSize(26).text(doc.splitTextToSize(certificate.student_name, w - 60).slice(0, 1), cx, 82, { align: "center" });
  doc.setFont("helvetica", "normal").setFontSize(13).text(
    doc.splitTextToSize(`foi aprovado(a) no exame e na defesa oral de inglês de nível ${label} do Quadro Europeu Comum de Referência, em ${certificateDate(certificate.issued_at)}.`, w - 70),
    cx, 96, { align: "center" },
  );
  const rows = certificateRows(certificate), col = (w - 60) / rows.length;
  rows.forEach((row, i) => {
    const x = 30 + col * i + col / 2;
    doc.setFont("helvetica", "bold").setFontSize(18).setTextColor(24, 119, 92).text(`${row.value}%`, x, 128, { align: "center" });
    doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(80, 80, 80).text(doc.splitTextToSize(row.label, col - 4), x, 135, { align: "center" });
  });
  doc.setFontSize(11).setTextColor(30, 30, 30).text(`Código de verificação: ${certificate.code}`, cx, 166, { align: "center" });
  doc.setFontSize(10).setTextColor(80, 80, 80).text(`Verifique a autenticidade em ${verifyUrl}`, cx, 173, { align: "center" });
  return doc.output("blob");
}

export async function deliverFile(blob: Blob, filename: string) {
  const file = new File([blob], filename, { type: blob.type });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: filename });
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
