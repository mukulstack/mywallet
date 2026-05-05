import { useEffect, useState } from 'react';
import API from '../services/api';
import Loader from '../components/Loader';
import { BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

const months = [
  { value: "01", label: "Jan" },
  { value: "02", label: "Feb" },
  { value: "03", label: "Mar" },
  { value: "04", label: "Apr" },
  { value: "05", label: "May" },
  { value: "06", label: "Jun" },
  { value: "07", label: "Jul" },
  { value: "08", label: "Aug" },
  { value: "09", label: "Sep" },
  { value: "10", label: "Oct" },
  { value: "11", label: "Nov" },
  { value: "12", label: "Dec" }
];

const getMonthLabel = (monthValue) => {
  const m = months.find(m => m.value === monthValue);
  return m ? m.label : '';
};


const years = Array.from({ length: 5 }, (_, i) =>
  new Date().getFullYear() - i
);

const getCurrentMonthYear = () => {
  const now = new Date();
  return {
    month: String(now.getMonth() + 1).padStart(2, '0'),
    year: now.getFullYear()
  };
};

function TransactionPage({ type }) {
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState('');
  const [editId, setEditId] = useState(null);
  const [total, setTotal] = useState(0);

  // Chart
  const [chartData, setChartData] = useState([]);

  // Selected month chart
  const [selectedMonth, setSelectedMonth] = useState('');
  const [selectedYear, setSelectedYear] = useState('');

  // Comparison
  const [month1, setMonth1] = useState('');
  const [year1, setYear1] = useState('');
  const [month2, setMonth2] = useState('');
  const [year2, setYear2] = useState('');
  const [compareData, setCompareData] = useState([]);
  const [filter, setFilter] = useState('recent');
  const [filteredTransactions, setFilteredTransactions] = useState([]);

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // date range
  const applyDateRange = () => {
    if (!startDate || !endDate) {
      alert("Select both dates");
      return;
    }

    const filtered = transactions.filter(t => {
      const d = new Date(t.date);
      return (
        d >= new Date(startDate) &&
        d <= new Date(endDate)
      );
    });

    setFilteredTransactions(filtered);
  };

  // csv function 
  const downloadCSV = () => {
    if (filteredTransactions.length === 0) {
      alert("No data to export");
      return;
    }

    const headers = ["Type", "Category", "Amount", "Date"];

    const rows = filteredTransactions.map(t => [
      t.type,
      t.category,
      t.amount,
      new Date(t.date).toLocaleDateString()
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers, ...rows]
        .map(e => e.join(","))
        .join("\n");

    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", `${type}_transactions.csv`);
    document.body.appendChild(link);
    link.click();
  };

  // filter logic
  const applyFilter = (data, type) => {
    const now = new Date();

    let filtered = [];

    if (type === 'recent') {
      filtered = data.slice(0, 5); // latest 5
    }

    if (type === '7days') {
      filtered = data.filter(t => {
        const d = new Date(t.date);
        return (now - d) / (1000 * 60 * 60 * 24) <= 7;
      });
    }

    if (type === 'month') {
      filtered = data.filter(t => {
        const d = new Date(t.date);
        return (
          d.getMonth() === now.getMonth() &&
          d.getFullYear() === now.getFullYear()
        );
      });
    }

    if (type === 'lastMonth') {
      const prev = new Date(now);
      prev.setMonth(prev.getMonth() - 1);

      filtered = data.filter(t => {
        const d = new Date(t.date);
        return (
          d.getMonth() === prev.getMonth() &&
          d.getFullYear() === prev.getFullYear()
        );
      });
    }

    if (type === 'all') {
      filtered = data;
    }

    setFilteredTransactions(filtered);
  };

  // Recurring
  const [isRecurring, setIsRecurring] = useState(false);
  const [frequency, setFrequency] = useState('monthly');

  // Form (no type here anymore)
  const [form, setForm] = useState({
    category: '',
    amount: '',
    date: ''
  });

  // =========================
  // DATA FETCH
  // =========================
  const fetchData = async () => {
    setLoading(true);

    const res = await API.get(`/transactions?type=${type}`);
    setTransactions(res.data);

    let sum = 0;
    res.data.forEach(t => sum += t.amount);
    setTotal(sum);

    // current month chart
    const now = new Date();
    const currentMonthData = res.data.filter(t => {
      const d = new Date(t.date);
      return (
        d.getMonth() === now.getMonth() &&
        d.getFullYear() === now.getFullYear()
      );
    });
    setTransactions(res.data);

    // default filter
    applyFilter(res.data, 'recent');
    buildChartData(currentMonthData);

    setLoading(false);
  };

  const fetchCategories = async () => {
    const res = await API.get('/categories');
    setCategories(res.data);
  };

  useEffect(() => {
    const init = async () => {

      const now = new Date();

      const currentMonth = String(now.getMonth() + 1).padStart(2, '0');
      const currentYear = now.getFullYear();

      const prevDate = new Date(now);
      prevDate.setMonth(prevDate.getMonth() - 1);

      const prevMonth = String(prevDate.getMonth() + 1).padStart(2, '0');
      const prevYear = prevDate.getFullYear();

      // set defaults
      setMonth1(currentMonth);
      setYear1(currentYear);

      setMonth2(prevMonth);
      setYear2(prevYear);

      fetchCategories();

      const res = await API.get(`/transactions?type=${type}`);
      setTransactions(res.data);

      let sum = 0;
      res.data.forEach(t => sum += t.amount);
      setTotal(sum);

      const { month, year } = getCurrentMonthYear();
      setSelectedMonth(month);
      setSelectedYear(year);

      const filtered = res.data.filter(t => {
        const d = new Date(t.date);
        return (
          d.getMonth() === Number(month) - 1 &&
          d.getFullYear() === Number(year)
        );
      });

      buildChartData(filtered);

      setLoading(false);
    };

    setLoading(true);
    init();
  }, [type]);

  // =========================
  // CHART BUILDERS
  // =========================
  const buildChartData = (transactions) => {
    const map = {};

    transactions.forEach(t => {
      if (!map[t.category]) map[t.category] = 0;
      map[t.category] += t.amount;
    });

    const result = Object.keys(map).map(key => ({
      category: key,
      amount: map[key]
    }));

    setChartData(result);
  };

  const buildComparisonData = (data1, data2) => {
    const map = {};

    data1.forEach(t => {
      if (!map[t.category]) {
        map[t.category] = { category: t.category, m1: 0, m2: 0 };
      }
      map[t.category].m1 += t.amount;
    });

    data2.forEach(t => {
      if (!map[t.category]) {
        map[t.category] = { category: t.category, m1: 0, m2: 0 };
      }
      map[t.category].m2 += t.amount;
    });

    setCompareData(Object.values(map));
  };

  // =========================
  // MONTH FILTER
  // =========================
  const loadSelectedMonth = async () => {
    if (!selectedMonth || !selectedYear) {
      alert("Select month and year");
      return;
    }

    const res = await API.get(`/transactions?type=${type}`);

    const filtered = res.data.filter(t => {
      const d = new Date(t.date);
      return (
        d.getMonth() === Number(selectedMonth) - 1 &&
        d.getFullYear() === Number(selectedYear)
      );
    });

    buildChartData(filtered);
  };

  // =========================
  // COMPARISON
  // =========================
  const loadComparison = async () => {
    if (!month1 || !year1 || !month2 || !year2) {
      alert("Select both months and years");
      return;
    }

    const res = await API.get(`/transactions?type=${type}`);

    const m1 = Number(month1);
    const y1 = Number(year1);
    const m2 = Number(month2);
    const y2 = Number(year2);

    const data1 = res.data.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === m1 - 1 && d.getFullYear() === y1;
    });

    const data2 = res.data.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === m2 - 1 && d.getFullYear() === y2;
    });

    buildComparisonData(data1, data2);
  };

  // =========================
  // FORM ACTIONS
  // =========================
  const handleSubmit = async () => {
    if (!form.category || !form.amount || !form.date) return;

    if (editId) {
      await API.put(`/transactions/${editId}`, {
        ...form,
        type
      });
      setEditId(null);
    } else if (isRecurring) {
      await API.post('/recurring', {
        type,
        category: form.category,
        amount: Number(form.amount),
        frequency,
        startDate: form.date
      });
    } else {
      await API.post('/transactions', {
        type,
        category: form.category,
        amount: Number(form.amount),
        date: form.date
      });
    }

    setForm({ category: '', amount: '', date: '' });
    setIsRecurring(false);

    fetchData();
  };

  const handleEdit = (t) => {
    setForm({
      category: t.category,
      amount: t.amount,
      date: t.date.split('T')[0]
    });
    setEditId(t._id);
  };

  const deleteTransaction = async (id) => {
    await API.delete(`/transactions/${id}`);
    fetchData();
  };

  const addCategory = async () => {
    if (!newCategory) return;

    await API.post('/categories', {
      name: newCategory,
      type
    });

    setNewCategory('');
    fetchCategories();
  };

  if (loading) return <Loader />;

  return (
    <div className="space-y-8 pb-12">

      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight capitalize">{type}</h2>
          <p className="text-gray-500 mt-1">Track and manage your {type} transactions.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* LEFT/MAIN COLUMN */}
        <div className="lg:col-span-2 space-y-8">

          {/* SUMMARY */}
          <div className={`bg-gradient-to-br from-white to-gray-50 border border-gray-200 border-t-4 p-8 rounded-xl shadow-md ${type === 'income' ? 'border-t-green-500' : 'border-t-red-500'} relative overflow-hidden`}>
            <div className={`absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 rounded-full opacity-50 blur-3xl ${type === 'income' ? 'bg-green-100' : 'bg-red-100'}`} />
            <div className="relative z-10">
              <h3 className="text-gray-500 font-semibold uppercase tracking-wider text-sm mb-2">Total {type} This Month</h3>
              <p className={`text-5xl font-black ${type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                ₹{total}
              </p>
            </div>
          </div>

          {/* ADD / EDIT FORM */}
          <div className="bg-white border border-gray-200 p-8 rounded-xl shadow-md relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-gray-300 to-gray-400" />
            <h3 className="font-bold text-gray-900 text-xl mb-6">{editId ? `Edit ${type}` : `Add New ${type}`}</h3>

            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Category</label>
                  <select
                    className="w-full border border-gray-300 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 text-gray-900 font-medium transition-shadow"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    <option value="">Select Category</option>
                    {categories
                      .filter(c => c.type === type)
                      .map(c => (
                        <option key={c._id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Or Add New Category</label>
                  <div className="flex gap-2">
                    <input
                      className="flex-grow border border-gray-300 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                      placeholder="e.g., Freelance, Groceries"
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                    />
                    <button
                      onClick={addCategory}
                      className="bg-gray-800 hover:bg-gray-900 text-white px-5 rounded-xl font-semibold transition-colors shadow-sm"
                    >
                      Add
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Amount (₹)</label>
                  <input
                    type="number"
                    className="w-full border border-gray-300 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white font-medium text-gray-900"
                    placeholder="0.00"
                    value={form.amount}
                    onChange={(e) =>
                      setForm({ ...form, amount: Number(e.target.value) })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Date</label>
                  <input
                    type="date"
                    className="w-full border border-gray-300 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                  />
                </div>
              </div>

              {/* RECURRING */}
              {!editId && (
                <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-xl border border-gray-200">
                  <label className="flex items-center gap-3 text-gray-800 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      className="w-5 h-5 text-blue-600 bg-white border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                      checked={isRecurring}
                      onChange={(e) => setIsRecurring(e.target.checked)}
                    />
                    Make this a recurring transaction
                  </label>

                  {isRecurring && (
                    <select
                      className="border border-gray-300 p-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white ml-auto font-medium"
                      value={frequency}
                      onChange={(e) => setFrequency(e.target.value)}
                    >
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                      <option value="yearly">Yearly</option>
                    </select>
                  )}
                </div>
              )}

              <button
                onClick={handleSubmit}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-3.5 rounded-xl font-bold text-lg shadow-md hover:shadow-lg transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transform active:scale-[0.99]"
              >
                {editId ? "Update Transaction" : "Add Transaction"}
              </button>
            </div>
          </div>

          {/* TABLE FILTERS */}
          <div className="bg-white border border-gray-200 p-4 rounded-xl shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex gap-2 flex-wrap">
              {['recent', '7days', 'month', 'lastMonth', 'all'].map(f => (
                <button
                  key={f}
                  onClick={() => {
                    setFilter(f);
                    applyFilter(transactions, f);
                  }}
                  className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all ${filter === f ? 'bg-gray-900 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900'}`}
                >
                  {f === 'recent' ? 'Recent' : f === '7days' ? 'Last 7 Days' : f === 'month' ? 'This Month' : f === 'lastMonth' ? 'Last Month' : 'All'}
                </button>
              ))}
            </div>

            <button
              onClick={downloadCSV}
              className="flex items-center gap-2 text-sm font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 px-4 py-2 rounded-lg transition-colors border border-blue-100"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
              Export
            </button>
          </div>

          <div className="bg-white border border-gray-200 p-5 rounded-xl shadow-sm flex gap-4 flex-wrap items-center">
            <input
              type="date"
              className="border border-gray-300 p-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-gray-700"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
            <span className="text-gray-400 font-medium">to</span>
            <input
              type="date"
              className="border border-gray-300 p-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-gray-700"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
            <button
              onClick={applyDateRange}
              className="bg-gray-800 hover:bg-gray-900 text-white px-5 py-2.5 rounded-lg font-semibold transition-colors"
            >
              Filter Custom Range
            </button>
          </div>

          {/* TABLE */}
          <div className="bg-white border border-gray-200 rounded-xl shadow-md overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="p-5 font-bold text-gray-500 uppercase text-xs tracking-wider w-1/2">Category</th>
                  <th className="p-5 font-bold text-gray-500 uppercase text-xs tracking-wider w-1/4">Amount</th>
                  <th className="p-5 font-bold text-gray-500 uppercase text-xs tracking-wider w-1/4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredTransactions.map(t => (
                  <tr key={t._id} className="hover:bg-gray-50 transition-colors group">
                    <td className="p-5 text-gray-900 font-semibold flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${type === 'income' ? 'bg-green-500' : 'bg-red-500'}`} />
                      {t.category}
                    </td>
                    <td className="p-5 text-gray-700 font-bold">₹{t.amount}</td>
                    <td className="p-5 flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleEdit(t)}
                        className="text-amber-600 hover:text-amber-700 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded-lg font-medium text-sm transition-colors border border-amber-200"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteTransaction(t._id)}
                        className="text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg font-medium text-sm transition-colors border border-red-200"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredTransactions.length === 0 && (
                  <tr>
                    <td colSpan="3" className="p-12 text-center text-gray-400 font-medium">
                      <div className="flex flex-col items-center justify-center">
                        <svg className="w-12 h-12 mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                        No transactions found for this period.
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

        </div>

        {/* RIGHT COLUMN - CHARTS & INSIGHTS */}
        <div className="space-y-8">

          {/* MONTH FILTER */}
          <div className="bg-white border border-gray-200 p-6 rounded-xl shadow-md">
            <h3 className="font-bold text-gray-900 text-lg mb-4">View Specific Month</h3>
            <div className="flex flex-col gap-4">
              <select
                className="w-full border border-gray-300 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 font-medium"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
              >
                {months.map(m => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>

              <select
                className="w-full border border-gray-300 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 font-medium"
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
              >
                {years.map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>

              <button
                onClick={loadSelectedMonth}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-bold transition-colors shadow-sm"
              >
                Load Data
              </button>
            </div>
          </div>

          {/* MAIN CHART */}
          <div className="bg-white border border-gray-200 p-6 rounded-xl shadow-md flex flex-col items-center">
            <h3 className="w-full font-bold text-gray-900 text-lg mb-4">{type} Breakdown</h3>
            <div className="w-full overflow-x-auto flex justify-center">
              <BarChart width={300} height={250} data={chartData}>
                <XAxis dataKey="category" stroke="#9ca3af" tick={{ fontSize: 12 }} />
                <YAxis stroke="#9ca3af" tick={{ fontSize: 12 }} />
                <Tooltip cursor={{ fill: '#f3f4f6' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
                <Bar dataKey="amount" fill={type === 'income' ? '#10b981' : '#ef4444'} radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </div>
          </div>

          {/* COMPARISON CONTROLS */}
          <div className="bg-white border border-gray-200 p-6 rounded-xl shadow-md">
            <h3 className="font-bold text-gray-900 text-lg mb-4">Compare Months</h3>

            <div className="space-y-4">
              <div className="flex gap-2">
                <select className="w-1/2 border border-gray-300 p-2 rounded-lg bg-gray-50 text-sm" value={month1} onChange={(e) => setMonth1(e.target.value)}>
                  <option value="">Month 1</option>
                  {months.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                </select>
                <select className="w-1/2 border border-gray-300 p-2 rounded-lg bg-gray-50 text-sm" value={year1} onChange={(e) => setYear1(e.target.value)}>
                  <option value="">Year 1</option>
                  {years.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>

              <div className="flex justify-center">
                <span className="bg-gray-100 text-gray-500 text-xs font-bold px-3 py-1 rounded-full">VS</span>
              </div>

              <div className="flex gap-2">
                <select className="w-1/2 border border-gray-300 p-2 rounded-lg bg-gray-50 text-sm" value={month2} onChange={(e) => setMonth2(e.target.value)}>
                  <option value="">Month 2</option>
                  {months.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                </select>
                <select className="w-1/2 border border-gray-300 p-2 rounded-lg bg-gray-50 text-sm" value={year2} onChange={(e) => setYear2(e.target.value)}>
                  <option value="">Year 2</option>
                  {years.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>

              <button onClick={loadComparison} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-lg font-bold transition-colors shadow-sm mt-2">
                Compare Now
              </button>
            </div>
          </div>

          {/* COMPARISON CHART */}
          {compareData.length > 0 && (
            <div className="bg-white border border-gray-200 p-6 rounded-xl shadow-md flex flex-col items-center">
              <h3 className="w-full font-bold text-gray-900 text-lg mb-2">Comparison Result</h3>
              <p className="w-full text-xs mb-4 text-gray-500 font-medium">
                <span className="text-blue-500">■</span> {getMonthLabel(month1)} {year1} &nbsp;|&nbsp;
                <span className="text-indigo-500">■</span> {getMonthLabel(month2)} {year2}
              </p>

              <div className="w-full overflow-x-auto flex justify-center">
                <BarChart width={300} height={250} data={compareData}>
                  <XAxis dataKey="category" stroke="#9ca3af" tick={{ fontSize: 10 }} />
                  <YAxis stroke="#9ca3af" tick={{ fontSize: 10 }} />
                  <Tooltip cursor={{ fill: '#f3f4f6' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
                  <Bar dataKey="m1" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={20} />
                  <Bar dataKey="m2" fill="#4f46e5" radius={[4, 4, 0, 0]} maxBarSize={20} />
                </BarChart>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default TransactionPage;