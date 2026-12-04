import escribirExcel from "write-excel-file/browser";
import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";

export async function descargar(formato, { titulo, columnas, anchos, filas, archivo }) {
  if (formato === "excel") {
    const encabezado = columnas.map(value => ({ value, fontWeight: "bold", color: "#FFFFFF", backgroundColor: "#185536" }));
    const datos = filas.map(fila => fila.map(value => ({ type: String, value, wrap: true })));
    await escribirExcel([encabezado, ...datos], {
      sheet: titulo, columns: anchos.map(width => ({ width })), stickyRowsCount: 1,
    }).toFile(archivo + ".xlsx");
    return;
  }

  const pdf = new jsPDF({ orientation: "landscape", compress: true });
  pdf.setFontSize(16);
  pdf.text("Rifa de Marco · " + titulo, 14, 17);
  autoTable(pdf, {
    startY: 23, head: [columnas], body: filas,
    headStyles: { fillColor: [133, 32, 44] },
    styles: { fontSize: 9, cellPadding: 2 }, rowPageBreak: "avoid",
    margin: { bottom: 16 },
    didDrawPage: ({ pageNumber }) => {
      pdf.setFontSize(9);
      pdf.text("Página " + pageNumber, 14, pdf.internal.pageSize.getHeight() - 7);
    },
  });
  pdf.save(archivo + ".pdf");
}
