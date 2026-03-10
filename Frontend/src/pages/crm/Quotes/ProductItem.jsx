import React from 'react';
import { Package, Hash, DollarSign, Trash2, Info } from 'lucide-react';
import InputField from './InputField.jsx';
import SelectField from './SelectField.jsx';

const ProductItem = ({
    product,
    index,
    onProductChange,
    onRemoveProduct,
    showRemoveButton,
    productsOptions = []
}) => {

    const handleProductSelect = (e) => {
        const productId = e.target.value;
        const selectedProduct = productsOptions.find(p => p.value === productId);

        // Update product_id
        onProductChange(index, 'product_id', productId);

        if (selectedProduct) {
            // Update other fields based on selection
            onProductChange(index, 'name', selectedProduct.name); // Keep name for display/legacy
            onProductChange(index, 'sku', selectedProduct.sku);
            onProductChange(index, 'is_custom', false);
            // Only update price if it's 0 or empty (don't overwrite user edits if they changed it already, or maybe do? usually do)
            // Let's overwrite for now as it's a fresh selection
            onProductChange(index, 'price', selectedProduct.price);
        } else {
            // Handle custom product (cleared selection) logic if allowed, or just clear
            onProductChange(index, 'name', '');
            onProductChange(index, 'sku', '');
        }
    };

    return (
        <div className="relative group bg-white/40 dark:bg-slate-900/20 p-8 rounded-[2rem] border border-white/50 dark:border-slate-700 transition-all duration-300 hover:shadow-xl hover:border-blue-400 dark:hover:border-blue-500">
            {showRemoveButton && (
                <button
                    type="button"
                    onClick={() => onRemoveProduct(index)}
                    className="absolute -top-3 -right-3 p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-400 hover:text-rose-600 hover:border-rose-100 dark:hover:border-rose-900/50 shadow-xl transition-all duration-300 opacity-0 group-hover:opacity-100 z-10"
                    aria-label="Remove item"
                >
                    <Trash2 size={18} />
                </button>
            )}

            <div className="flex items-center gap-3 mb-8">
                <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-500">
                    <Info size={18} />
                </div>
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-tight italic">Resource Allocation {index + 1}</h4>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 items-start">
                <div className="md:col-span-2">
                    <SelectField
                        label="Product/Service Catalog"
                        name={`product-${index}`}
                        value={product.product_id || ""}
                        onChange={handleProductSelect}
                        options={productsOptions}
                        required
                        icon={Package}
                        placeholder="Select from catalog..."
                    />
                    {/* Hidden input for sku to ensure it's tracked if needed in UI, or just rely on state */}
                    {product.sku && <div className="text-[10px] text-slate-400 mt-1 pl-2">SKU: {product.sku}</div>}
                </div>
                <InputField
                    label="Quantity"
                    type="number"
                    value={product.quantity}
                    onChange={(e) => onProductChange(index, 'quantity', e.target.value)}
                    placeholder="1"
                    min="1"
                    icon={Hash}
                />
                <InputField
                    label="Unit Valuation"
                    type="number"
                    value={product.price}
                    onChange={(e) => onProductChange(index, 'price', e.target.value)}
                    placeholder="0.00"
                    min="0"
                    icon={DollarSign}
                />
            </div>
        </div>
    );
};

export default ProductItem;