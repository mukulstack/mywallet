// import API from '../services/api';
// import Loader from '../components/Loader';
// import { BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
// import { useState, useEffect } from 'react';

// const getCurrentMonth = () => {
//   const now = new Date();

//   const month = now.toLocaleString('default', { month: 'long' });
//   const year = now.getFullYear();

//   const value = now.toISOString().slice(0, 7);

//   return {
//     label: `${month} ${year}`,
//     value
//   };
// };

// function Budget() {
//   const { label: currentMonthLabel, value: currentMonth } = getCurrentMonth();

//   const [month] = useState(currentMonth);
//   const [manualAmount, setManualAmount] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [budget, setBudget] = useState(null);
//   const [spent, setSpent] = useState(0);
//   const [chartData, setChartData] = useState([]);
//   const [summary, setSummary] = useState('');
//   const [categoryData, setCategoryData] = useState([]);

//   const [aiSuggestions, setAiSuggestions] = useState(null);

//   const generateAISuggestions = async () => {
//   setLoading(true);

//   const res = await API.get('/budget/ai-suggestions');

//   setAiSuggestions(res.data);

//   setLoading(false);
// };

//   // ======================
//   // FETCH SPENDING + CATEGORY BREAKDOWN
//   // ======================
//   const fetchSpending = async (month) => {
//     const res = await API.get('/transactions');

//     const [year, m] = month.split('-');

//     const filtered = res.data.filter(t => {
//       const d = new Date(t.date);
//       return (
//         d.getMonth() === Number(m) - 1 &&
//         d.getFullYear() === Number(year) &&
//         t.type === 'expense'
//       );
//     });

//     let total = 0;
//     const map = {};

//     filtered.forEach(t => {
//       total += t.amount;

//       if (!map[t.category]) map[t.category] = 0;
//       map[t.category] += t.amount;
//     });

//     setSpent(total);

//     const categoryArr = Object.keys(map).map(key => ({
//       category: key,
//       amount: map[key]
//     }));

//     setCategoryData(categoryArr);

//     return total;
//   };

//   // ======================
//   // INITIAL LOAD
//   // ======================
//   useEffect(() => {
//     const init = async () => {
//       const { value: current } = getCurrentMonth();

//       setLoading(true);

//       try {
//         const budgetRes = await API.get(`/budget?month=${current}`);
//         const totalSpent = await fetchSpending(current);

//         if (budgetRes.data) {
//           setBudget(budgetRes.data);

//           setChartData([
//             { name: "Budget", value: budgetRes.data.budgetAmount },
//             { name: "Spent", value: totalSpent }
//           ]);
//         }

//       } catch {}

//       setLoading(false);
//     };

//     init();
//   }, []);

//   // ======================
//   // MANUAL BUDGET
//   // ======================
//   const setManualBudget = async () => {
//     if (!manualAmount) return alert("Enter budget");

//     setLoading(true);

//     const res = await API.post('/budget/manual', {
//       month,
//       amount: Number(manualAmount)
//     });

//     const totalSpent = await fetchSpending(month);

//     setBudget(res.data);

//     setChartData([
//       { name: "Budget", value: res.data.budgetAmount },
//       { name: "Spent", value: totalSpent }
//     ]);

//     setLoading(false);
//   };

//   // ======================
//   // AI BUDGET
//   // ======================
//   const generateAI = async () => {
//     setLoading(true);

//     const res = await API.post('/budget/ai', { month });

//     const totalSpent = await fetchSpending(month);

//     setBudget(res.data);

//     setChartData([
//       { name: "Budget", value: res.data.budgetAmount },
//       { name: "Spent", value: totalSpent }
//     ]);

//     setLoading(false);
//   };

//   // ======================
//   // AI SUMMARY
//   // ======================
//   const generateSummary = async () => {
//     setLoading(true);

//     const res = await API.get('/transactions');

//     const [year, m] = month.split('-');

//     const filtered = res.data.filter(t => {
//       const d = new Date(t.date);
//       return (
//         d.getMonth() === Number(m) - 1 &&
//         d.getFullYear() === Number(year)
//       );
//     });

