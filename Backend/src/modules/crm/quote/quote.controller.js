import QuoteService from './quote.service.js';
import { ok, badRequest, notFound } from '../../../utils/apiResponse.js';
import { getCompanyNameById } from '../../../middleware/services/company.service.js';
import { generateQuotePDF } from './quote.export.js';

export async function getQuoteInfo(req, res) {
  try {
    const { companyID } = req.auth;
    const info = await QuoteService.getInfo(companyID);
    return ok(res, info);
  } catch (error) {
    console.error('getQuoteInfo error:', error);
    return badRequest(res, error.message);
  }
}

export async function getAllLeads(req, res) {
  try {
    const { companyID } = req.auth;
    if (!companyID) return res.status(400).json({ error: 'Company ID is required' });

    const leads = await QuoteService.getAllLeads(companyID);
    return res.json({ success: true, data: leads });
  } catch (error) {
    console.error('Error fetching leads:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
}

// GET all quotes
export async function getQuotes(req, res) {
  try {
    const { companyID } = req.auth;
    const quotes = await QuoteService.list(companyID);
    console.log(quotes);

    return ok(res, quotes);
  } catch (error) {
    console.log(error);
    return badRequest(res, error.message);
  }
}

// GET single quote
export async function getQuote(req, res) {
  try {
    const { companyID } = req.auth;
    const { quoteId } = req.params;
    const quote = await QuoteService.get(companyID, quoteId);
    console.log(quote);
    if (!quote) return notFound(res, "Quote not found");
    return ok(res, quote);
  } catch (error) {
    console.log(error);
    return badRequest(res, error.message);
  }
}

// POST create quote
export async function createQuote(req, res) {
  try {
    const { companyID } = req.auth;
    // If multipart FormData sent `items` as a JSON string, parse it into an array
    if (req.body.items && typeof req.body.items === 'string') {
      try {
        req.body.items = JSON.parse(req.body.items);
      } catch (e) {
        console.warn('Failed to parse req.body.items JSON:', e && e.message ? e.message : e);
      }
    }

    const newQuote = await QuoteService.create(companyID, req.body);
    return ok(res, newQuote);
  } catch (error) {
    console.log(error);
    return badRequest(res, error.message);
  }
}

// PUT update quote
export async function updateQuote(req, res) {
  try {
    const { companyID } = req.auth;
    const { quoteId } = req.params;
    // If multipart FormData sent `items` as a JSON string, parse it into an array
    if (req.body.items && typeof req.body.items === 'string') {
      try {
        req.body.items = JSON.parse(req.body.items);
      } catch (e) {
        console.warn('Failed to parse req.body.items JSON:', e && e.message ? e.message : e);
      }
    }

    const updated = await QuoteService.update(companyID, quoteId, req.body);
    return ok(res, updated);
  } catch (error) {
    console.log(error);
    return badRequest(res, error.message);
  }
}

// DELETE quote
export async function deleteQuote(req, res) {
  try {
    const { companyID } = req.auth;
    const { quoteId } = req.params;
    await QuoteService.remove(companyID, quoteId);
    return ok(res, "Quote deleted");
  } catch (error) {
    return badRequest(res, error.message);
  }
}




// GET verify margin health for quote data (pre-save)
export async function verifyQuoteMargin(req, res) {
  try {
    const { companyID } = req.auth;
    const { PricingService } = await import('../../product/costing/pricing.service.js');

    // items should be parsed if coming as string
    if (req.body.items && typeof req.body.items === 'string') {
      req.body.items = JSON.parse(req.body.items);
    }

    const marginData = await PricingService.validateQuoteMargin(companyID, req.body);
    return ok(res, marginData);
  } catch (error) {
    console.error('verifyQuoteMargin error:', error);
    return badRequest(res, error.message);
  }
}

export async function exportQuotePDF(req, res) {
  try {
    const { companyID } = req.auth;
    const { quoteId } = req.params;

    const quote = await QuoteService.get(companyID, quoteId);
    if (!quote) return notFound(res, "Quote not found");

    const companyName = await getCompanyNameById(companyID);
    const pdfBuffer = await generateQuotePDF({ ...quote, company_name: companyName });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Quote_${quote.quote_id}.pdf`);
    return res.send(pdfBuffer);
  } catch (error) {
    console.error('exportQuotePDF error:', error);
    return badRequest(res, error.message);
  }
}
