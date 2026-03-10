import PDFDocument from 'pdfkit';

const THEME = {
    primary: '#0f172a', // Slate 900
    secondary: '#334155', // Slate 700
    accent: '#10b981', // Emerald 500 (Ordering/Success color)
    light: '#f8fafc', // Slate 50
    border: '#e2e8f0', // Slate 200
    text: '#334155',
    textLight: '#64748b'
};

export const generateOrderPDF = async (order) => {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({ margin: 50, size: 'A4', bufferPages: true });
        const buffers = [];
        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => resolve(Buffer.concat(buffers)));

        // --- Header ---
        doc.rect(0, 0, 600, 120).fill(THEME.primary);
        doc.fillColor('#ffffff').fontSize(24).font('Helvetica-Bold').text('SALES ORDER', 50, 45);
        doc.fontSize(10).font('Helvetica').text(order.company_name || 'Business Name', 50, 75, { align: 'left' });

        doc.fontSize(10).fillColor('#ffffff').text('Order ID:', 400, 45, { align: 'left' });
        doc.font('Helvetica-Bold').text(order.order_id, 460, 45);
        doc.font('Helvetica').text('Date:', 400, 60);
        doc.text(new Date(order.order_date || Date.now()).toLocaleDateString(), 460, 60);
        doc.text('Delivery:', 400, 75);
        doc.text(order.delivery_date ? new Date(order.delivery_date).toLocaleDateString() : 'N/A', 460, 75);

        // --- Client & Service Info ---
        const infoTop = 150;
        doc.fillColor(THEME.text).fontSize(12).font('Helvetica-Bold').text('BILL TO', 50, infoTop);
        doc.fontSize(10).font('Helvetica').text(order.customer_name || 'N/A', 50, infoTop + 18, { width: 220 });
        if (order.billing_address) {
            doc.fontSize(9).fillColor(THEME.textLight).text(order.billing_address, 50, infoTop + 33, { width: 220 });
        }

        doc.fillColor(THEME.text).fontSize(12).font('Helvetica-Bold').text('SHIP TO', 300, infoTop);
        doc.fontSize(10).font('Helvetica').text(order.customer_name || 'N/A', 300, infoTop + 18, { width: 220 });
        if (order.shipping_address || order.delivery_address) {
            doc.fontSize(9).fillColor(THEME.textLight).text(order.shipping_address || order.delivery_address, 300, infoTop + 33, { width: 220 });
        }

        // --- Items Table ---
        const tableTop = 230;
        doc.rect(50, tableTop, 500, 25).fill(THEME.secondary);
        doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(9);
        doc.text('ITEM DESCRIPTION', 60, tableTop + 8);
        doc.text('QTY', 300, tableTop + 8, { width: 50, align: 'center' });
        doc.text('UNIT PRICE', 360, tableTop + 8, { width: 90, align: 'right' });
        doc.text('TOTAL', 460, tableTop + 8, { width: 80, align: 'right' });

        let currentY = tableTop + 25;
        doc.fillColor(THEME.text).font('Helvetica').fontSize(9);

        (order.items || []).forEach((item, index) => {
            if (index % 2 === 1) {
                doc.rect(50, currentY, 500, 20).fill(THEME.light);
            }
            doc.fillColor(THEME.text);
            doc.text(item.product_name || item.name, 60, currentY + 6, { width: 230 });
            doc.text(Number(item.quantity).toString(), 300, currentY + 6, { width: 50, align: 'center' });
            doc.text(Number(item.unit_price).toLocaleString(), 360, currentY + 6, { width: 90, align: 'right' });
            doc.text((Number(item.quantity) * Number(item.unit_price)).toLocaleString(), 460, currentY + 6, { width: 80, align: 'right' });
            currentY += 20;
        });

        // --- Summary Block ---
        currentY += 20;
        const subtotal = (order.items || []).reduce((acc, it) => acc + (Number(it.quantity) * Number(it.unit_price)), 0);
        const couponDiscount = Number(order.coupon_discount_amount || 0);
        const taxableAmount = Math.max(0, subtotal - couponDiscount);
        const tax = (taxableAmount * (Number(order.tax_rate) || 0)) / 100;
        const finalTotal = taxableAmount + tax;

        const summaryLeft = 350;
        const drawLine = (y) => doc.strokeColor(THEME.border).lineWidth(0.5).moveTo(summaryLeft, y).lineTo(550, y).stroke();

        doc.fontSize(10).fillColor(THEME.textLight);
        doc.text('Subtotal:', summaryLeft, currentY);
        doc.fillColor(THEME.text).text(subtotal.toLocaleString() + ' ETB', 460, currentY, { align: 'right' });
        currentY += 18;

        if (couponDiscount > 0) {
            doc.fillColor(THEME.textLight).text('Discount:', summaryLeft, currentY);
            doc.fillColor('#e11d48').text('- ' + couponDiscount.toLocaleString() + ' ETB', 460, currentY, { align: 'right' });
            currentY += 18;
        }

        doc.fillColor(THEME.textLight).text(`Tax (${order.tax_rate}%):`, summaryLeft, currentY);
        doc.fillColor(THEME.text).text('+ ' + tax.toLocaleString() + ' ETB', 460, currentY, { align: 'right' });
        currentY += 10;

        drawLine(currentY + 5);
        currentY += 15;

        doc.fontSize(12).font('Helvetica-Bold').fillColor(THEME.primary).text('ORDER TOTAL:', summaryLeft - 20, currentY);
        doc.text(finalTotal.toLocaleString() + ' ETB', 460, currentY, { align: 'right' });

        // --- Details Section ---
        currentY += 60;
        if (currentY > 700) { doc.addPage(); currentY = 50; }

        doc.fillColor(THEME.primary).fontSize(14).font('Helvetica-Bold').text('FULFILLMENT DETAILS', 50, currentY);
        doc.strokeColor(THEME.accent).lineWidth(2).moveTo(50, currentY + 18).lineTo(150, currentY + 18).stroke();
        currentY += 35;

        const drawDetail = (title, content) => {
            if (!content) return;
            if (currentY > 750) { doc.addPage(); currentY = 50; }
            doc.fillColor(THEME.secondary).fontSize(10).font('Helvetica-Bold').text(title.toUpperCase(), 50, currentY);
            currentY += 15;
            doc.fillColor(THEME.text).font('Helvetica').fontSize(9);
            doc.text(content, 50, currentY, { width: 500 });
            currentY += doc.heightOfString(content, { width: 500 }) + 20;
        };

        drawDetail('Terms of Payment', order.payment_terms);
        drawDetail('Delivery Terms', order.delivery_terms);
        drawDetail('Special Instructions', order.notes || order.special_instructions);

        // --- Footer Registry ---
        const pageCount = doc.bufferedPageRange().count;
        for (let i = 0; i < pageCount; i++) {
            doc.switchToPage(i);
            doc.fontSize(8).fillColor(THEME.textLight).text(
                `Official Sales Order | Registry Ref: ${order.order_id} | Page ${i + 1} of ${pageCount}`,
                50, 780, { align: 'center' }
            );
        }

        doc.end();
    });
};
