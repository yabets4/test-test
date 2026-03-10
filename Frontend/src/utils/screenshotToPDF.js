import domtoimage from "dom-to-image-more";
import jsPDF from "jspdf";

export const screenshotToPDF = async (elementId, filename = 'page.pdf', options = {}) => {
  const node = elementId && typeof elementId === 'string' ? document.getElementById(elementId) : elementId;

  if (!node) {
    const msg = `screenshotToPDF: element '${elementId}' not found`;
    console.error(msg);
    throw new Error(msg);
  }

  const { scale = 2, quality = 1.0 } = options;

  try {
    // Increase resolution by scaling the capture
    const dataUrl = await domtoimage.toPng(node, {
      height: node.offsetHeight * scale,
      width: node.offsetWidth * scale,
      style: {
        transform: `scale(${scale})`,
        transformOrigin: 'top left',
        width: `${node.offsetWidth}px`,
        height: `${node.offsetHeight}px`,
      }
    });

    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgProps = pdf.getImageProperties(dataUrl);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

    // Center if height is smaller than page, or just start at 0
    const yOffset = 0;

    pdf.addImage(dataUrl, 'PNG', 0, yOffset, pdfWidth, pdfHeight, undefined, 'FAST');
    pdf.save(filename);
  } catch (err) {
    console.error('PDF capture failed', err);
    throw err;
  }
};
