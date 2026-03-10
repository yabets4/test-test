import PDFDocument from 'pdfkit';

const THEME = {
    primary: '#1e293b', // Slate 800
    secondary: '#334155', // Slate 700
    accent: '#2563eb', // Blue 600
    light: '#f8fafc', // Slate 50
    border: '#e2e8f0', // Slate 200
    text: '#334155',
    textLight: '#64748b'
};

export const generateQuotePDF = async (quote) => {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({ margin: 50, size: 'A4', bufferPages: true });
        const buffers = [];
        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => resolve(Buffer.concat(buffers)));

        // --- Header ---
        doc.rect(0, 0, 600, 120).fill(THEME.primary);
        doc.fillColor('#ffffff').fontSize(24).font('Helvetica-Bold').text('BUSINESS QUOTE', 50, 45);
        doc.fontSize(10).font('Helvetica').text(quote.company_name || 'Business Name', 50, 75, { align: 'left' });

        doc.fontSize(10).fillColor('#ffffff').text('Quote ID:', 400, 45, { align: 'left' });
        doc.font('Helvetica-Bold').text(quote.quote_id, 460, 45);
        doc.font('Helvetica').text('Date:', 400, 60);
        doc.text(new Date(quote.created_at || Date.now()).toLocaleDateString(), 460, 60);
        doc.text('Expires:', 400, 75);
        doc.text(new Date(quote.expiration_date).toLocaleDateString(), 460, 75);

        // --- Client & Service Info ---
        const infoTop = 150;
        doc.fillColor(THEME.text).fontSize(12).font('Helvetica-Bold').text('PREPARED FOR', 50, infoTop);
        doc.fontSize(10).font('Helvetica').text(quote.customer_name || 'N/A', 50, infoTop + 18);

        doc.fontSize(12).font('Helvetica-Bold').text('PROJECT / SERVICE', 300, infoTop);
        doc.fontSize(10).font('Helvetica').text(quote.service_inquired || 'N/A', 300, infoTop + 18);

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

        quote.items.forEach((item, index) => {
            // Alternating rows
            if (index % 2 === 1) {
                doc.rect(50, currentY, 500, 20).fill(THEME.light);
            }
            doc.fillColor(THEME.text);
            doc.text(item.product_name || item.name, 60, currentY + 6, { width: 230 });
            doc.text(item.quantity.toString(), 300, currentY + 6, { width: 50, align: 'center' });
            doc.text(Number(item.unit_price).toLocaleString(), 360, currentY + 6, { width: 90, align: 'right' });
            doc.text((item.quantity * item.unit_price).toLocaleString(), 460, currentY + 6, { width: 80, align: 'right' });
            currentY += 20;
        });

        // --- Summary Block ---
        currentY += 20;

        const summaryLeft = 320; // Moved slightly left to avoid overlap
        const valueRight = 550;
        const subtotal = quote.items.reduce((acc, it) => acc + (it.quantity * it.unit_price), 0);

        doc.fontSize(10).fillColor(THEME.textLight);
        doc.text('Product Subtotal:', summaryLeft, currentY);
        doc.fillColor(THEME.text).text(subtotal.toLocaleString() + ' ETB', summaryLeft, currentY, { align: 'right', width: valueRight - summaryLeft });
        currentY += 18;

        if (Number(quote.estimated_labor_cost) > 0) {
            doc.fillColor(THEME.textLight).text('Labor Resources:', summaryLeft, currentY);
            doc.fillColor(THEME.text).text(Number(quote.estimated_labor_cost).toLocaleString() + ' ETB', summaryLeft, currentY, { align: 'right', width: valueRight - summaryLeft });
            currentY += 18;
        }

        if (Number(quote.estimated_overhead) > 0) {
            doc.fillColor(THEME.textLight).text('Operational Overhead:', summaryLeft, currentY);
            doc.fillColor(THEME.text).text(Number(quote.estimated_overhead).toLocaleString() + ' ETB', summaryLeft, currentY, { align: 'right', width: valueRight - summaryLeft });
            currentY += 18;
        }

        if (Number(quote.discount_percent) > 0) {
            doc.fillColor(THEME.textLight).text(`Discount (${quote.discount_percent}%):`, summaryLeft, currentY);
            doc.fillColor('#e11d48').text('Applied', summaryLeft, currentY, { align: 'right', width: valueRight - summaryLeft });
            currentY += 18;
        }

        if (Number(quote.coupon_discount_amount) > 0) {
            doc.fillColor(THEME.textLight).text('Coupon Savings:', summaryLeft, currentY);
            doc.fillColor('#e11d48').text('- ' + Number(quote.coupon_discount_amount).toLocaleString() + ' ETB', summaryLeft, currentY, { align: 'right', width: valueRight - summaryLeft });
            currentY += 18;
        }

        doc.fillColor(THEME.textLight).text(`Tax (${quote.tax_rate}%):`, summaryLeft, currentY);
        doc.fillColor(THEME.text).text('Assessed', summaryLeft, currentY, { align: 'right', width: valueRight - summaryLeft });
        currentY += 15;

        doc.strokeColor(THEME.border).lineWidth(0.5).moveTo(summaryLeft, currentY).lineTo(valueRight, currentY).stroke();
        currentY += 15;

        doc.fontSize(12).font('Helvetica-Bold').fillColor(THEME.primary).text('TOTAL QUOTE VALUE:', summaryLeft, currentY);
        doc.text(Number(quote.total_amount).toLocaleString() + ' ETB', summaryLeft, currentY, { align: 'right', width: valueRight - summaryLeft });

        // --- Terms Section ---
        currentY += 60;
        if (currentY > 700) { doc.addPage(); currentY = 50; }

        doc.fillColor(THEME.primary).fontSize(14).font('Helvetica-Bold').text('TERMS & CONDITIONS', 50, currentY);
        doc.strokeColor(THEME.accent).lineWidth(2).moveTo(50, currentY + 18).lineTo(150, currentY + 18).stroke();
        currentY += 35;

        // Helper for term sections
        const drawTerm = (title, content, extra = []) => {
            if (!content && extra.length === 0) return;
            if (currentY > 750) { doc.addPage(); currentY = 50; }

            doc.fillColor(THEME.secondary).fontSize(10).font('Helvetica-Bold').text(title.toUpperCase(), 50, currentY);
            currentY += 15;
            doc.fillColor(THEME.text).font('Helvetica').fontSize(9);
            if (content) {
                doc.text(content, 50, currentY, { width: 500 });
                currentY += doc.heightOfString(content, { width: 500 }) + 8;
            }
            extra.forEach(line => {
                doc.fillColor(THEME.textLight).text('• ' + line, 65, currentY);
                currentY += 12;
            });
            currentY += 15;
        };

        // Payment Terms
        const ptExtra = [];
        if (quote.payment_days) ptExtra.push(`Payment cycle: ${quote.payment_days} days`);
        if (quote.late_fee_percentage > 0) ptExtra.push(`Late fee: ${quote.late_fee_percentage}%`);
        if (quote.grace_period_days > 0) ptExtra.push(`Grace period: ${quote.grace_period_days} days`);

        // Milestones
        if (quote.payment_milestones && quote.payment_milestones.length > 0) {
            ptExtra.push('Payment Schedule:');
            quote.payment_milestones.forEach(m => {
                ptExtra.push(`  - ${m.milestone_name}: ${m.percentage}% (Trigger: ${m.trigger_event})`);
            });
        }
        drawTerm('Payment Terms', quote.payment_terms_description || quote.payment_terms, ptExtra);

        // Delivery Terms
        const dtExtra = [];
        if (quote.lead_time_days > 0) dtExtra.push(`Estimated Lead Time: ${quote.lead_time_days} business days`);
        if (quote.min_fill_rate_percentage < 100) dtExtra.push(`Minimum Fill Rate: ${quote.min_fill_rate_percentage}%`);
        if (quote.delay_penalty_percentage > 0) dtExtra.push(`Delay penalty: ${quote.delay_penalty_percentage}% per period`);
        if (quote.partial_delivery_allowed) dtExtra.push('Partial delivery is permitted.');

        drawTerm('Delivery & Logistics', quote.delivery_terms_description || `${quote.delivery_terms_name} (${quote.delivery_terms})`, dtExtra);

        // Warranty & Legal
        drawTerm('Warranty Information', quote.warranty_information);
        drawTerm('Legal Disclaimers', quote.legal_terms);

        // --- Footer Registry ---
        const pageCount = doc.bufferedPageRange().count;
        for (let i = 0; i < pageCount; i++) {
            doc.switchToPage(i);
            doc.fontSize(8).fillColor(THEME.textLight).text(
                `Generated by Enterprise CRM | Proposal Ref: ${quote.quote_id} | Page ${i + 1} of ${pageCount}`,
                50, 780, { align: 'center' }
            );
        }

        doc.end();
    });
};
