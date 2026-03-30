import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:3000/api",
});

export default API;



// import { BrowserRouter, Routes, Route } from "react-router-dom";
// import CreateInvoice from "./pages/CreateInvoice";
// import InvoiceList from "./pages/InvoiceList";
// import Navbar from "./components/Navbar";
// import "./App.css";

// function App() {
//   return (
//     <BrowserRouter>
//       <Navbar />
//       <Routes>
//         <Route path="/create" element={<CreateInvoice />} />
//         <Route path="/invoices" element={<InvoiceList />} />
//       </Routes>
//     </BrowserRouter>
//   );
// }

// export default App;
// import axios from "axios";

// export default axios.create({
//   baseURL: "http://localhost:3001/api", // your backend port
// });