//     const summaryRes = await API.post('/budget/summary', {
//       transactions: filtered
//     });

//     setSummary(summaryRes.data.summary);
//     setLoading(false);
//   };

//   if (loading) return <Loader />;

//   const remaining = budget ? budget.budgetAmount - spent : 0;
//   const percentage = budget ? Math.min((spent / budget.budgetAmount) * 100, 100) : 0;

//   const monthlySavings = budget ? remaining : 0;
//   const yearlySavings = monthlySavings * 12;

//   return (
//     <div className="p-6 bg-gray-100 min-h-screen">

//       <h2 className="text-2xl font-bold mb-6">Budget</h2>

//       {/* CURRENT MONTH */}
//       <div className="bg-white p-4 rounded shadow mb-6">
//         <h3 className="text-lg font-semibold">
//           Budget for {currentMonthLabel}
//         </h3>
//       </div>

//       <div className="bg-white p-4 rounded shadow mb-6">

//   <div className="flex justify-between items-center mb-3">
//     <h3 className="font-semibold">AI Budget Suggestions</h3>

//     <button
//       onClick={generateAISuggestions}
//       className="bg-indigo-500 text-white px-4 py-2 rounded"
//     >
//       Generate AI Budget
//     </button>
//   </div>

//   {aiSuggestions && (
//   <div className="space-y-3">

//     <div className="flex justify-between items-center">
//       <p>Conservative: ₹{aiSuggestions.conservative}</p>
//       <button
//         onClick={() => setManualAmount(aiSuggestions.conservative)}
//         className="bg-gray-200 px-2 py-1 rounded"
//       >
//         Apply
//       </button>
//     </div>

//     <div className="flex justify-between items-center">
//       <p>Balanced: ₹{aiSuggestions.balanced}</p>
//       <button
//         onClick={() => setManualAmount(aiSuggestions.balanced)}
//         className="bg-gray-200 px-2 py-1 rounded"
//       >
//         Apply
//       </button>
//     </div>

//     <div className="flex justify-between items-center">
//       <p>Flexible: ₹{aiSuggestions.flexible}</p>
//       <button
//         onClick={() => setManualAmount(aiSuggestions.flexible)}
//         className="bg-gray-200 px-2 py-1 rounded"
//       >
//         Apply
//       </button>
//     </div>

//     <p className="text-gray-600 mt-2">
//       {aiSuggestions.reason}
//     </p>

//   </div>
// )}

// </div>

//       {/* INPUT */}
//       <div className="bg-white p-4 rounded shadow mb-6 flex gap-4 flex-wrap">

//         <input
//           type="number"
//           placeholder="Budget Amount"
//           className="border p-2 rounded"
//           onChange={(e) => setManualAmount(e.target.value)}
//         />

//         <button onClick={setManualBudget} className="bg-purple-500 text-white px-4 py-2 rounded">
//           Set Budget
//         </button>

//         <button onClick={generateAI} className="bg-blue-500 text-white px-4 py-2 rounded">
//           AI Budget
//         </button>

//       </div>

//       {/* ALERT */}
//       {budget && (
//         <div className="mb-4">
//           {percentage >= 100 && (
//             <p className="text-red-600 font-semibold">⚠ Budget exceeded!</p>
//           )}
//           {percentage >= 80 && percentage < 100 && (
//             <p className="text-yellow-600 font-semibold">⚠ Near budget limit</p>
//           )}
//         </div>
//       )}

//       {/* SUMMARY */}
//       {budget && (
//         <div className="bg-white p-4 rounded shadow mb-6">

//           <h3 className="text-lg font-semibold mb-2">
//             Budget: ₹{budget.budgetAmount}
//           </h3>

//           <p>Spent: ₹{spent}</p>
//           <p>Remaining: ₹{remaining}</p>

//           <div className="w-full bg-gray-200 h-4 rounded mt-2">
//             <div
//               className={`h-4 rounded ${
//                 percentage >= 100 ? 'bg-red-500' : 'bg-green-500'
//               }`}
//               style={{ width: `${percentage}%` }}
//             />
//           </div>

