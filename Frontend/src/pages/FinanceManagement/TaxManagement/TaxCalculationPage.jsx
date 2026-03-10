import { useState, useCallback, useMemo } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import {
  Calculator, MapPin, ShoppingCart, Plus, FileText,
} from 'lucide-react';
import useTax from '../hooks/useTax';

// --- INLINE MOCK DATA ---
const taxRules = [
  { id: 'tax-1', regions: 'United States - California', rate: 8.25, name: 'Sales Tax (CA)' },
  { id: 'tax-2', regions: 'United States - New York', rate: 4.0, name: 'Sales Tax (NY)' },
  { id: 'tax-3', regions: 'Germany', rate: 19.0, name: 'VAT (Standard)' },
  { id: 'tax-4', regions: 'United States - Texas', rate: 6.25, name: 'Sales Tax (TX)' },
  { id: 'tax-5', regions: 'No Tax', rate: 0.0, name: 'Tax Exempt' },
];

const regionOptions = [
  { value: '', label: 'Select a Region' },
  { value: 'United States - California', label: 'United States - California' },
  { value: 'United States - New York', label: 'United States - New York' },
  { value: 'United States - Texas', label: 'United States - Texas' },
  { value: 'Germany', label: 'Germany' },
  { value: 'No Tax', label: 'Tax Exempt' },
];
// --- END INLINE MOCK DATA ---

const TaxCalculationPage = () => {
  const [selectedRegion, setSelectedRegion] = useState('');
  const [salesItems, setSalesItems] = useState([
    { id: 1, description: 'Product A', amount: 50, quantity: 2 },
  ]);
  const [calculationResults, setCalculationResults] = useState(null);
  const { calculateMutation } = useTax();
  const loading = calculateMutation.isLoading;

  const formatCurrency = (amount) => new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

  const handleItemChange = useCallback((id, name, value) => {
    setSalesItems(prev => prev.map(item =>
      item.id === id ? { ...item, [name]: value } : item
    ));
  }, []);

  const handleAddItem = useCallback(() => {
    setSalesItems(prev => [
      ...prev,
      { id: Date.now(), description: '', amount: 0, quantity: 1 }
    ]);
  }, []);

  const calculateTotal = useMemo(() => {
    return salesItems.reduce((total, item) => total + (item.amount * item.quantity), 0);
  }, [salesItems]);

  const handleCalculate = useCallback(() => {
    setCalculationResults(null);
    const subtotal = calculateTotal;
    calculateMutation.mutate(
      { grossPay: subtotal },
      {
        onSuccess: (res) => {
          // res: { gross, benefits, taxableBase, totalTax, breakdown }
          setCalculationResults({
            subtotal,
            taxAmount: res.totalTax || 0,
            grandTotal: subtotal + (res.totalTax || 0),
            breakdown: res.breakdown || [],
          });
        }
      }
    );
  }, [calculateTotal, calculateMutation]);

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
          <Calculator className="w-8 h-8 mr-2 text-indigo-600" />
          Automated Tax Calculation
        </h1>
      </div>

      <Card className="p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
          <MapPin className="w-5 h-5 mr-2" /> Customer Information
        </h2>
        <div className="w-full md:w-1/2">
          <Select
            label="Customer Location"
            name="customerLocation"
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            options={regionOptions}
            required
          />
        </div>
      </Card>

      <Card className="p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
          <ShoppingCart className="w-5 h-5 mr-2" /> Sales Items
        </h2>
        <div className="space-y-4">
          {salesItems.map((item) => (
            <div key={item.id} className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-center">
              <div className="col-span-2">
                <Input
                  label="Description"
                  name="description"
                  value={item.description}
                  onChange={(e) => handleItemChange(item.id, e.target.name, e.target.value)}
                  placeholder="e.g., Laptop, Consulting Services"
                />
              </div>
              <Input
                label="Amount"
                name="amount"
                type="number"
                value={item.amount}
                onChange={(e) => handleItemChange(item.id, e.target.name, parseFloat(e.target.value))}
                min="0"
              />
              <Input
                label="Quantity"
                name="quantity"
                type="number"
                value={item.quantity}
                onChange={(e) => handleItemChange(item.id, e.target.name, parseInt(e.target.value))}
                min="1"
              />
            </div>
          ))}
        </div>
        <div className="flex justify-end mt-4">
          <Button variant="secondary" onClick={handleAddItem}>
            <Plus className="w-4 h-4 mr-2" /> Add Item
          </Button>
        </div>
      </Card>

      <div className="flex justify-between items-center mb-6">
        <Button onClick={handleCalculate} disabled={loading || !selectedRegion || salesItems.length === 0 || salesItems.some(item => !item.description || !item.amount)}>
          {loading ? (
            <LoadingSpinner size="sm" className="mr-2" />
          ) : (
            <Calculator className="w-4 h-4 mr-2" />
          )}
          Calculate Tax
        </Button>
        <div className="text-xl font-bold text-gray-800 dark:text-gray-100">
          Subtotal: {formatCurrency(calculateTotal)}
        </div>
      </div>

      {calculationResults && (
        <Card className="p-6 mt-6">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
            <FileText className="w-5 h-5 mr-2" /> Calculation Summary
          </h2>
          <div className="flex flex-col space-y-2">
            <div className="flex justify-between text-gray-700 dark:text-gray-300">
              <span>Subtotal:</span>
              <span className="font-medium">{formatCurrency(calculationResults.subtotal)}</span>
            </div>
            <div className="flex justify-between text-gray-700 dark:text-gray-300">
              <span>Tax:</span>
              <span className="font-medium">{formatCurrency(calculationResults.taxAmount)}</span>
            </div>
            {calculationResults.breakdown && calculationResults.breakdown.length > 0 && (
              <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                <div className="font-medium">Breakdown</div>
                <ul className="list-disc pl-5">
                  {calculationResults.breakdown.map((b, i) => (
                    <li key={i}>{b.name || `Rate ${b.rate}%`}: {formatCurrency(b.amount)}</li>
                  ))}
                </ul>
              </div>
            )}
            <div className="flex justify-between text-lg font-bold border-t pt-2 border-gray-300 dark:border-gray-600">
              <span>Grand Total:</span>
              <span className="text-indigo-600 dark:text-indigo-400">
                {formatCurrency(calculationResults.grandTotal)}
              </span>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

export default TaxCalculationPage;