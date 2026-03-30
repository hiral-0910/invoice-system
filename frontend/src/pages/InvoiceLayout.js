import { Outlet, useNavigate } from "react-router-dom";
import "./InvoiceLayout.css";

const InvoiceLayout = () => {
  const navigate = useNavigate();

  return (
    <div>
      <div className="layout-header">
        <div className="nav-buttons">
          <button onClick={() => navigate("create")}>
            Create Invoice
          </button>

          <button onClick={() => navigate("list")}>
            Invoice List
          </button>
        </div>
      </div>

      <Outlet />
    </div>
  );
};

export default InvoiceLayout;

// import { Outlet, useNavigate } from "react-router-dom";
// import "./InvoiceLayout.css";
// const InvoiceLayout = () => {
//   const navigate = useNavigate();

//   return (
//     <div>
//       <div style={{ marginBottom: "20px" }}>
//         <button type="button" onClick={() => navigate("create")}>
//           Create Invoice
//         </button>

//         <button type="button" onClick={() => navigate("list")}>
//           Invoice List
//         </button>
//       </div>

//       <Outlet />
//     </div>
//   );
// };

// export default InvoiceLayout;