//           <p className="mt-2">{percentage.toFixed(1)}% used</p>

//         </div>
//       )}

//       {/* SAVINGS PROJECTION */}
//       {budget && (
//         <div className="bg-white p-4 rounded shadow mb-6">
//           <h3 className="font-semibold mb-2">Savings Projection</h3>
//           <p>Monthly Savings: ₹{monthlySavings}</p>
//           <p>Yearly Savings: ₹{yearlySavings}</p>
//         </div>
//       )}

//       {/* CATEGORY BREAKDOWN */}
//       {categoryData.length > 0 && (
//         <div className="bg-white p-4 rounded shadow mb-6">
//           <h3 className="font-semibold mb-2">Spending by Category</h3>

//           <BarChart width={500} height={300} data={categoryData}>
//             <XAxis dataKey="category" />
//             <YAxis />
//             <Tooltip />
//             <Bar dataKey="amount" fill="#22c55e" />
//           </BarChart>
//         </div>
//       )}

//       {/* MAIN CHART */}
//       {chartData.length > 0 && (
//         <div className="bg-white p-4 rounded shadow mb-6">
//           <h3 className="font-semibold mb-2">Budget vs Spending</h3>

//           <BarChart width={400} height={300} data={chartData}>
//             <XAxis dataKey="name" />
//             <YAxis />
//             <Tooltip />
//             <Bar dataKey="value" fill="#3b82f6" />
//           </BarChart>
//         </div>
//       )}

//       {/* AI INSIGHTS */}
//       <div className="bg-white p-4 rounded shadow mb-6">

//         <div className="flex justify-between items-center mb-3">
//           <h3 className="font-semibold">AI Insights</h3>

//           <button
//             onClick={generateSummary}
//             className="bg-indigo-500 text-white px-4 py-2 rounded"
//           >
//             Generate Insights
//           </button>
//         </div>

//         {summary && (
//           <ul className="list-disc pl-5 text-gray-700 space-y-1">
//             {summary.split('\n').filter(line => line.trim()).map((line, i) => (
//               <li key={i}>{line}</li>
//             ))}
//           </ul>
//         )}

//       </div>

//     </div>
//   );
// }

// export default Budget;

import API from '../services/api';
import Loader from '../components/Loader';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ResponsiveContainer } from 'recharts';
import { useState, useEffect } from 'react';

const getCurrentMonth = () => {
  const now = new Date();
  const month = now.toLocaleString('default', { month: 'long' });
  const year = now.getFullYear();
  const value = now.toISOString().slice(0, 7);

  return {
    label: `${month} ${year}`,
    value
  };
};

