import { Link, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

function Navbar() {
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center sticky top-0 z-50">
      {/* Logo */}
      <Link to="/dashboard" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
        <h3 className="text-xl font-bold tracking-tight text-gray-900">
          Wallet Track
        </h3>
      </Link>

      {/* Links */}
      <div className="flex gap-6 items-center text-gray-600 text-sm font-medium">
        <Link to="/dashboard" className="hover:text-gray-900 transition-colors">
          Dashboard
        </Link>

        <Link to="/income" className="hover:text-gray-900 transition-colors">
          Income
        </Link>

        <Link to="/expenses" className="hover:text-gray-900 transition-colors">
          Expenses
        </Link>

        <Link to="/budget" className="hover:text-gray-900 transition-colors">
          Budget
        </Link>

        <button
          onClick={handleLogout}
          className="ml-4 text-gray-500 hover:text-red-600 transition-colors focus:outline-none"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;