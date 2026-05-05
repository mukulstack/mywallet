import { useEffect, useState } from 'react';
import API from '../services/api';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import Loader from '../components/Loader';

function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState([]);
  const [summary, setSummary] = useState({
    income: 0,
    expense: 0,
    savings: 0
  });

  const [comparison, setComparison] = useState(null);

  const getMonthData = async (start, end) => {
    const res = await API.get(
      `/transactions?startDate=${start}&endDate=${end}`
    );
    return res.data;
  };

  const calculateTotals = (transactions) => {
    let income = 0, expense = 0;

    transactions.forEach(t => {
      if (t.type === 'income') income += t.amount;
      else expense += t.amount;
    });

    return {
      income,
      expense,
      savings: income - expense
    };
  };

  const getPercentChange = (current, previous) => {
    if (!previous) return 0;
    return (((current - previous) / previous) * 100).toFixed(1);
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);

      const res = await API.get('/transactions');
      const totals = calculateTotals(res.data);

      setSummary(totals);

      setData([
        { name: 'Income', value: totals.income },
        { name: 'Expense', value: totals.expense }
      ]);

      const now = new Date();

      const currentStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const currentEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

      const prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const prevEnd = new Date(now.getFullYear(), now.getMonth(), 0);

      const current = calculateTotals(await getMonthData(currentStart, currentEnd));
      const previous = calculateTotals(await getMonthData(prevStart, prevEnd));

      setComparison({ current, previous });

      setLoading(false);
    };

    fetchData();
  }, []);

  const downloadCSV = () => {
    window.open('http://localhost:5000/api/report/csv', '_blank');
  };

  const downloadPDF = () => {
    window.open('http://localhost:5000/api/report/pdf', '_blank');
  };

  if (loading) return <Loader />;

  return (
    <div className="space-y-8 pb-12">

      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Dashboard</h2>
          <p className="text-gray-500 mt-1">Here's your financial overview at a glance.</p>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-white to-gray-50 border border-gray-200 border-t-4 border-t-green-500 p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-green-100 rounded-lg">
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path></svg>
            </div>
            <h4 className="text-gray-600 font-semibold uppercase tracking-wider text-xs">Income</h4>
          </div>
          <p className="text-4xl font-black text-gray-900 mt-2">
            ₹{summary.income}
          </p>
        </div>

        <div className="bg-gradient-to-br from-white to-gray-50 border border-gray-200 border-t-4 border-t-red-500 p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-red-100 rounded-lg">
              <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 17h8m0 0v-8m0 8l-8-8-4 4-6-6"></path></svg>
            </div>
            <h4 className="text-gray-600 font-semibold uppercase tracking-wider text-xs">Expense</h4>
          </div>
          <p className="text-4xl font-black text-gray-900 mt-2">
            ₹{summary.expense}
          </p>
        </div>

        <div className="bg-gradient-to-br from-white to-gray-50 border border-gray-200 border-t-4 border-t-blue-500 p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-blue-100 opacity-50 blur-2xl" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-blue-100 rounded-lg">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              </div>
              <h4 className="text-gray-600 font-semibold uppercase tracking-wider text-xs">Savings</h4>
            </div>
            <p className="text-4xl font-black text-gray-900 mt-2">
              ₹{summary.savings}
            </p>
          </div>
        </div>
      </div>

      {/* CHARTS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-gray-200 p-6 rounded-xl shadow-md flex flex-col items-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 to-teal-500" />
          <h4 className="w-full text-gray-900 mb-6 font-bold text-lg">Spending Overview</h4>
          <PieChart width={300} height={300}>
            <Pie data={data} dataKey="value" cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} label>
              {data.map((entry, index) => (
                <Cell key={index} fill={index === 0 ? '#10b981' : '#ef4444'} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </div>

        <div className="bg-white border border-gray-200 p-6 rounded-xl shadow-md flex flex-col items-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 to-indigo-500" />
          <h4 className="w-full text-gray-900 mb-6 font-bold text-lg">Income vs Expense</h4>
          <BarChart width={300} height={300} data={data}>
            <XAxis dataKey="name" stroke="#9ca3af" tick={{ fill: '#6b7280', fontWeight: 500 }} />
            <YAxis stroke="#9ca3af" tick={{ fill: '#6b7280' }} />
            <Tooltip cursor={{ fill: '#f3f4f6' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
            <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={60}>
              {data.map((entry, index) => (
                <Cell key={index} fill={index === 0 ? '#10b981' : '#ef4444'} />
              ))}
            </Bar>
          </BarChart>
        </div>
      </div>

      {/* MONTHLY COMPARISON */}
      {comparison && (
        <div className="bg-white border border-gray-200 p-8 rounded-xl shadow-md relative overflow-hidden">
          <div className="absolute -right-20 -top-20 w-64 h-64 rounded-full bg-purple-50 opacity-50 blur-3xl" />
          <div className="relative z-10">
            <h3 className="text-gray-900 font-bold text-xl mb-6">Monthly Comparison</h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex flex-col items-center justify-center text-center">
                <span className="text-gray-500 font-semibold text-sm uppercase tracking-wider mb-2">Income</span>
                <span className="text-gray-900 font-black text-2xl">₹{comparison.current.income}</span>
                <span className={`text-sm font-bold mt-2 px-2.5 py-1 rounded-full ${getPercentChange(comparison.current.income, comparison.previous.income) >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {getPercentChange(comparison.current.income, comparison.previous.income)}%
                </span>
              </div>

              <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex flex-col items-center justify-center text-center">
                <span className="text-gray-500 font-semibold text-sm uppercase tracking-wider mb-2">Expense</span>
                <span className="text-gray-900 font-black text-2xl">₹{comparison.current.expense}</span>
                <span className={`text-sm font-bold mt-2 px-2.5 py-1 rounded-full ${getPercentChange(comparison.current.expense, comparison.previous.expense) <= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {getPercentChange(comparison.current.expense, comparison.previous.expense)}%
                </span>
              </div>

              <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex flex-col items-center justify-center text-center">
                <span className="text-gray-500 font-semibold text-sm uppercase tracking-wider mb-2">Savings</span>
                <span className="text-gray-900 font-black text-2xl">₹{comparison.current.savings}</span>
                <span className={`text-sm font-bold mt-2 px-2.5 py-1 rounded-full ${getPercentChange(comparison.current.savings, comparison.previous.savings) >= 0 ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'}`}>
                  {getPercentChange(comparison.current.savings, comparison.previous.savings)}%
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EXPORT BUTTONS */}
      <div className="flex gap-4 border-t border-gray-200 pt-8">
        <button
          onClick={downloadCSV}
          className="flex items-center gap-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-6 py-3 rounded-xl font-semibold shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-gray-200"
        >
          <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
          Export CSV
        </button>

        <button
          onClick={downloadPDF}
          className="flex items-center gap-2 bg-gradient-to-r from-gray-900 to-gray-800 hover:from-gray-800 hover:to-gray-700 text-white px-6 py-3 rounded-xl font-semibold shadow-md transition-all focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2"
        >
          <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
          Export PDF Report
        </button>
      </div>

    </div>
  );
}

export default Dashboard;