import { success, error } from '../../../utils/apiResponse.js';

export const postRunForecast = async (req, res) => {
  try {
    const {
      periods,
      revenue_growth_rate,
      cogs_pct,
      opex_growth_rate,
      collections_days,
      payment_days,
      baseYear
    } = req.body;

    // In a real scenario, we might fetch 'Base Year' data from the DB (e.g., last year's actuals).
    // For now, we will use a base assumption or the user provided baseYear reference to pick a starting point.
    // Assuming starting values (could be fetched from Reports module in future)
    let currentRevenue = 1250000; // Mock current actuals if not fetching from DB
    let currentOpex = 350000;
    let currentCash = 150000;

    const forecasts = [];
    let runningCash = currentCash;

    for (let i = 1; i <= periods; i++) {
      const year = (baseYear || new Date().getFullYear()) + i;

      // Calculate Income Statement Items
      const revenue = currentRevenue * (1 + Number(revenue_growth_rate));
      const cogs = revenue * Number(cogs_pct);
      const gross_profit = revenue - cogs;

      // Update Opex
      const opex = currentOpex * (1 + Number(opex_growth_rate));

      const net_income = gross_profit - opex;

      // Simplified Cash Flow Calculation
      // Cash from Ops ~= Net Income + Depreciation (ignored) - Delta Working Capital
      // Working Capital Delta estimation:
      // High level: AR increase = (Revenue / 365) * collections_days
      // AP increase = (COGS+Opex / 365) * payment_days
      // This is a simplified model.

      // We'll use a basic logic: Net Income is cash proxy + adjustment
      // Adjust for AR lag and AP lag vs previous year (ignored for simplicity of this deep dive tool)

      const cash_from_operations = net_income; // Simplified
      runningCash += cash_from_operations;

      forecasts.push({
        year,
        revenue: Math.round(revenue),
        cogs: Math.round(cogs),
        gross_profit: Math.round(gross_profit),
        opex: Math.round(opex),
        net_income: Math.round(net_income),
        cash_from_operations: Math.round(cash_from_operations),
        ending_cash: Math.round(runningCash)
      });

      // Set current for next iteration (compounding)
      currentRevenue = revenue;
      currentOpex = opex;
    }

    return success(res, 'Forecast generated successfully', { forecasts });
  } catch (err) {
    return error(res, err.message);
  }
};
