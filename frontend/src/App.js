import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Budget from './pages/Budget';
import TransactionPage from './pages/TransactionPage';

import PrivateRoute from './utils/PrivateRoute';
import ProtectedLayout from './components/ProtectedLayout';

function App() {
  return (
    <Router>
      <Routes>

        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <ProtectedLayout>
                <Dashboard />
              </ProtectedLayout>
            </PrivateRoute>
          }
        />

        <Route path="/income" element={
          <PrivateRoute>
            <ProtectedLayout>
              <TransactionPage type="income" />
            </ProtectedLayout>
          </PrivateRoute>
        } />

        <Route path="/expenses" element={
          <PrivateRoute>
            <ProtectedLayout>
              <TransactionPage type="expense" />
            </ProtectedLayout>
          </PrivateRoute>
        } />

        <Route
          path="/budget"
          element={
            <PrivateRoute>
              <ProtectedLayout>
                <Budget />
              </ProtectedLayout>
            </PrivateRoute>
          }
        />

      </Routes>
    </Router>
  );
}

export default App;