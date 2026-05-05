import { useEffect, useState } from 'react';
import API from '../services/api';
import Loader from '../components/Loader';

function Transactions() {
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState('');

  const [isRecurring, setIsRecurring] = useState(false);
  const [frequency, setFrequency] = useState('monthly');

  const [editId, setEditId] = useState(null);

  const [form, setForm] = useState({
    type: 'income',
    category: '',
    amount: '',
    date: ''
  });

  const fetchData = async () => {
    setLoading(true);
    const res = await API.get('/transactions');
    setTransactions(res.data);
    setLoading(false);
  };

  const fetchCategories = async () => {
    const res = await API.get('/categories');
    setCategories(res.data);
  };

  useEffect(() => {
    fetchData();
    fetchCategories();
  }, []);

  const handleSubmit = async () => {
    if (!form.category || !form.amount || !form.date) {
      alert("Please fill all fields");
      return;
    }

    if (editId) {
      await API.put(`/transactions/${editId}`, form);
      setEditId(null);
    } else if (isRecurring) {
      await API.post('/recurring', {
        ...form,
        frequency,
        startDate: form.date
      });
    } else {
      await API.post('/transactions', form);
    }

    setForm({
      type: 'income',
      category: '',
      amount: '',
      date: ''
    });

    setIsRecurring(false);
    fetchData();
  };

  const handleEdit = (t) => {
    setForm({
      type: t.type,
      category: t.category,
      amount: t.amount,
      date: t.date.split('T')[0]
    });

    setEditId(t._id);
    setIsRecurring(false);
  };

  const deleteTransaction = async (id) => {
    await API.delete(`/transactions/${id}`);
    fetchData();
  };

  const addCategory = async () => {
    if (!newCategory) return;

    await API.post('/categories', {
      name: newCategory,
      type: form.type
    });

    setNewCategory('');
    fetchCategories();
  };

  if (loading) return <Loader />;

  return (
    <div className="p-6 bg-gray-100 min-h-screen">

      <h2 className="text-2xl font-bold mb-6">Transactions</h2>

      {/* FORM */}
      <div className="bg-white p-4 rounded shadow mb-6 space-y-4">

        <div className="grid grid-cols-4 gap-4">

          <select
            className="border p-2 rounded"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
          >
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          <select
            className="border p-2 rounded"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            <option>Select Category</option>

            {categories
              .filter(c => c.type === form.type)
              .map(c => (
                <option key={c._id} value={c.name}>
                  {c.name}
                </option>
              ))}
          </select>

          <input
            className="border p-2 rounded"
            placeholder="New Category"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
          />

          <button
            onClick={addCategory}
            className="bg-gray-700 text-white px-3 rounded"
          >
            Add Category
          </button>

          <input
            type="number"
            className="border p-2 rounded"
            placeholder="Amount"
            value={form.amount}
            onChange={(e) =>
              setForm({ ...form, amount: Number(e.target.value) })
            }
          />

          <input
            type="date"
            className="border p-2 rounded"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
          />

          {!editId && (
            <>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isRecurring}
                  onChange={(e) => setIsRecurring(e.target.checked)}
                />
                Recurring
              </label>

              {isRecurring && (
                <select
                  className="border p-2 rounded"
                  onChange={(e) => setFrequency(e.target.value)}
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>
              )}
            </>
          )}

        </div>

        <button
          onClick={handleSubmit}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          {editId ? "Update" : "Add"}
        </button>
      </div>

      {/* TABLE */}
      <div className="bg-white p-4 rounded shadow">
        <table className="w-full">

          <thead>
            <tr className="text-left border-b">
              <th className="p-2">Type</th>
              <th className="p-2">Category</th>
              <th className="p-2">Amount</th>
              <th className="p-2">Actions</th>
            </tr>
          </thead>

          <tbody>
            {transactions.map(t => (
              <tr key={t._id} className="border-b">
                <td className="p-2">{t.type}</td>
                <td className="p-2">{t.category}</td>
                <td className="p-2">₹{t.amount}</td>

                <td className="p-2 flex gap-2">
                  <button
                    onClick={() => handleEdit(t)}
                    className="bg-yellow-400 px-2 py-1 rounded"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => deleteTransaction(t._id)}
                    className="bg-red-500 text-white px-2 py-1 rounded"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>

        </table>
      </div>

    </div>
  );
}

export default Transactions;