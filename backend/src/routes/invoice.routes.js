const express = require("express");
const router = express.Router();
const invoiceController = require("../controllers/invoice.controller");

router.post("/invoices", invoiceController.createInvoice);
router.post("/invoices/:id", invoiceController.restoreInvoice);
router.get("/invoices", invoiceController.getInvoices);
router.get("/invoices/:id", invoiceController.getInvoiceById);
router.get("/invoices/:id/pdf", invoiceController.generatePDF);
router.put("/invoices/:id", invoiceController.updateInvoice);
router.delete("/invoices/:id", invoiceController.softdeleteInvoice);
router.delete("/invoices/:id/hard", invoiceController.harddeleteInvoice);

module.exports = router;
