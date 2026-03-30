import React, { useEffect, useState } from "react";
import api from "../services/api";
import "./InvoiceList.css";
import { useNavigate } from "react-router-dom";

const InvoiceList = () => {
  const [invoices, setInvoices] = useState([]);
  const navigate = useNavigate();

  const fetchInvoices = async () => {
    try {
      const res = await api.get("/invoices");
      setInvoices(res.data);
    } catch (err) {
      console.error(err);
      alert("Error fetching invoices");
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  const softDelete = async (id) => {
    await api.delete(`/invoices/${id}`);
    fetchInvoices();
  };

  const hardDelete = async (id) => {
    await api.delete(`/invoices/${id}/hard`);
    fetchInvoices();
  };

  const editInvoice = (id) => {
    navigate(`/create?id=${id}`);
  };

  const downloadPDF = async (id) => {
    const res = await api.get(`/invoices/${id}/pdf`, {
      responseType: "blob",
    });

    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "invoice.pdf");
    document.body.appendChild(link);
    link.click();
  };

  return (
    <div className="invoice-list-container">
      <h2>Invoice List</h2>

      <table className="invoice-table">
        <thead>
          <tr>
            <th>INVOICE NO</th>
            <th>CUSTOMER NAME</th>
            <th>MOBILE</th>
            <th>GRAND TOTAL</th>
            <th>DATE</th>
            <th>ACTIONS</th>
          </tr>
        </thead>

        <tbody>
          {invoices.map((inv) => (
            <tr key={inv.id}>
              {/* INVOICE NO */}
              <td className="inv-no">{inv.invoiceNo}</td>

              {/* CUSTOMER NAME */}
              <td>{inv.customerName}</td>

              {/* MOBILE */}
              <td>{inv.mobile}</td>

              {/* GRAND TOTAL */}
              <td>₹ {inv.grandTotal}</td>

              {/* DATE */}
              <td>
                {inv.createdAt
                  ? new Date(inv.createdAt).toLocaleDateString()
                  : "N/A"}
              </td>

              {/* ACTIONS */}
              <td>
                <button
                  className="edit-btn"
                  onClick={() => editInvoice(inv.id)}
                >
                  Edit
                </button>

                <button
                  className="pdf-btn"
                  onClick={() => downloadPDF(inv.id)}
                >
                  PDF
                </button>

                <button
                  className="soft-btn"
                  onClick={() => softDelete(inv.id)}
                >
                  Soft Delete
                </button>

                <button
                  className="hard-btn"
                  onClick={() => hardDelete(inv.id)}
                >
                  Hard Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default InvoiceList;

// import React, { useEffect, useState } from "react";
// import api from "../services/api";
// import "./InvoiceList.css";
// import { useNavigate } from "react-router-dom";

// const InvoiceList = () => {
//   const [invoices, setInvoices] = useState([]);
//   const navigate = useNavigate();

//   const fetchInvoices = async () => {
//     try {
//       const res = await api.get("/invoices");
//       setInvoices(res.data);
//     } catch (err) {
//       console.error(err);
//       alert("Error fetching invoices");
//     }
//   };

//   useEffect(() => {
//     fetchInvoices();
//   }, []);

//   const softDelete = async (id) => {
//     await api.delete(`/invoices/${id}`);
//     fetchInvoices();
//   };

//   const hardDelete = async (id) => {
//     await api.delete(`/invoices/${id}/hard`);
//     fetchInvoices();
//   };

//   // ✅ Correct Edit navigation
//   const editInvoice = (id) => {
//     navigate(`/create?id=${id}`);
//   };

//   // ✅ PDF download
//   const downloadPDF = async (id) => {
//     const res = await api.get(`/invoices/${id}/pdf`, {
//       responseType: "blob",
//     });

//     const url = window.URL.createObjectURL(new Blob([res.data]));
//     const link = document.createElement("a");
//     link.href = url;
//     link.setAttribute("download", "invoice.pdf");
//     document.body.appendChild(link);
//     link.click();
//   };

//   return (
//     <div className="invoice-list-container">
//       <h2>Invoice List</h2>

//       <table className="invoice-table">
//         <thead>
//           <tr>
//             <th>INVOICE NO</th>
//             <th>CUSTOMER NAME</th>
//             <th>MOBILE</th>
//             <th>GRAND TOTAL</th>
//             <th>DATE</th>
//             <th>ACTIONS</th>
//           </tr>
//         </thead>

//         <tbody>
//           {invoices.map((inv) => (
//             <tr key={inv.id}>
//               <td className="inv-no">{inv.invoiceNo}</td>
             
//               <td>{new Date(inv.createdAt).toLocaleDateString()}</td>
//               <td>{inv.customerName}</td>
//               <td>{inv.mobile}</td>
//               <td>₹ {inv.grandTotal}</td>

//               <td>
//                 <button
//                   className="edit-btn"
//                   onClick={() => editInvoice(inv.id)}
//                 >
//                   Edit
//                 </button>

//                 <button
//                   className="pdf-btn"
//                   onClick={() => downloadPDF(inv.id)}
//                 >
//                   PDF
//                 </button>

//                 <button
//                   className="soft-btn"
//                   onClick={() => softDelete(inv.id)}
//                 >
//                   Soft Delete
//                 </button>

//                 <button
//                   className="hard-btn"
//                   onClick={() => hardDelete(inv.id)}
//                 >
//                   Hard Delete
//                 </button>
//               </td>
//             </tr>
//           ))}
//         </tbody>
//       </table>
//     </div>
//   );
// };

// export default InvoiceList;

