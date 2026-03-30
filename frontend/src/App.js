
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import InvoiceLayout from "./pages/InvoiceLayout";
import InvoiceForm from "./pages/InvoiceForm";
import InvoiceList from "./pages/InvoiceList";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<InvoiceLayout />}>
          <Route index element={<Navigate to="create" />} />
          <Route path="create" element={<InvoiceForm />} />
          <Route path="list" element={<InvoiceList />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;





// import { BrowserRouter, Routes, Route } from "react-router-dom";
// import InvoiceForm from "./pages/InvoiceForm";
// import InvoiceList from "./pages/InvoiceList";
// import Navbar from "./components/Navbar";

// function App() {
//   return (
//     <BrowserRouter>
//       <Navbar />
//       <Routes>
//         <Route path="/create" element={<InvoiceForm />} />
//         <Route path="/list" element={<InvoiceList />} />
//       </Routes>
//     </BrowserRouter>
//   );
// }

// export default App;
