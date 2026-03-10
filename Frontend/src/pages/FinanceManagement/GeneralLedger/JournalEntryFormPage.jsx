import React, { useState, useMemo, useCallback } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import {
  FilePlus, Plus, Minus, CheckCircle, XCircle, Info, ListChecks, Calendar, FileText
} from 'lucide-react';
import useCoa from '../hooks/useCoa';
import useJournal from '../hooks/useJournal';

const JournalEntryFormPage = () => {
  const [formData, setFormData] = useState({
    journalDate: new Date().toISOString().slice(0, 10),
    reference: '',
    overallDescription: '',
    status: 'Pending',
    journalLines: [
      { id: Date.now(), account: '', description: '', debit: '', credit: '' },
      { id: Date.now() + 1, account: '', description: '', debit: '', credit: '' },
    ],
  });

  const [isSaving, setIsSaving] = useState(false);
  const [submissionStatus, setSubmissionStatus] = useState(null);
  const [errors, setErrors] = useState({});
  const [postNow, setPostNow] = useState(false);

  const journalHook = useJournal();
  const { accounts: coaRaw = [], isLoading: coaLoading } = useCoa();

  const coaOptions = useMemo(() => {
    try {
      return (coaRaw || []).map(a => ({
        value: a.account_id || a.id || a.account_number || a.accountNumber || '',
        label: `${a.account_number || a.accountNumber || ''}${a.account_name || a.accountName ? ' — ' + (a.account_name || a.accountName) : ''}`,
      }));
    } catch (e) {
      return [];
    }
  }, [coaRaw]);

  const accountSelectOptions = coaOptions;

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  }, [errors]);

  const handleLineChange = useCallback((id, field, value) => {
    setFormData(prev => ({
      ...prev,
      journalLines: prev.journalLines.map(line =>
        line.id === id ? { ...line, [field]: value } : line
      )
    }));
    if (errors.journalLines) {
      setErrors(prev => ({ ...prev, journalLines: '' }));
    }
    if ((field === 'debit' || field === 'credit') && errors.balanceMismatch) {
      setErrors(prev => ({ ...prev, balanceMismatch: '' }));
    }
  }, [errors]);

  const addLine = useCallback(() => {
    setFormData(prev => ({
      ...prev,
      journalLines: [...prev.journalLines, { id: Date.now(), account: '', description: '', debit: '', credit: '' }]
    }));
  }, []);

  const removeLine = useCallback((id) => {
    setFormData(prev => ({
      ...prev,
      journalLines: prev.journalLines.filter(line => line.id !== id)
    }));
    if (errors.journalLines && formData.journalLines.filter(line => line.id !== id).length >= 2) {
      setErrors(prev => ({ ...prev, journalLines: '' }));
    }
  }, [formData.journalLines, errors]);

  const totalDebit = useMemo(() => {
    return formData.journalLines.reduce((sum, line) => {
      const debitValue = parseFloat(line.debit);
      return sum + (isNaN(debitValue) ? 0 : debitValue);
    }, 0);
  }, [formData.journalLines]);

  const totalCredit = useMemo(() => {
    return formData.journalLines.reduce((sum, line) => {
      const creditValue = parseFloat(line.credit);
      return sum + (isNaN(creditValue) ? 0 : creditValue);
    }, 0);
  }, [formData.journalLines]);

  const balanceDifference = useMemo(() => {
    return totalDebit - totalCredit;
  }, [totalDebit, totalCredit]);

  const isBalanced = useMemo(() => {
    return balanceDifference === 0;
  }, [balanceDifference]);

  const validateForm = useCallback(() => {
    let newErrors = {};
    if (!formData.journalDate) newErrors.journalDate = 'Journal Date is required.';
    if (!formData.overallDescription.trim()) newErrors.overallDescription = 'Description is required.';
    if (formData.journalLines.length < 2) newErrors.journalLines = 'A journal entry must have at least two lines.';

    let hasEmptyLineFields = false;
    formData.journalLines.forEach((line) => {
      if (!line.account) hasEmptyLineFields = true;
      if (!line.description.trim()) hasEmptyLineFields = true;

      const debitNum = parseFloat(line.debit);
      const creditNum = parseFloat(line.credit);

      if (isNaN(debitNum) && isNaN(creditNum)) {
        hasEmptyLineFields = true;
      }
      else if (!isNaN(debitNum) && debitNum > 0 && !isNaN(creditNum) && creditNum > 0) {
        hasEmptyLineFields = true;
      }
    });

    if (hasEmptyLineFields) newErrors.journalLines = 'All journal line fields must be filled out correctly (Account, Description, and either Debit or Credit with a value).';

    if (!isBalanced) newErrors.balanceMismatch = 'Debits and Credits must balance.';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData, isBalanced]);


  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmissionStatus(null);

    if (!validateForm()) {
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        journal_date: formData.journalDate,
        journal_number: formData.reference || null,
        description: formData.overallDescription,
        status: formData.status || 'Draft',
        lines: formData.journalLines.map(l => ({
          account_id: l.account || null,
          description: l.description || null,
          debit: l.debit ? Number(l.debit) : 0,
          credit: l.credit ? Number(l.credit) : 0,
        }))
      };

      if (postNow) payload.auto_post = true;

      const created = await journalHook.createMutation.mutateAsync(payload);

      if (postNow && created && created.journal_id && !(created.status === 'Posted')) {
        try {
          await journalHook.postMutation.mutateAsync(created.journal_id);
        } catch (postErr) {
          console.error('Error posting journal after create:', postErr);
          setErrors({ api: postErr?.message || 'Failed to post journal after creation.' });
          setSubmissionStatus('error');
          setIsSaving(false);
          return;
        }
      }

      setSubmissionStatus('success');
      setFormData({
        journalDate: new Date().toISOString().slice(0, 10),
        reference: '',
        overallDescription: '',
        status: 'Pending',
        journalLines: [
          { id: Date.now(), account: '', description: '', debit: '', credit: '' },
          { id: Date.now() + 1, account: '', description: '', debit: '', credit: '' },
        ],
      });
      setPostNow(false);
      setErrors({});

    } catch (error) {
      console.error('Error saving journal entry:', error);
      setSubmissionStatus('error');
      setErrors({ api: error?.message || 'Failed to save journal entry. Please try again.' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-slate-900 dark:to-indigo-950">
      <div className="container mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-lg">
              <FilePlus className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">
                Create New Journal Entry
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Record financial transactions</p>
            </div>
          </div>
        </div>

        {/* General Details Section */}
        <div className="backdrop-blur-xl bg-white/70 dark:bg-gray-800/70 rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/50 overflow-hidden mb-6">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800">
            <div className="flex items-center">
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg mr-3">
                <Info className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">General Details</h2>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <Input
                label="Journal Date"
                name="journalDate"
                type="date"
                value={formData.journalDate}
                onChange={handleInputChange}
                required
                error={errors.journalDate}
                icon={<Calendar className="w-4 h-4" />}
              />
              <Input
                label="Reference"
                name="reference"
                type="text"
                value={formData.reference}
                onChange={handleInputChange}
                placeholder="e.g., INV-001, Bill-XYZ"
                error={errors.reference}
                icon={<FileText className="w-4 h-4" />}
              />
              <div className="md:col-span-2">
                <Input
                  label="Overall Description"
                  name="overallDescription"
                  type="textarea"
                  value={formData.overallDescription}
                  onChange={handleInputChange}
                  placeholder="Briefly describe the entire journal entry"
                  required
                  rows="3"
                  error={errors.overallDescription}
                />
              </div>
              <Select
                label="Status"
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                options={[
                  { value: 'Draft', label: 'Draft' },
                  { value: 'Pending', label: 'Pending Approval' },
                  { value: 'Posted', label: 'Posted' },
                ]}
                disabled={true}
              />
            </div>

            <div className="mb-6 p-4 bg-indigo-50/50 dark:bg-indigo-900/20 rounded-xl border border-indigo-200/50 dark:border-indigo-700/50">
              <label className="flex items-center cursor-pointer">
                <input
                  id="postNow"
                  type="checkbox"
                  checked={postNow}
                  onChange={(e) => setPostNow(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 bg-gray-100 border-gray-300 rounded focus:ring-indigo-500 dark:focus:ring-indigo-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                />
                <span className="ml-3 text-sm font-medium text-gray-700 dark:text-gray-300">Post journal immediately after saving</span>
              </label>
            </div>

            {/* Journal Lines Section */}
            <div className="mb-6">
              <div className="flex items-center mb-4">
                <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg mr-3">
                  <ListChecks className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Journal Lines</h2>
              </div>

              {errors.journalLines && (
                <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <p className="text-red-600 dark:text-red-400 text-sm flex items-center">
                    <XCircle className="w-4 h-4 mr-2" /> {errors.journalLines}
                  </p>
                </div>
              )}

              <div className="space-y-3 mb-4">
                {formData.journalLines.map((line, index) => (
                  <div
                    key={line.id}
                    className="grid grid-cols-1 md:grid-cols-7 gap-3 p-4 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-850 rounded-xl border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow duration-200"
                  >
                    {/* Account Select */}
                    <div className="col-span-full md:col-span-2">
                      <Select
                        label={`Line ${index + 1} Account`}
                        name="account"
                        value={line.account}
                        onChange={(val) => handleLineChange(line.id, 'account', val)}
                        options={accountSelectOptions}
                        placeholder="Select Account"
                        required
                        hideLabel
                      />
                    </div>
                    {/* Description Input */}
                    <div className="col-span-full md:col-span-2">
                      <Input
                        label={`Line ${index + 1} Description`}
                        name="description"
                        type="text"
                        value={line.description}
                        onChange={(e) => handleLineChange(line.id, 'description', e.target.value)}
                        placeholder="Line item description"
                        required
                        hideLabel
                      />
                    </div>
                    {/* Debit Input */}
                    <div className="col-span-3 md:col-span-1">
                      <Input
                        label="Debit"
                        name="debit"
                        type="number"
                        value={line.debit}
                        onChange={(e) => {
                          const val = e.target.value;
                          handleLineChange(line.id, 'debit', val);
                          if (val !== '' && parseFloat(val) > 0) handleLineChange(line.id, 'credit', '');
                        }}
                        placeholder="Debit"
                        min="0"
                        step="0.01"
                        hideLabel
                      />
                    </div>
                    {/* Credit Input */}
                    <div className="col-span-3 md:col-span-1">
                      <Input
                        label="Credit"
                        name="credit"
                        type="number"
                        value={line.credit}
                        onChange={(e) => {
                          const val = e.target.value;
                          handleLineChange(line.id, 'credit', val);
                          if (val !== '' && parseFloat(val) > 0) handleLineChange(line.id, 'debit', '');
                        }}
                        placeholder="Credit"
                        min="0"
                        step="0.01"
                        hideLabel
                      />
                    </div>
                    {/* Remove Button */}
                    <div className="col-span-full md:col-span-1 flex items-center justify-end md:justify-center">
                      {formData.journalLines.length > 2 && (
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          onClick={() => removeLine(line.id)}
                          title="Remove Line"
                          className="w-8 h-8 flex-shrink-0 hover:scale-110 transition-transform duration-200"
                        >
                          <Minus className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <Button
                type="button"
                onClick={addLine}
                variant="secondary"
                className="hover:scale-105 transition-transform duration-200"
              >
                <Plus className="w-4 h-4 mr-2" /> Add Line
              </Button>
            </div>

            {/* Balance Summary Section */}
            <div className="mb-6 p-6 rounded-2xl bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 border border-indigo-200/50 dark:border-indigo-700/50">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-4 bg-white/50 dark:bg-gray-800/50 rounded-xl">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Total Debits</p>
                  <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">${totalDebit.toFixed(2)}</p>
                </div>
                <div className="text-center p-4 bg-white/50 dark:bg-gray-800/50 rounded-xl">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Total Credits</p>
                  <p className="text-3xl font-bold text-red-600 dark:text-red-400">${totalCredit.toFixed(2)}</p>
                </div>
                <div className="text-center p-4 bg-white/50 dark:bg-gray-800/50 rounded-xl">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Difference</p>
                  <p className={`text-3xl font-bold ${isBalanced ? 'text-blue-600 dark:text-blue-400' : 'text-amber-600 dark:text-amber-400'}`}>
                    ${Math.abs(balanceDifference).toFixed(2)}
                  </p>
                  {!isBalanced && (
                    <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                      {balanceDifference > 0 ? 'Debit Excess' : 'Credit Excess'}
                    </p>
                  )}
                </div>
              </div>

              {!isBalanced && (
                <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                  <p className="text-sm text-amber-700 dark:text-amber-400 flex items-center">
                    <Info className="w-4 h-4 mr-2" /> Debits and Credits must balance to zero.
                  </p>
                </div>
              )}

              {errors.balanceMismatch && (
                <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <p className="text-red-600 dark:text-red-400 text-sm flex items-center">
                    <XCircle className="w-4 h-4 mr-2" /> {errors.balanceMismatch}
                  </p>
                </div>
              )}
            </div>

            {/* Submission Feedback */}
            {submissionStatus === 'success' && (
              <div className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl">
                <p className="text-emerald-700 dark:text-emerald-400 flex items-center font-medium">
                  <CheckCircle className="w-5 h-5 mr-2" /> Journal entry submitted successfully!
                </p>
              </div>
            )}
            {submissionStatus === 'error' && (
              <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
                <p className="text-red-700 dark:text-red-400 flex items-center font-medium">
                  <XCircle className="w-5 h-5 mr-2" /> {errors.api || 'Failed to submit journal entry. Please check your input.'}
                </p>
              </div>
            )}

            <Button
              type="submit"
              disabled={isSaving || !isBalanced}
              className="w-full md:w-auto bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            >
              {isSaving ? (
                <>
                  <LoadingSpinner size="sm" className="mr-2" /> Saving...
                </>
              ) : (
                'Save Journal Entry'
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default JournalEntryFormPage;