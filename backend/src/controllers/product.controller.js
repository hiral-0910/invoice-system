const { Product, Invoice, Customer } = require("../models");

// ✅ CREATE PRODUCT
exports.createProduct = async (req, res) => {
  try {
    const { invoiceId, Product:productName, Rate, quantity, gstSlab } = req.body;

    if (!invoiceId || !Product || !Rate || !quantity || !gstSlab) {
      return res.status(400).json({ error: "All fields are required" });
    }

    // check invoice exists
    const invoice = await Invoice.findByPk(invoiceId);
    if (!invoice) {
      return res.status(404).json({ error: "Invoice not found" });
    }

    // calculate total
    
    const base = Rate * quantity;
    const gstAmount=(base * gstSlab)/100;
    const Total=base+gstAmount;


    const newProduct = await Product.create({
      invoiceId,
      Product:productName,
      Rate,
      quantity,
      Total,
      gstSlab,
    });

    const products =await Product.findAll({
      where:{invoiceId}
    });

    const invoiceTotal = products.reduce(
      (sum,item)=> sum +Number(item.Total),
      0
    );

    await Invoice.update(
      {Totalprice: invoiceTotal},
      {where : {id: invoiceId}}
    )

    res.status(201).json({
      message: "Product added successfully",
      data: newProduct,
      invoiceTotal
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ GET ALL PRODUCTS (with Invoice + Customer)
exports.getProducts = async (req, res) => {
  try {
    const products = await Product.findAll({
      include: [
        {
          model: Invoice,
          as: "invoices",
          include: [
            {
              model: Customer,
              as: "Customer",
            },
          ],
        },
      ],
    });

    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ GET PRODUCTS BY INVOICE ID
exports.getProductsByInvoice = async (req, res) => {
  try {
    const { invoiceId } = req.params;

    const products = await Product.findAll({
      where: { invoiceId },
    });

    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ UPDATE PRODUCT
exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByPk(id);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    // recalc total if rate or quantity changes
    if (req.body.Rate || req.body.quantity) {
      const rate = req.body.Rate ?? product.Rate;
      const qty = req.body.quantity ?? product.quantity;
      req.body.Total = rate * qty;
    }

    await product.update(req.body);

    res.status(200).json({
      message: "Product updated successfully",
      data: product,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ DELETE PRODUCT
exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByPk(id);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    await product.destroy();

    res.status(200).json({ message: "Product deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
