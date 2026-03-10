import { Router } from 'express';
import ExpenseController from './expense.controller.js';

const router = Router({ mergeParams: true }); // Need mergeParams to get :projectId from parent

router.post('/', ExpenseController.create);
router.get('/', ExpenseController.getAll);
router.get('/:id', ExpenseController.getById);
router.put('/:id', ExpenseController.update);
router.delete('/:id', ExpenseController.delete);

export default router;
