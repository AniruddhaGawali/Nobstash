import html2canvas from "html2canvas";
import jsPDF from "jspdf";

export const generatePdfFromHtml = async (
  elementRef,
  filename = "download.pdf",
) => {
  if (!elementRef.current) return;
  const element = elementRef.current;
  const clone = element.cloneNode(true);
  clone.style.position = "fixed";
  clone.style.top = "100%"; 
  clone.style.left = "0";
  clone.style.width = "fit-content";
  clone.style.overflow = "visible";
  document.body.appendChild(clone);
  const images = clone.getElementsByTagName("img");
  await Promise.all(
    Array.from(images).map((img) => {
      if (img.complete) return Promise.resolve();
      return new Promise((resolve) => {
        img.onload = resolve;
        img.onerror = resolve;;;
      });
    }),
  );
  const canvas = await html2canvas(clone, {
    scale: 2,
    useCORS: true,
  });
  const imgData = canvas.toDataURL("image/png");
  const pdf = new jsPDF("p", "mm", "a4");

  const imgWidth = 210; 
  const imgHeight = (canvas.height * imgWidth) / canvas.width;
  let heightLeft = imgHeight;
  let position = 0;
  while (heightLeft > 0) {
    pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
    heightLeft -= pdf.internal.pageSize.getHeight();
    position += pdf.internal.pageSize.getHeight();
    if (heightLeft > 0) {
      pdf.addPage();
    }
  }
  document.body.removeChild(clone);
  pdf.save(filename);
};
