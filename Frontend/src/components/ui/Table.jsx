// src/components/ui/Table.jsx
import { useState, useMemo } from "react";
import Pagination from "./Pagination";
import { ChevronUp, ChevronDown, Inbox } from "lucide-react";

/**
 * Modernized Table component with glassmorphism, gradients, and improved animations.
 */
const Table = ({
  columns,
  data = [],
  onRowDoubleClick,
  pageSizeOptions = [5, 10, 20],
  noDataMessage = "No data to display.",
  className = "",
}) => {
  const [sortBy, setSortBy] = useState({ field: null, direction: "asc" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(pageSizeOptions[0]);

  const getNestedValue = (obj, path) =>
    path.split(".").reduce((acc, part) => acc?.[part], obj);

  const tableData = Array.isArray(data) ? data : [];

  // Sorting logic
  const sortedData = useMemo(() => {
    if (!sortBy.field) return tableData;
    return [...tableData].sort((a, b) => {
      const aValue = getNestedValue(a, sortBy.field);
      const bValue = getNestedValue(b, sortBy.field);

      if (aValue == null) return 1;
      if (bValue == null) return -1;

      const aNum = parseFloat(aValue);
      const bNum = parseFloat(bValue);
      if (!isNaN(aNum) && !isNaN(bNum)) {
        return sortBy.direction === "asc" ? aNum - bNum : bNum - aNum;
      }

      return sortBy.direction === "asc"
        ? String(aValue).localeCompare(String(bValue), undefined, { numeric: true })
        : String(bValue).localeCompare(String(aValue), undefined, { numeric: true });
    });
  }, [tableData, sortBy]);

  // Pagination logic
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

  // Empty State
  if (!tableData.length) {
    return (
      <div className="flex flex-col items-center justify-center py-16 bg-white/40 dark:bg-slate-800/40 backdrop-blur-md rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400">
        <div className="p-4 bg-slate-100 dark:bg-slate-700/50 rounded-full mb-4">
          <Inbox size={32} className="opacity-50" />
        </div>
        <p className="text-lg font-medium tracking-tight">{noDataMessage}</p>
      </div>
    );
  }

  return (
    <div className={`flex flex-col w-full h-full overflow-hidden ${className}`}>
      <div className="overflow-x-auto rounded-3xl border border-slate-200 dark:border-slate-700 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl shadow-2xl shadow-slate-200/50 dark:shadow-none">
        <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 border-collapse">
          <thead className="bg-gradient-to-r from-slate-50 to-white dark:from-slate-800 dark:to-slate-800/50">
            <tr>
              {columns.map((column, index) => (
                <th
                  key={column.accessor || column.header || index}
                  scope="col"
                  onClick={() => column.sortable && handleSort(column.accessor)}
                  className={`px-6 py-4.5 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest ${column.sortable ? "cursor-pointer select-none hover:text-blue-600 dark:hover:text-blue-400 group" : ""
                    } ${column.className || ""}`}
                >
                  <div className="flex items-center gap-1.5">
                    <span>{column.header}</span>
                    {column.sortable && (
                      <div className="flex flex-col opacity-0 group-hover:opacity-100 transition-opacity">
                        <ChevronUp
                          size={12}
                          className={`-mb-1 ${sortBy.field === column.accessor && sortBy.direction === "asc" ? "text-blue-600 opacity-100" : "opacity-30"}`}
                        />
                        <ChevronDown
                          size={12}
                          className={`${sortBy.field === column.accessor && sortBy.direction === "desc" ? "text-blue-600 opacity-100" : "opacity-30"}`}
                        />
                      </div>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {paginatedData.map((item, rowIndex) => (
              <tr
                key={`${item.id ?? "row"}-${rowIndex}`}
                className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-all duration-200 cursor-default"
                onDoubleClick={() => onRowDoubleClick && onRowDoubleClick(item)}
              >
                {columns.map((column, colIndex) => {
                  const key = `${rowIndex}-${column.accessor || colIndex}`;
                  const content = column.render
                    ? column.render(item)
                    : getNestedValue(item, column.accessor);
                  return (
                    <td
                      key={key}
                      className={`px-6 py-4.5 text-[15px] font-medium text-slate-700 dark:text-slate-300 transition-colors group-hover:text-slate-900 dark:group-hover:text-white ${column.className || ""}`}
                    >
                      {content}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>

        {/* Footer / Pagination Container */}
        {totalPages > 1 && (
          <div className="p-4 bg-slate-50/50 dark:bg-slate-800/20 border-t border-slate-100 dark:border-slate-800 rounded-b-3xl">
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
    </div>
  );
};

export default Table;
