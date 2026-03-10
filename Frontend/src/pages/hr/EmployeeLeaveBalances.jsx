import { useState, useEffect } from 'react';
// Assuming these UI components support a clean, modern aesthetic
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/input';
import Select from '../../components/ui/Select';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

// Hooks remain the same
import { useEmployees, useLeaveBalances, useSetLeaveBalances } from '../inventory/hooks/useEmployees';

// Lucide Icons (imported for use in components)
import { 
    UserCog, Plus, Trash2, Save, Loader2, Calendar, Pencil, X, 
    SquareDashedKanban, TrendingUp, TrendingDown 
} from 'lucide-react';

// --- Local Components for better readability ---

/**
 * Renders a single row for editing a leave balance (Input Mode).
 */
const LeaveBalanceRow = ({ index, row, updateRow, removeRow }) => {
  return (
    <div className="grid grid-cols-12 gap-4 items-end p-4 rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow">
      
      {/* Leave Type */}
      <div className="col-span-12 md:col-span-4">
        <Input 
          label="Leave Type" 
          placeholder="e.g., Annual Leave"
          value={row.leave_type} 
          onChange={(e) => updateRow(index, 'leave_type', e.target.value)} 
        />
      </div>
      
      {/* Key */}
      <div className="col-span-12 md:col-span-3">
        <Input 
          label="System Key" 
          placeholder="e.g., annual_leave"
          value={row.leave_type_key} 
          onChange={(e) => updateRow(index, 'leave_type_key', e.target.value)} 
        />
      </div>
      
      {/* Total Days */}
      <div className="col-span-6 md:col-span-2">
        <Input 
          label="Total Allotment" 
          type="number" 
          min="0"
          value={row.total_days} 
          onChange={(e) => updateRow(index, 'total_days', Number(e.target.value))} 
        />
      </div>
      
      {/* Remaining Days */}
      <div className="col-span-5 md:col-span-2">
        <Input 
          label="Remaining" 
          type="number" 
          min="0"
          value={row.remaining_days} 
          onChange={(e) => updateRow(index, 'remaining_days', Number(e.target.value))} 
        />
      </div>
      
      {/* Remove Button */}
      <div className="col-span-1">
        <Button 
          variant="secondary" // Using a less intrusive ghost variant for remove
          onClick={() => removeRow(index)} 
          className="w-full text-red-500 hover:bg-red-50"
          title={`Remove ${row.leave_type || 'Type'}`}
        >
          <Trash2 size={20} />
        </Button>
      </div>
    </div>
  );
};

/**
 * Renders the read-only view of leave balances (View Mode).
 */
const LeaveBalancesView = ({ balances, onEdit }) => {
    // Determine if we need a call-to-action to add data
    if (balances.length === 0) {
        return (
            <div className="text-center p-10 text-gray-500 bg-gray-50 rounded-xl shadow-inner">
                <SquareDashedKanban className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-semibold mb-2">No Leave Balances Configured</h3>
                <p className="mb-4">Use the edit button to start adding leave types and allotments for this employee.</p>
                <Button onClick={onEdit} variant="primary" className="flex items-center mx-auto">
                    <Pencil size={18} className="mr-2" /> Start Editing
                </Button>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Header for the list */}
            <div className="grid grid-cols-4 font-semibold text-sm text-gray-500 px-4 pt-2">
                <div className="col-span-2">LEAVE TYPE</div>
                <div className="text-right">TOTAL DAYS</div>
                <div className="text-right">REMAINING</div>
            </div>

            {/* List Items */}
            {balances.map((b, idx) => (
                <div 
                    key={idx} 
                    className="grid grid-cols-4 items-center p-4 rounded-xl bg-white shadow-sm hover:shadow-lg transition-all cursor-pointer"
                    onClick={onEdit}
                    title="Click to edit all balances"
                >
                    <div className="col-span-2 flex items-center">
                        <Calendar className="w-5 h-5 mr-3 text-indigo-500" />
                        <span className="font-semibold text-gray-800">{b.leave_type}</span>
                    </div>
                    
                    {/* Total Days */}
                    <div className="text-right flex items-center justify-end font-mono">
                         <TrendingUp className="w-4 h-4 mr-2 text-green-500" />
                        <span className="text-xl text-green-700 font-extrabold">{b.total_days}</span>
                    </div>
                    
                    {/* Remaining Days */}
                    <div className="text-right flex items-center justify-end font-mono">
                        <TrendingDown className="w-4 h-4 mr-2 text-red-500" />
                        <span className="text-xl text-red-700 font-extrabold">{b.remaining_days}</span>
                    </div>
                </div>
            ))}
        </div>
    );
};

// --- Main Component ---

