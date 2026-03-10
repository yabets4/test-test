import ExpenseModel from './expense.model.js';
import { ProjectModel } from '../project/project.model.js';
import pool from '../../../loaders/db.loader.js';

const ExpenseController = {
    create: async (req, res) => {
        try {
            const company_id = req.user.company_id;
            const project_id = req.params.projectId;
            const data = req.body;

            const expense = await ExpenseModel.create(company_id, project_id, data);

            // Sync actuals to reflect new expense
            const client = await pool.connect();
            try {
                await ProjectModel.syncProjectActuals(client, company_id, project_id);
            } finally {
                client.release();
            }

            res.status(201).json({ success: true, message: 'Expense added successfully', data: expense });
        } catch (error) {
            console.error('Error adding expense:', error);
            res.status(500).json({ success: false, message: 'Server error', error: error.message });
        }
    },

    getAll: async (req, res) => {
        try {
            const company_id = req.user.company_id;
            const project_id = req.params.projectId;

            const expenses = await ExpenseModel.findAll(company_id, project_id);
            res.status(200).json({ success: true, count: expenses.length, data: expenses });
        } catch (error) {
            console.error('Error fetching expenses:', error);
            res.status(500).json({ success: false, message: 'Server error', error: error.message });
        }
    },

    getById: async (req, res) => {
        try {
            const company_id = req.user.company_id;
            const project_id = req.params.projectId;
            const expense_id = req.params.id;

            const expense = await ExpenseModel.findById(company_id, project_id, expense_id);
            if (!expense) {
                return res.status(404).json({ success: false, message: 'Expense not found' });
            }
            res.status(200).json({ success: true, data: expense });
        } catch (error) {
            console.error('Error fetching expense:', error);
            res.status(500).json({ success: false, message: 'Server error', error: error.message });
        }
    },

    update: async (req, res) => {
        try {
            const company_id = req.user.company_id;
            const project_id = req.params.projectId;
            const expense_id = req.params.id;
            const data = req.body;

            const updatedExpense = await ExpenseModel.update(company_id, project_id, expense_id, data);
            if (!updatedExpense) {
                return res.status(404).json({ success: false, message: 'Expense not found' });
            }

            // Sync actuals to reflect updated expense
            const client = await pool.connect();
            try {
                await ProjectModel.syncProjectActuals(client, company_id, project_id);
            } finally {
                client.release();
            }

            res.status(200).json({ success: true, message: 'Expense updated successfully', data: updatedExpense });
        } catch (error) {
            console.error('Error updating expense:', error);
            res.status(500).json({ success: false, message: 'Server error', error: error.message });
        }
    },

    delete: async (req, res) => {
        try {
            const company_id = req.user.company_id;
            const project_id = req.params.projectId;
            const expense_id = req.params.id;

            const success = await ExpenseModel.remove(company_id, project_id, expense_id);
            if (!success) {
                return res.status(404).json({ success: false, message: 'Expense not found' });
            }

            // Sync actuals to reflect removed expense
            const client = await pool.connect();
            try {
                await ProjectModel.syncProjectActuals(client, company_id, project_id);
            } finally {
                client.release();
            }

            res.status(200).json({ success: true, message: 'Expense deleted successfully' });
        } catch (error) {
            console.error('Error deleting expense:', error);
            res.status(500).json({ success: false, message: 'Server error', error: error.message });
        }
    }
};

export default ExpenseController;