function Budget() {
  const { label: currentMonthLabel, value: currentMonth } = getCurrentMonth();

  const [month] = useState(currentMonth);
  const [manualAmount, setManualAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [budget, setBudget] = useState(null);
  const [spent, setSpent] = useState(0);
  const [chartData, setChartData] = useState([]);
  const [summary, setSummary] = useState([]); // ✅ fixed
  const [categoryData, setCategoryData] = useState([]);
  const [aiSuggestions, setAiSuggestions] = useState(null);

  // ======================
  // AI BUDGET SUGGESTIONS
  // ======================
  const generateAISuggestions = async () => {
    setLoading(true);
    const res = await API.get('/budget/ai-suggestions');
    setAiSuggestions(res.data);
    setLoading(false);
  };

  // ======================
  // FETCH SPENDING
  // ======================
  const fetchSpending = async (month) => {
    const res = await API.get('/transactions');

    const [year, m] = month.split('-');

    const filtered = res.data.filter(t => {
      const d = new Date(t.date);
      return (
        d.getMonth() === Number(m) - 1 &&
        d.getFullYear() === Number(year) &&
        t.type === 'expense'
      );
    });

    let total = 0;
    const map = {};

    filtered.forEach(t => {
      total += t.amount;

      if (!map[t.category]) map[t.category] = 0;
      map[t.category] += t.amount;
    });

    setSpent(total);

    const categoryArr = Object.keys(map).map(key => ({
      category: key,
      amount: map[key]
    }));

    setCategoryData(categoryArr);

    return total;
  };

  // ======================
  // INITIAL LOAD
  // ======================
  useEffect(() => {
    const init = async () => {
      const { value: current } = getCurrentMonth();

      setLoading(true);

      try {
        const budgetRes = await API.get(`/budget?month=${current}`);
        const totalSpent = await fetchSpending(current);

        if (budgetRes.data) {
          setBudget(budgetRes.data);

          setChartData([
            { name: "Budget", value: budgetRes.data.budgetAmount },
            { name: "Spent", value: totalSpent }
          ]);
        }
      } catch { }

      setLoading(false);
    };

    init();
  }, []);

  // ======================
  // MANUAL BUDGET
  // ======================
  const setManualBudget = async () => {
    if (!manualAmount) return alert("Enter budget");

    setLoading(true);

    const res = await API.post('/budget/manual', {
      month,
      amount: Number(manualAmount)
    });

    const totalSpent = await fetchSpending(month);

    setBudget(res.data);

    setChartData([
      { name: "Budget", value: res.data.budgetAmount },
      { name: "Spent", value: totalSpent }
    ]);

    setLoading(false);
  };

  // ======================
  // AI BUDGET (legacy)
  // ======================
  const generateAI = async () => {
    setLoading(true);

    const res = await API.post('/budget/ai', { month });

    const totalSpent = await fetchSpending(month);

    setBudget(res.data);

    setChartData([
      { name: "Budget", value: res.data.budgetAmount },
      { name: "Spent", value: totalSpent }
    ]);

    setLoading(false);
  };

  // ======================
  // AI INSIGHTS (FIXED)
  // ======================
  const generateSummary = async () => {
    setLoading(true);

    const res = await API.get('/transactions');

    const [year, m] = month.split('-');

    const filtered = res.data.filter(t => {
      const d = new Date(t.date);
      return (
        d.getMonth() === Number(m) - 1 &&
        d.getFullYear() === Number(year)
      );
    });

    const summaryRes = await API.post('/budget/summary', {
      transactions: filtered
    });

    setSummary(summaryRes.data.insights); // ✅ FIXED

    setLoading(false);
  };

  if (loading) return <Loader />;

  const remaining = budget ? budget.budgetAmount - spent : 0;
  const percentage = budget ? Math.min((spent / budget.budgetAmount) * 100, 100) : 0;
  const monthlySavings = budget ? remaining : 0;
  const yearlySavings = monthlySavings * 12;

  return (
    <div className="space-y-8 pb-12">

      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Budget Planner</h2>
          <p className="text-gray-500 mt-1">Manage and optimize your monthly budget goals.</p>
        </div>
        <div className="bg-white border border-gray-200 px-4 py-2 rounded-lg shadow-sm flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
          <span className="text-gray-700 font-semibold">{currentMonthLabel}</span>
        </div>
      </div>

      {/* INPUT */}
      <div className="bg-white border border-gray-200 p-8 rounded-xl shadow-md mb-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-indigo-500" />
        
        <h3 className="font-bold text-gray-900 text-lg mb-4">Set Your Target Budget</h3>
        <div className="flex gap-4 flex-wrap items-center">
          <div className="relative flex-grow max-w-sm">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold">₹</span>
            <input
              type="number"
              placeholder="Enter Amount"
              className="w-full border border-gray-300 pl-8 pr-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-medium text-gray-900 bg-gray-50"
              value={manualAmount}
              onChange={(e) => setManualAmount(e.target.value)}
            />
          </div>

          <button onClick={setManualBudget} className="bg-gradient-to-r from-gray-900 to-gray-800 hover:from-gray-800 hover:to-gray-700 text-white px-6 py-3 rounded-xl font-semibold shadow-md transition-all focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2">
            Set Budget
          </button>

          <div className="h-10 w-px bg-gray-200 mx-2 hidden md:block"></div>

          <button onClick={generateAI} className="flex items-center gap-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 px-6 py-3 rounded-xl font-semibold shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
            Auto-Generate with AI
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN */}
        <div className="lg:col-span-2 space-y-8">
          {/* ALERT */}
          {budget && (
            <div>
              {percentage >= 100 && (
                <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-xl shadow-sm flex items-start gap-3">
                  <svg className="w-6 h-6 text-red-500 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                  <div>
                    <p className="font-bold text-red-800">Budget Exceeded!</p>
                    <p className="text-red-600 text-sm mt-1">You have spent more than your allocated budget for this month.</p>
                  </div>
                </div>
              )}
              {percentage >= 80 && percentage < 100 && (
                <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-r-xl shadow-sm flex items-start gap-3">
                  <svg className="w-6 h-6 text-yellow-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                  <div>
                    <p className="font-bold text-yellow-800">Nearing Budget Limit</p>
                    <p className="text-yellow-700 text-sm mt-1">You have used {percentage.toFixed(0)}% of your budget. Slow down your spending!</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SUMMARY */}
          {budget && (
            <div className="bg-white border border-gray-200 p-8 rounded-xl shadow-md">
              <h3 className="font-bold text-gray-900 text-xl mb-6">Budget Overview</h3>
              
              <div className="grid grid-cols-3 gap-6 mb-8">
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                  <h4 className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">Total Budget</h4>
                  <p className="text-3xl font-black text-gray-900">₹{budget.budgetAmount}</p>
                </div>
                <div className="bg-red-50 p-4 rounded-lg border border-red-100">
                  <h4 className="text-red-500 text-xs font-bold uppercase tracking-wider mb-1">Total Spent</h4>
                  <p className="text-3xl font-black text-red-700">₹{spent}</p>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                  <h4 className="text-blue-500 text-xs font-bold uppercase tracking-wider mb-1">Remaining</h4>
                  <p className="text-3xl font-black text-blue-700">₹{remaining}</p>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-end mb-2">
                  <span className="font-semibold text-gray-700">Utilization</span>
                  <span className="font-bold text-gray-900 text-lg">{percentage.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-100 h-4 rounded-full overflow-hidden shadow-inner">
                  <div
                    className={`h-4 rounded-full transition-all duration-1000 ease-out ${
                      percentage >= 100 ? 'bg-gradient-to-r from-red-500 to-red-600' : 
                      percentage >= 80 ? 'bg-gradient-to-r from-yellow-400 to-yellow-500' :
                      'bg-gradient-to-r from-green-400 to-emerald-500'
                    }`}
                    style={{ width: `${Math.min(percentage, 100)}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* CHARTS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* CATEGORY GRAPH */}
            {categoryData.length > 0 && (
              <div className="bg-white border border-gray-200 p-6 rounded-xl shadow-md flex flex-col items-center">
                <h3 className="w-full font-bold text-gray-900 text-lg mb-6">By Category</h3>
                <div className="w-full h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <XAxis dataKey="category" stroke="#9ca3af" tick={{fontSize: 12}} />
                      <YAxis stroke="#9ca3af" tick={{fontSize: 12}} />
                      <Tooltip cursor={{fill: '#f3f4f6'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'}} />
                      <Bar dataKey="amount" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* MAIN GRAPH */}
            {chartData.length > 0 && (
              <div className="bg-white border border-gray-200 p-6 rounded-xl shadow-md flex flex-col items-center">
                <h3 className="w-full font-bold text-gray-900 text-lg mb-6">Budget vs Spent</h3>
                <div className="w-full h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <XAxis dataKey="name" stroke="#9ca3af" tick={{fontSize: 12}} />
                      <YAxis stroke="#9ca3af" tick={{fontSize: 12}} />
                      <Tooltip cursor={{fill: '#f3f4f6'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'}} />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={50}>
                        {chartData.map((entry, index) => (
                          <Cell key={index} fill={index === 0 ? '#6366f1' : '#ef4444'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-8">
          {/* SAVINGS PROJECTION */}
          {budget && (
            <div className="bg-gradient-to-br from-indigo-600 to-blue-700 p-8 rounded-xl shadow-lg text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-white opacity-10 blur-2xl" />
              <h3 className="font-bold text-xl mb-6 relative z-10">Savings Projection</h3>
              
              <div className="space-y-6 relative z-10">
                <div>
                  <h4 className="text-indigo-100 font-medium text-sm uppercase tracking-wider mb-1">Monthly Projected</h4>
                  <p className="text-4xl font-black">₹{monthlySavings}</p>
                </div>
                <div className="pt-6 border-t border-indigo-500/50">
                  <h4 className="text-indigo-100 font-medium text-sm uppercase tracking-wider mb-1">Yearly Projected</h4>
                  <p className="text-4xl font-black text-emerald-300">₹{yearlySavings}</p>
                </div>
              </div>
            </div>
          )}

          {/* AI BUDGET SUGGESTIONS */}
          <div className="bg-white border border-gray-200 p-6 rounded-xl shadow-md">
            <h3 className="font-bold text-gray-900 text-lg mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
              AI Smart Suggestions
            </h3>

            {!aiSuggestions ? (
               <button
                 onClick={generateAISuggestions}
                 className="w-full bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 py-3 rounded-xl font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500"
               >
                 Generate AI Budget Let's Go
               </button>
            ) : (
              <div className="space-y-4 mt-4">
                <div className="group bg-gray-50 hover:bg-white p-4 rounded-xl border border-gray-100 hover:border-purple-300 hover:shadow-md transition-all cursor-pointer" onClick={() => setManualAmount(aiSuggestions.conservative)}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-gray-900">Conservative</span>
                    <span className="text-xs font-bold text-purple-600 bg-purple-100 px-2 py-1 rounded">APPLY</span>
                  </div>
                  <p className="text-xl font-black text-gray-700 group-hover:text-purple-600 transition-colors">₹{aiSuggestions.conservative}</p>
                </div>

                <div className="group bg-gray-50 hover:bg-white p-4 rounded-xl border border-gray-100 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer" onClick={() => setManualAmount(aiSuggestions.balanced)}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-gray-900">Balanced</span>
                    <span className="text-xs font-bold text-blue-600 bg-blue-100 px-2 py-1 rounded">APPLY</span>
                  </div>
                  <p className="text-xl font-black text-gray-700 group-hover:text-blue-600 transition-colors">₹{aiSuggestions.balanced}</p>
                </div>

                <div className="group bg-gray-50 hover:bg-white p-4 rounded-xl border border-gray-100 hover:border-emerald-300 hover:shadow-md transition-all cursor-pointer" onClick={() => setManualAmount(aiSuggestions.flexible)}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-gray-900">Flexible</span>
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-100 px-2 py-1 rounded">APPLY</span>
                  </div>
                  <p className="text-xl font-black text-gray-700 group-hover:text-emerald-600 transition-colors">₹{aiSuggestions.flexible}</p>
                </div>

                <div className="mt-4 p-4 bg-purple-50 rounded-lg border border-purple-100">
                  <p className="text-purple-800 text-sm leading-relaxed font-medium">"{aiSuggestions.reason}"</p>
                </div>
              </div>
            )}
          </div>

          {/* AI INSIGHTS */}
          <div className="bg-white border border-gray-200 p-6 rounded-xl shadow-md">
            <h3 className="font-bold text-gray-900 text-lg mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
              AI Spending Insights
            </h3>

            {!summary || summary.length === 0 ? (
               <button
                 onClick={generateSummary}
                 className="w-full bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 py-3 rounded-xl font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
               >
                 Analyze My Spending
               </button>
            ) : (
              <div className="space-y-3 mt-4">
                {summary.map((item, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
                    <span className="text-indigo-500 mt-0.5"><svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path></svg></span>
                    <span className="text-gray-700 text-sm leading-relaxed">{item}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          
        </div>
      </div>
    </div>
  );
}

export default Budget;