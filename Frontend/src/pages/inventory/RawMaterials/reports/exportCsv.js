// Utility to export report data to CSV and trigger download
export function exportToCsv(reportData, reportType) {
  if (!reportData || reportData.length === 0) return { success: false, message: 'No data to export.' };

  let csvContent = '';
  let headers = [];

  if (reportType === 'stockSummary') {
    headers = ['ID', 'Name', 'Category', 'UoM', 'Current Stock', 'Min Stock Level', 'Cost Price', 'Location', 'Status'];
    csvContent = headers.join(',') + '\n' +
      reportData.map(row =>
        `${row.id},"${row.name}","${row.category}","${row.uom}",${row.currentStock},${row.minStockLevel},${row.costPrice},"${row.location}","${row.status}"`
      ).join('\n');
  } else if (reportType === 'movementHistory') {
    headers = ['Movement ID', 'Raw Material ID', 'Raw Material Name', 'Type', 'Quantity', 'UoM', 'Date', 'Source Doc', 'Destination Doc', 'From Location', 'To Location', 'Responsible Person', 'Notes'];
    csvContent = headers.join(',') + '\n' +
      reportData.map(row =>
        `${row.id},${row.rawMaterialId},"${row.rawMaterialName}","${row.movementType}",${row.quantity},"${row.uom}","${row.movementDate}",` +
        `"${row.sourceDocument || ''}","${row.destinationDocument || ''}","${row.fromLocation || ''}","${row.toLocation || ''}","${row.responsiblePerson || ''}","${row.notes || ''}"`
      ).join('\n');
  } else if (reportType === 'lowStockAlerts') {
    headers = ['ID', 'Name', 'Category', 'Current Stock', 'Min Stock Level', 'UoM', 'Difference', 'Status'];
    csvContent = headers.join(',') + '\n' +
      reportData.map(row =>
        `${row.id},"${row.name}","${row.category}",${row.currentStock},${row.minStockLevel},"${row.uom}",${row.difference},"${row.status}"`
      ).join('\n');
  } else {
    return { success: false, message: 'Unsupported report type.' };
  }

  try {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `${reportType}_report_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      return { success: true, message: 'Report exported as CSV.' };
    }
    return { success: false, message: 'Download not supported by browser.' };
  } catch (err) {
    return { success: false, message: err.message || 'Export failed.' };
  }
}
