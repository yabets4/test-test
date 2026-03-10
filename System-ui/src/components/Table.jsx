import { useState, useMemo } from "react";
import Pagination from "./Pagination";

const Table = ({
  columns,
  data = [],
  onRowDoubleClick,
  pageSizeOptions = [5, 10, 20],
  noDataMessage = "No data to display.",
}) => {
  const [sortBy, setSortBy] = useState({ field: null, direction: "asc" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(pageSizeOptions[0]);

  const getNestedValue = (obj, path) =>
    path.split(".").reduce((acc, part) => acc?.[part], obj);

  // Sorting
  const sortedData = useMemo(() => {
    if (!sortBy.field) return data;
    return [...data].sort((a, b) => {
      const aValue = getNestedValue(a, sortBy.field);
      const bValue = getNestedValue(b, sortBy.field);

      if (aValue == null) return 1;
      if (bValue == null) return -1;

      if (typeof aValue === "number")
        return sortBy.direction === "asc" ? aValue - bValue : bValue - aValue;

      return sortBy.direction === "asc"
        ? String(aValue).localeCompare(String(bValue))
        : String(bValue).localeCompare(String(aValue));
    });
  }, [data, sortBy]);

  // Pagination
  const totalPages = Math.ceil(sortedData.length / pageSize);
  const paginatedData = useMemo(() => {
    const start = (page - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, page, pageSize]);

  const handleSort = (field) => {
    if (sortBy.field === field) {
      setSortBy({
        field,
        direction: sortBy.direction === "asc" ? "desc" : "asc",
      });
    } else {
      setSortBy({ field, direction: "asc" });
    }
  };

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 text-lg font-medium">
        <svg
          className="w-8 h-8 mr-3 text-gray-400 dark:text-gray-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          ></path>
        </svg>
        {noDataMessage}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl shadow-xl border border-gray-200 dark:border-gray-700">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
        <thead className="bg-gray-100 dark:bg-gray-700">
          <tr>
            {columns.map((column, index) => (
              <th
                key={column.accessor || column.header || index}
                scope="col"
                onClick={() => column.sortable && handleSort(column.accessor)}
                className={`px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider dark:text-gray-200 ${
                  column.sortable ? "cursor-pointer" : ""
                }`}
              >
                <div className="flex items-center gap-1">
                  {column.header}
                  {column.sortable && sortBy.field === column.accessor && (
                    <span>{sortBy.direction === "asc" ? "▲" : "▼"}</span>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="bg-white divide-y divide-gray-200 dark:bg-gray-800 dark:divide-gray-700">
          {paginatedData.map((item, rowIndex) => (
            <tr
              key={item.id || rowIndex}
              className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150 ease-in-out"
              onDoubleClick={() =>
                onRowDoubleClick && onRowDoubleClick(item)
              }
            >
              {columns.map((column, colIndex) => {
                const key = `${rowIndex}-${column.accessor || colIndex}`;
                const content = column.render
                  ? column.render(item)
                  : getNestedValue(item, column.accessor);
                return (
                  <td
                    key={key}
                    className="px-6 py-4 text-base text-gray-800 dark:text-gray-100 whitespace-nowrap"
                  >
                    {content}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pagination Component */}
      {totalPages > 1 && (
        <div className="p-4 bg-gray-50 border-t border-gray-200 dark:bg-gray-800 dark:border-gray-700">
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={(p) => setPage(p)}
            pageSize={pageSize}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setPage(1);
            }}
            pageSizeOptions={pageSizeOptions}
          />
        </div>
      )}
    </div>
  );
};

export default Table;
