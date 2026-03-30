

import React, { useState } from "react";
import api from "../services/api";
import "./InvoiceForm.css";

const InvoiceForm = () => {
  const [isExistingCustomer, setIsExistingCustomer] = useState(false);

  // ✅ Customer Form
  const [form, setForm] = useState({
    invoiceNo: "",
    mobile: "",
    name: "",
    address: "",
    gstNumber: "",
  });

  // ✅ Products Array
  const [products, setProducts] = useState([
    { Product: "", Rate:"", quantity: "", gstSlab: 18 }
  ]);

  // ✅ Auto Fetch Customer
  const fetchCustomer = async (mobile) => {
    try {
      const res = await api.get(`/customers/by-mobile?mobile=${mobile}`);
      const c = res.data.data;

      setIsExistingCustomer(true);

      setForm((prev) => ({
        ...prev,
        name: c.name,
        address: c.address,
        gstNumber: c.gstNumber,
      }));
    } catch {
      setIsExistingCustomer(false);
      setForm((prev) => ({
        ...prev,
        name: "",
        address: "",
        gstNumber: "",
      }));
    }
  };

  // ✅ Product Handlers
  const addProduct = () => {
    setProducts([
      ...products,
      { Product: "", Rate: "", quantity: "", gstSlab: 18 }
    ]);
  };

  const removeProduct = (index) => {
    const updated = [...products];
    updated.splice(index, 1);
    setProducts(updated);
  };

  const handleProductChange = (index, field, value) => {
    const updated = [...products];
    updated[index][field] = value;
    setProducts(updated);
  };

  const rowTotal = (p) => {
    const total = p.Rate * p.quantity;
    const gst = total * (p.gstSlab / 100);
    return (total + gst).toFixed(2);
  };

  const grandTotal = () => {
    return products
      .reduce((sum, p) => sum + Number(rowTotal(p)), 0)
      .toFixed(2);
  };

  // ✅ Save Invoice
  const handleSave = async () => {
    try {
      if (!/^[0-9]{10}$/.test(form.mobile)) {
        alert("Enter valid 10 digit mobile number");
        return;
}


      await api.post("/invoices", {
        customer: {
          name: form.name,
          address: form.address,
          mobile: form.mobile,
          gstNumber: form.gstNumber,
        },
        items: products.map((p) => ({
          Product: p.Product,
          Rate: Number(p.Rate),
          quantity: Number(p.quantity),
          gstSlab: Number(p.gstSlab),
        })),
      });

      alert("Invoice Created Successfully");
    } catch (err) {
      alert(err.response?.data?.error || "Error");
    }
  };

  return (
  <div className="invoice-container">
    <h2>Invoice Form</h2>

    {/* Top Row */}
    <div className="top-row">
      <div className="form-group">
        <label>Invoice Number</label>
        <input
          value={form.invoiceNo}
          onChange={(e) =>
            setForm({ ...form, invoiceNo: e.target.value })
          }
        />
      </div>

      <div className="form-group">
        <label>Customer Mobile</label>
        <input
          value={form.mobile}
          onChange={(e) => {
            setForm({ ...form, mobile: e.target.value });
            if (e.target.value.length === 10)
              fetchCustomer(e.target.value);
          }}
        />
      </div>
    </div>

    {/* ✅ WRAPPER ADDED HERE */}
    <div className="card-wrapper">
      {/* Customer Card */}
      <div className="card">
        <h3>Customer Details</h3>

        <input
          placeholder="Name"
          value={form.name}
          readOnly={isExistingCustomer}
          onChange={(e) =>
            setForm({ ...form, name: e.target.value })
          }
        />

        <input
          placeholder="Address"
          value={form.address}
          readOnly={isExistingCustomer}
          onChange={(e) =>
            setForm({ ...form, address: e.target.value })
          }
        />

        <input
          placeholder="GST Number"
          value={form.gstNumber}
          readOnly={isExistingCustomer}
          onChange={(e) =>
            setForm({ ...form, gstNumber: e.target.value })
          }
        />
      </div>

      {/* Product Card */}
      <div className="card">
        <h3>Product Details</h3>

        {products.map((p, i) => (
          <div key={i} className="product-row">
            <input
              placeholder="Product"
              value={p.Product}
              onChange={(e) =>
                handleProductChange(i, "Product", e.target.value)
              }
            />

            <input
              type="number"
              placeholder="Rate"
              value={p.Rate}
              onChange={(e) =>
                handleProductChange(i, "Rate", e.target.value)
              }
            />

            <input
              type="number"
              placeholder="Qty"
              value={p.quantity}
              onChange={(e) =>
                handleProductChange(i, "quantity", e.target.value)
              }
            />

            <select
              value={p.gstSlab}
              onChange={(e) =>
                handleProductChange(i, "gstSlab", e.target.value)
              }
            >
              <option value={5}>5%</option>
              <option value={12}>12%</option>
              <option value={18}>18%</option>
              <option value={28}>28%</option>
            </select>

            <span>₹ {rowTotal(p)}</span>

            {products.length > 1 && (
              <button onClick={() => removeProduct(i)}>
                Remove
              </button>
            )}
          </div>
        ))}

        <button onClick={addProduct}>+ Add Product</button>
      </div>
    </div>

    {/* Totals */}
    <div className="totals">
      <h3>Total: ₹ {grandTotal()}</h3>
    </div>

    <button className="save-btn" onClick={handleSave}>
      Save Invoice
    </button>
  </div>
);

};

export default InvoiceForm;


