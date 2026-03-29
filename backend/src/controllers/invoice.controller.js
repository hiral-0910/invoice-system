const { Invoice, Customer, Product } = require("../models");

exports.createInvoice = async (req, res) => {
  const t = await Invoice.sequelize.transaction();
  let invoice; //  declare outside

  try {
    const { customer, items } = req.body;

    if (!customer || !items || items.length === 0) {
      return res.status(400).json({ error: "Missing required data" });
    }

    const { name, address, mobile, gstNumber } = customer;

    // 1️⃣ Find or create customer
    let existingCustomer = await Customer.findOne({ where: { mobile } });

    if (!existingCustomer) {
      existingCustomer = await Customer.create(
        { name, address, mobile, gstNumber: gstNumber || null },
        { transaction: t }
      );
    } else {
      await existingCustomer.update(
        { name, address, gstNumber: gstNumber || existingCustomer.gstNumber },
        { transaction: t }
      );
    }

    // 2️⃣ Generate invoice number
    const invoiceNo = "INV-" + Date.now();

    // 3️⃣ Create invoice
    invoice = await Invoice.create(
      {
        customerId: existingCustomer.id,
        invoiceNo,
        Totalprice: 0,
      },
      { transaction: t }
    );

    // 4️⃣ Create products
    for (let item of items) {
      await Product.create(
        {
          invoiceId: invoice.id,
          Product: item.Product,
          Rate: item.Rate,
          quantity: item.quantity,
          gstSlab: item.gstSlab,
        },
        { transaction: t }
      );
    }

    // 5️⃣ Calculate total from DB values (hooks)
    const allProducts = await Product.findAll({
      where: { invoiceId: invoice.id },
      transaction: t,
    });

    const grandTotal = allProducts.reduce(
      (sum, p) => sum + parseFloat(p.totalWithGST),
      0
    );

    await invoice.update(
      { Totalprice: grandTotal.toFixed(2) },
      { transaction: t }
    );

    // ✅ Commit ONLY after all DB work
    await t.commit();
  } catch (error) {
    await t.rollback();
    return res.status(500).json({ error: error.message });
  }

  // ✅ OUTSIDE transaction (no rollback risk)
  const fullInvoice = await Invoice.findByPk(invoice.id, {
    include: [
      { model: Customer, as: "Customer" },
      { model: Product, as: "products" },
    ],
  });

  res.status(201).json({
    success: true,
    message: "Invoice created successfully",
    data: fullInvoice,
  });
};



exports.getInvoices = async (req, res) => {
  try {
   

    const invoices = await Invoice.findAll({
      include: [
        { model: Customer, as: "Customer" },
        { model: Product, as: "products" },
      ],
      order: [["createdAt", "DESC"]],
    });

    const formatted = invoices.map((inv) => {
      const products = inv.products || [];   // ✅ safety

      const grandTotal = products.reduce(
        (sum, p) => sum + parseFloat(p.totalWithGST || 0),
        0
      );

      return {
        id: inv.id,
        invoiceNo: inv.invoiceNo,
        createdAt: inv.createdAt,
        customerName: inv.Customer?.name || "N/A",  // ✅ safety
        mobile: inv.Customer?.mobile || "N/A",      // ✅ safety
        grandTotal: grandTotal.toFixed(2),
      };
    });

    res.status(200).json(formatted);
  } catch (error) {
    
    console.error("GET INVOICES ERROR:", error); // 👈 you will see error now if any
    res.status(500).json({ error: error.message });
  }
};



// exports.getInvoices = async (req, res) => {
//   try {
//     const invoices = await Invoice.findAll({
//       include: [
//         { model: Customer, as: "Customer" },
//         { model: Product, as: "products" },
//       ],
//       order: [["createdAt", "DESC"]],
//     });

//     const formatted = invoices.map((inv) => {
//       const grandTotal = inv.products.reduce(
//         (sum, p) => sum + parseFloat(p.totalWithGST),
//         0
//       );

//       return {
//         id: inv.id,
//         invoiceNo: inv.invoiceNo,
//         createdAt: inv.createdAt,
//         customerName: inv.Customer.name,
//         mobile: inv.Customer.mobile,
//         grandTotal: grandTotal.toFixed(2),
//       };
//     });

//     res.status(200).json(formatted); // ✅ SEND THIS
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };



