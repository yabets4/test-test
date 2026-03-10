import React from 'react';

export default function ProductSelector({ products, onSelect }) {
  return (
    <div className="w-full">
      <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-8 text-center tracking-tight">
        Choose Your Furniture
      </h2>
    
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {products.map((product) => (
          <div key={product.folder} className="col-span-1">
            <button
              onClick={() => onSelect(product)}
              className="group w-full text-center p-6 border-2 border-gray-200 dark:border-gray-700 rounded-xl 
                         bg-white dark:bg-gray-700 shadow-lg hover:shadow-xl transition-all duration-300 
                         transform hover:scale-[1.02] hover:border-indigo-500 dark:hover:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-500/50"
            >
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 mb-4 bg-indigo-100 dark:bg-indigo-900 rounded-full flex items-center justify-center 
                            text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-200 dark:group-hover:bg-indigo-700 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                  </svg>
                </div>
                <span className="text-xl font-semibold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {product.name || product.folder}
                </span>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Click to start customizing
                </p>
              </div>
            </button>
          </div>
        ))}
      </div>
      
    </div>
  );
}