import React, { useState, useEffect } from "react";

const Pagination = ({ currentPage, totalPages, onPageChange, pageSize, onPageSizeChange }) => {
  const pageSizeOptions = [10, 25, 50];
  const [localPageSize, setLocalPageSize] = useState(pageSize || 10);

  useEffect(() => {
    setLocalPageSize(pageSize);
  }, [pageSize]);

  const getPageNumbers = () => {
    const isMobile = window.innerWidth < 640;
    const maxPagesToShow = isMobile ? 3 : 5;
    const pageNumbers = [];
    
    let startPage = Math.max(1, currentPage - Math.floor(maxPagesToShow / 2));
    let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);

    if (endPage - startPage + 1 < maxPagesToShow) {
      startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }

    for (let i = startPage; i <= endPage; i++) pageNumbers.push(i);
    return pageNumbers;
  };

  const pageNumbers = getPageNumbers();

  const handlePageSizeChange = (e) => {
    const value = parseInt(e.target.value, 10);
    setLocalPageSize(value);
    onPageSizeChange(value);
  };

  return (
    <div className="flex flex-col sm:flex-row sm:justify-between items-center space-y-4 sm:space-y-0 py-4 font-inter text-sm px-4 text-gray-700 dark:text-gray-300">
      
      {/* Items per page */}
      <div className="flex items-center space-x-2 order-1 sm:order-3">
        <label htmlFor="pageSizeSelect" className="font-medium text-gray-700 dark:text-gray-300">
          Items per page:
        </label>

        <select
          id="pageSizeSelect"
          value={localPageSize}
          onChange={handlePageSizeChange}
          className="w-16 px-2 py-1 border border-gray-300 rounded-md text-sm cursor-pointer 
                     focus:ring-blue-500 focus:border-blue-500
                     dark:bg-gray-800 dark:border-gray-700 dark:text-gray-100 
                     dark:focus:ring-blue-400 dark:focus:border-blue-400"
        >
          {pageSizeOptions.map(size => (
            <option key={size} value={size} className="dark:bg-gray-800 dark:text-gray-100">
              {size}
            </option>
          ))}

          {!pageSizeOptions.includes(localPageSize) && (
            <option value={localPageSize} className="dark:bg-gray-800 dark:text-gray-100">
              {localPageSize}
            </option>
          )}
        </select>
      </div>

      {/* Pagination buttons */}
      <nav className="flex justify-center items-center space-x-1 sm:space-x-2 order-2">
        
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-medium 
                     text-gray-700 bg-white border border-gray-300 rounded-md
                     hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed
                     transition-all duration-200 ease-in-out shadow-sm
                     dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700 dark:hover:bg-gray-700"
        >
          Previous
        </button>

        {pageNumbers.map(page => (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className={`px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-medium rounded-md transition-all duration-200 ease-in-out shadow-sm min-w-[32px] sm:min-w-[40px]
              ${
                currentPage === page
                  ? "bg-blue-600 text-white shadow-md dark:bg-blue-500 dark:text-white"
                  : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700 dark:hover:bg-gray-700"
              }`}
          >
            {page}
          </button>
        ))}

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-medium 
                     text-gray-700 bg-white border border-gray-300 rounded-md
                     hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed
                     transition-all duration-200 ease-in-out shadow-sm
                     dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700 dark:hover:bg-gray-700"
        >
          Next
        </button>

      </nav>

      <div className="hidden sm:block sm:order-1 w-16"></div>
    </div>
  );
};

export default Pagination;
