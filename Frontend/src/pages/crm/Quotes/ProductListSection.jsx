import { PackagePlus, ListChecks } from 'lucide-react';
import ProductItem from './ProductItem';

const ProductListSection = ({
    products,
    handleProductItemChange,
    addProductField,
    removeProductField,
    productsOptions = []
}) => (
    <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-white/40 dark:border-slate-700 shadow-xl rounded-[2.5rem] overflow-hidden transition-all duration-300">
        <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-700/50 flex items-center justify-between">
            <div className="flex items-center gap-4">
                <div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 shadow-sm">
                    <ListChecks size={24} />
                </div>
                <div>
                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 italic">Inventory Architecture</h3>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] font-bold">Line Items & Specifications</p>
                </div>
            </div>
            {addProductField && (
                <button
                    type="button"
                    onClick={addProductField}
                    className="flex items-center gap-2.5 px-6 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-2xl shadow-lg font-bold uppercase text-xs tracking-wider hover:bg-slate-50 dark:hover:bg-slate-700 transition-all"
                >
                    <PackagePlus size={18} className="text-blue-500" />
                    Expand Catalog
                </button>
            )}
        </div>

        <div className="p-8 space-y-8">
            {products.map((product, index) => (
                <div key={index} className="relative">
                    <ProductItem
                        product={product}
                        index={index}
                        onProductChange={handleProductItemChange}
                        onRemoveProduct={removeProductField}
                        showRemoveButton={products.length > 1}
                        productsOptions={productsOptions}
                    />
                    {index < products.length - 1 && (
                        <div className="mt-8 border-b border-slate-50 dark:border-slate-700/50 absolute bottom-0 left-0 w-full"></div>
                    )}
                </div>
            ))}

            {products.length === 0 && (
                <div className="py-20 text-center text-slate-400 font-bold uppercase tracking-widest text-xs italic">
                    Catalog segment empty. Initialize items to proceed.
                </div>
            )}
        </div>
    </div>
);

export default ProductListSection;