exports.getInvoiceById = async (req, res) => {
  try {
    const { id } = req.params;

    const invoice = await Invoice.findByPk(id, {
      include: [
        { model: Customer, as: "Customer" },
        { model: Product, as: "products" },
      ],
    });

    if (!invoice) {
      return res.status(404).json({ error: "Invoice not found" });
    }

    const formatted = {
      id: invoice.id,
      invoiceNo: invoice.invoiceNo,
      customer: {
        name: invoice.Customer.name,
        mobile: invoice.Customer.mobile,
        gstNumber: invoice.Customer.gstNumber,
        address: invoice.Customer.address,
      },
      items: invoice.products.map((p) => ({
        Product: p.Product,
        Rate: parseFloat(p.Rate),
        quantity: p.quantity,
        gstSlab: p.gstSlab,
      })),
    };

    res.status(200).json(formatted);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
//pdf
const PDFDocument = require("pdfkit");

exports.generatePDF = async (req, res) => {
  try {
    const { id } = req.params;

    const invoice = await Invoice.findByPk(id, {
      include: [
        { model: Customer, as: "Customer" },
        { model: Product, as: "products" },
      ],
    });

    if (!invoice) {
      return res.status(404).json({ error: "Invoice not found" });
    }

    const doc = new PDFDocument();
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=invoice-${invoice.invoiceNo}.pdf`
    );

    doc.pipe(res);

    // Header
    doc.fontSize(20).text("Invoice", { align: "center" });
    doc.moveDown();

    // Customer
    doc.fontSize(12).text(`Invoice No: ${invoice.invoiceNo}`);
    doc.text(`Customer: ${invoice.Customer.name}`);
    doc.text(`Mobile: ${invoice.Customer.mobile}`);
    doc.text(`Address: ${invoice.Customer.address}`);
    doc.moveDown();

    // Products
    invoice.products.forEach((p, i) => {
      doc.text(
        `${i + 1}. ${p.Product} | Rate: ${p.Rate} | Qty: ${p.quantity} | GST: ${p.gstSlab}% | Total: ${p.totalWithGST}`
      );
    });

    doc.moveDown();
    doc.fontSize(14).text(`Grand Total: ₹ ${invoice.Totalprice}`);

    doc.end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};



//  UPDATE INVOICE
exports.updateInvoice = async (req, res) => {
  const t = await Invoice.sequelize.transaction();

  try {
    const { id } = req.params;
    const { customer, items } = req.body;

    // 1️⃣ Find invoice
    const invoice = await Invoice.findByPk(id, {
      include: [{ model: Product,
                   as: "products" }],
      transaction: t,
    });

    if (!invoice) {
      await t.rollback();
      return res.status(404).json({ error: "Invoice not found" });
    }

    // 2️⃣ Update customer details
    const existingCustomer = await Customer.findByPk(invoice.customerId, {
      transaction: t,
    });

    if (existingCustomer) {
      await existingCustomer.update(
        {
          name: customer.name,
          address: customer.address,
          gstNumber: customer.gstNumber || existingCustomer.gstNumber,
        },
        { transaction: t }
      );
    }

    // 3️⃣ Delete old products (VERY IMPORTANT)
    await Product.destroy({
      where: { invoiceId: id },
      force: true, // hard delete old items
      transaction: t,
    });

    // 4️⃣ Create new products
    const createdProducts = [];
    for (const item of items) {
      const product = await Product.create(
        {
          invoiceId: id,
          Product: item.Product,
          Rate: parseFloat(item.Rate),
          quantity: parseFloat(item.quantity),
          gstSlab: parseFloat(item.gstSlab),
        },
        { transaction: t }
      );

      createdProducts.push(product);
    }

    // 5️⃣ Recalculate grand total (hooks already calculated totalWithGST)
    const grandTotal = createdProducts.reduce(
      (sum, p) => sum + parseFloat(p.totalWithGST),
      0
    );

    await invoice.update(
      { Totalprice: grandTotal.toFixed(2) },
      { transaction: t }
    );

    // 6️⃣ Commit
    await t.commit();

    // 7️⃣ Fetch updated invoice with relations
    const updatedInvoice = await Invoice.findByPk(id, {
      include: [
        { model: Customer, as: "Customer" },
        { model: Product, as: "products" },
      ],
    });

    res.status(200).json({
      success: true,
      message: "Invoice updated successfully",
      data: updatedInvoice,
    });
  } catch (error) {
    await t.rollback();
    res.status(500).json({ error: error.message });
  }
};



//DELETE INVOICE
exports.softdeleteInvoice = async (req, res) => {
  try {
    const { id } = req.params;

    const invoice = await Invoice.findByPk(id);
    if (!invoice) {
      return res.status(404).json({ error: "Invoice not found" });
    }

    await invoice.destroy();

     res.json({
        success: true,
        message: 'Invoice soft deleted successfully (can be restored)',
        data: {
            id: invoice.id,
            invoiceNo: invoice.invoiceNo,
            deletedAt: new Date(),
        },
     });
    }catch(error){
      res.status(500).json({error:error.message});
    }
  };
  //hard delete
  exports.harddeleteInvoice=async(req,res)=>{
    try{
      const {id}=req.params;

      const invoice = await Invoice.findByPk(id,{
        paranoid:false,
      });
      if (!invoice){
        return res.status(400).json({
          success:false,
          message:'Invoice not found',
        });
      }
      
    await invoice.destroy({force :true});
       
      const invoiceNo = invoice.invoiceNo;
      
      res.json({
        success: true,
        message: 'Invoice permanently deleted',
        data: {
            id: parseInt(id),
            invoiceNo,

      },
    });
  }catch(error){
      res.status(500).json({error:error.message});
    }
};

// @post restore invoice
exports.restoreInvoice=async(req,res)=>{
  try{
    const {id} =req.params;
    const invoice= await Invoice.findByPk(id,{
      paranoid:false,
  });
  if(!invoice)
    return res.status(400).json({
      success:false,
      message:'invoice not found',
    });
  


  if(!invoice.deletedAt){
    return res.status(400).json({
      success:false,
      message:'invoice not deleted',
    });
  }

  await invoice.restore();

  res.json({
      success:true,
      message:'invoice restored successfully',
      data: invoice,
  });
  }
  catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};




