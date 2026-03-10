import React, { useState } from 'react';
import { AlignLeft, PlusCircle, Sparkles, Building2 } from 'lucide-react';
import { motion } from 'framer-motion';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';

export default function DepartmentForm({ onSubmit }) {
  const [name, setName] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [budgetLimit, setBudgetLimit] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !departmentId.trim()) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        name,
        department_id: departmentId,
        budget_limit: budgetLimit ? parseFloat(budgetLimit) : null,
        description
      });
      setName('');
      setDepartmentId('');
      setBudgetLimit('');
      setDescription('');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Department ID"
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
            placeholder="e.g. DEPT-01"
            required
            className="bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700"
          />
          <Input
            label="Monthly Budget (ETB)"
            type="number"
            value={budgetLimit}
            onChange={(e) => setBudgetLimit(e.target.value)}
            placeholder="e.g. 500000"
            className="bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700"
          />
        </div>

        <Input
          label="Department Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Growth & Marketing"
          required
          className="bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700"
        />

        {/* Description Field */}
        <div className="space-y-1.5">
          <label className="text-[13px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2 ml-1">
            <AlignLeft size={14} className="text-blue-500" />
            Description
          </label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="What does this team do?"
            rows="3"
            className="w-full border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-sm text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/50 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all resize-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
        </div>

        {/* Action Button */}
        <Button
          type="submit"
          disabled={isSubmitting || !name}
          className="w-full justify-center py-5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-blue-500/20 border-0 active:scale-95 transition-all mt-2"
        >
          {isSubmitting ? (
            <span className="flex items-center gap-2">
              <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Processing...
            </span>
          ) : (
            <span className="flex items-center gap-2 font-bold">
              <PlusCircle size={18} />
              Add Department
            </span>
          )}
        </Button>

        {/* Contextual Helper */}
        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100/50 dark:border-indigo-900/30">
          <Sparkles className="text-indigo-500 shrink-0 mt-0.5" size={12} />
          <p className="text-[11px] text-indigo-700/80 dark:text-indigo-400/80 leading-snug">
            Created departments are visible to your whole team. You can manage specific job roles inside.
          </p>
        </div>
      </form>
    </motion.div>
  );
}