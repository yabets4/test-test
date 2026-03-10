import { Router } from "express";
import {
  getQuoteInfo,
  getAllLeads, getQuotes,
  getQuote,
  createQuote,
  updateQuote,
  deleteQuote,
  verifyQuoteMargin,
  exportQuotePDF,
} from "./quote.controller.js";
// import { uploadCrmAttachment } from "../../../middleware/multer.middleware.js";
import permission from "../../../middleware/permission.middleware.js";


const r = Router();

const canRead = permission(['quotes.read.all', 'quotes.read.own_only']);
const canCreate = permission('quotes.create');
const canUpdate = permission(['quotes.update.all', 'quotes.update.own_only']);
const canDelete = permission(['quotes.delete.all', 'quotes.delete.own_only']);

r.get("/info", canRead, getQuoteInfo);
r.get("/leads/", canRead, getAllLeads);
r.get("/", canRead, getQuotes);                  // GET all quotes
r.get("/:quoteId", canRead, getQuote);           // GET single quote
r.get("/:quoteId/export", canRead, exportQuotePDF);  // EXPORT PDF
r.post("/verify-margin", canRead, verifyQuoteMargin); // Real-time margin check

// Use `.any()` so multipart requests with multiple field names (attachments, item_files, etc.) are accepted
r.post("/", canCreate, createQuote);               // CREATE quote
r.put("/:quoteId", canUpdate, updateQuote);        // UPDATE quote
r.delete("/:quoteId", canDelete, deleteQuote);     // DELETE quote

// Quote attachments (Update)
// Quote item attachments (Removed per user request)
// r.post("/items/:quoteItemId/attachments", canUpdate, addQuoteItemAttachment);
// r.delete("/items/attachments/:attachmentId", canUpdate, deleteQuoteItemAttachment);


export default r;
