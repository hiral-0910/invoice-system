import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <div style={{ padding: 20 }}>
      <Link to="/create">
        <button>Create Invoice</button>
      </Link>

      <Link to="/list">
        <button style={{ marginLeft: 10 }}>Invoice List</button>
      </Link>
    </div>
  );
};

export default Navbar;
