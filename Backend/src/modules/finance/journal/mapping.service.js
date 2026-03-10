import MappingModel from './mapping.model.js';
import { Parser } from 'expr-eval';

export const MappingService = {
  // payload may include amount or fields used by formula
  async apply(companyId, eventType, payload = {}, client = null) {
    const mapping = await MappingModel.findByEvent(companyId, eventType, client);
    if (!mapping) return null;

    // support fixed amount provided in payload.amount or mapping.amount_formula
    let amount = null;
    if (typeof payload.amount === 'number') amount = payload.amount;
    else if (mapping.amount_formula) {
      amount = this.evaluateFormula(mapping, payload);
    }

    if (amount == null) {
      // no amount -> cannot generate lines
      return null;
    }

    const lines = [
      { account_id: mapping.debit_account_id, description: mapping.description_template || null, debit: amount, credit: 0 },
      { account_id: mapping.credit_account_id, description: mapping.description_template || null, debit: 0, credit: amount },
    ];

    return lines;
  },

  evaluateFormula(mapping, payload) {
    // SAFE EVALUATOR: Uses expr-eval to safely evaluate math expressions
    try {
      if (!mapping.amount_formula) return null;

      const parser = new Parser();
      // Provide payload as variables (e.g. amount token)
      const exprParams = {
        amount: Number(payload.amount || 0)
      };

      const result = parser.evaluate(mapping.amount_formula, exprParams);
      return Number(result);
    } catch (e) {
      console.warn('[MappingService] Formula evaluation failed:', mapping.amount_formula, e.message);
      return null;
    }
  }
};

export default MappingService;