export default function EmployeeLeaveBalances() {
  const { data: employeesRes, isLoading: employeesLoading } = useEmployees();
  const employees = employeesRes?.data || employeesRes || []; 

  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const { data: balancesRes, isLoading: balancesLoading, refetch: refetchBalances } = useLeaveBalances(selectedEmployeeId);
  const balances = balancesRes?.data || balancesRes || [];

  const [rows, setRows] = useState([]);
  const [isEditing, setIsEditing] = useState(false);

  const setBalancesMutation = useSetLeaveBalances();

  // Effect to sync remote balances to local rows state
  useEffect(() => {
    if (!selectedEmployeeId || !balances) return;

    const mapped = (balances || []).map(b => ({
      leave_type: b.leave_type || b.leaveType || '',
      leave_type_key: b.leave_type_key || b.leaveTypeKey || (b.leave_type || '').toLowerCase().replace(/\s+/g, '_'),
      total_days: b.total_days ?? b.totalDays ?? 0,
      remaining_days: b.remaining_days ?? b.remainingDays ?? 0,
    }));

    setRows(mapped);
    // When new data loads, default to view mode
    setIsEditing(false); 

  }, [balances, selectedEmployeeId]); 

  // Handlers for managing local state (rows)
  const addRow = () => setRows(prev => ([...prev, { leave_type: '', leave_type_key: '', total_days: 0, remaining_days: 0 }]));
  const updateRow = (index, key, value) => setRows(prev => prev.map((r, i) => i === index ? { ...r, [key]: value } : r));
  const removeRow = (index) => setRows(prev => prev.filter((_, i) => i !== index));

  const handleSave = async () => {
    if (!selectedEmployeeId) return alert('Select an employee first');
    try {
      const balancesToSave = rows.filter(r => r.leave_type.trim() || r.leave_type_key.trim() || Number(r.total_days) > 0 || Number(r.remaining_days) > 0);
      
      await setBalancesMutation.mutateAsync({ employeeId: selectedEmployeeId, balances: balancesToSave });
      setIsEditing(false);
      refetchBalances(); 

    } catch (e) {
      console.error('Save error:', e);
      alert('Failed to save leave balances.');
    }
  };

  const handleCancelEdit = () => {
      setIsEditing(false);
      refetchBalances(); // Ensure we revert to the last saved data
  };
  
  const handleEmployeeSelect = (e) => {
    setSelectedEmployeeId(e.target.value);
    setIsEditing(false);
  };


  return (
    <div className="container mx-auto p-4 md:p-8 bg-gray-50 min-h-screen">
      
      {/* Main Title */}
      <h1 className="text-4xl font-extrabold mb-8 flex items-center text-gray-900">
        <UserCog className="w-9 h-9 mr-3 text-indigo-600" />
        HR Portal: Leave Management
      </h1>
      
      <div className="space-y-8">
        
        {/* Employee Selection Card (Higher Elevation) */}
        <Card className="p-6 shadow-xl rounded-2xl">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Select Employee</h2>
          {employeesLoading ? (
            <div className="py-4 text-center">
              <LoadingSpinner />
            </div>
          ) : (
            <Select
              label="Employee Name"
              name="employee"
              options={[{ value: '', label: '--- Choose Employee ---' }, ...employees.map(e => ({ value: e.employee_id || e.id || e.employeeId, label: e.name || `${e.first_name} ${e.last_name}` }))]}
              value={selectedEmployeeId}
              onChange={handleEmployeeSelect}
              className="max-w-xl"
            />
          )}
        </Card>

        {/* Leave Balances Card */}
        {selectedEmployeeId && (
          <Card className="p-6 shadow-xl rounded-2xl bg-white">
            
            {/* Header and Actions */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 pb-4 border-b border-gray-100">
              <h2 className="text-2xl font-bold text-gray-800 mb-3 sm:mb-0 flex items-center">
                <Calendar className="w-6 h-6 mr-3 text-indigo-600" />
                Employee Leave Allotment
              </h2>
              <div className="flex space-x-3">
                {/* Conditional Actions */}
                {isEditing ? (
                    <>
                        <Button 
                          variant="secondary" 
                          onClick={handleCancelEdit} 
                          className="flex items-center text-gray-600 hover:bg-gray-100"
                        >
                          <X size={18} className="mr-1" /> Cancel
                        </Button>
                        <Button 
                          variant="secondary" 
                          onClick={addRow} 
                          className="flex items-center"
                        >
                          <Plus size={18} className="mr-1" /> Add Type
                        </Button>
                        <Button 
                          variant="primary" 
                          onClick={handleSave} 
                          disabled={setBalancesMutation.isLoading}
                          className="flex items-center"
                        >
                          {setBalancesMutation.isLoading ? (
                            <>
                              <Loader2 size={18} className="mr-2 animate-spin" /> Saving...
                            </>
                          ) : (
                            <>
                              <Save size={18} className="mr-2" /> Save Changes
                            </>
                          )}
                        </Button>
                    </>
                ) : (
                    <Button 
                        variant="primary" 
                        onClick={() => setIsEditing(true)} 
                        className="flex items-center shadow-lg"
                        disabled={balancesLoading}
                    >
                        <Pencil size={18} className="mr-2" /> Edit Balances
                    </Button>
                )}
              </div>
            </div>

            {/* Balances Content */}
            {balancesLoading ? (
              <div className="py-10 text-center">
                <LoadingSpinner />
                <p className="text-sm text-gray-500 mt-2">Fetching leave records...</p>
              </div>
            ) : isEditing ? (
              // EDIT MODE: Show rows with inputs
              <div className="space-y-4 bg-gray-50 p-4 rounded-xl">
                {rows.length === 0 && (
                    <div className="text-center py-6 text-gray-500 border-dashed border-2 p-6 rounded-lg">
                        <p>No leave balances found. Click "Add Type" above to configure.</p>
                    </div>
                )}
                {rows.map((r, idx) => (
                  <LeaveBalanceRow 
                    key={idx}
                    index={idx} 
                    row={r} 
                    updateRow={updateRow} 
                    removeRow={removeRow} 
                  />
                ))}
              </div>
            ) : (
              // VIEW MODE: Show read-only data
              <LeaveBalancesView 
                balances={rows}
                onEdit={() => setIsEditing(true)}
              />
            )}
          </Card>
        )}
        
        {/* Initial prompt card */}
        {!selectedEmployeeId && (
          <Card className="p-8 text-center text-gray-600 bg-white shadow-xl rounded-2xl">
            <Calendar className="w-8 h-8 mx-auto mb-4 text-indigo-500" />
            <h3 className="text-xl font-semibold">Select an Employee</h3>
            <p className="mt-2">Use the selector above to load and manage an employee's leave entitlements.</p>
          </Card>
        )}
        
      </div>
    </div>
  );
}