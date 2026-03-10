export default function LeadPagination({ totalLeads, page, totalPages, setPage, pageSize }) {
  return (
    <div className="mt-8 flex justify-between items-center bg-gray-50 px-6 py-4 rounded-lg shadow-inner border border-gray-100">
      <div className="text-sm text-gray-700">
        Showing {Math.min(totalLeads, (page - 1) * pageSize + 1)} to {Math.min(totalLeads, page * pageSize)} of {totalLeads} leads
      </div>
      <div className="flex items-center space-x-2">
        <button
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page <= 1}
          className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all duration-200 ${
            page <= 1 ? "bg-gray-200 text-gray-500 cursor-not-allowed" : "bg-blue-500 text-white hover:bg-blue-600 shadow-md"
          }`}
        >
          Previous
        </button>
        <span className="text-gray-700 font-semibold text-sm">
          Page {page} of {totalPages === 0 ? 1 : totalPages}
        </span>
        <button
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={page >= totalPages}
          className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all duration-200 ${
            page >= totalPages ? "bg-gray-200 text-gray-500 cursor-not-allowed" : "bg-blue-500 text-white hover:bg-blue-600 shadow-md"
          }`}
        >
          Next
        </button>
      </div>
    </div>
  );
}