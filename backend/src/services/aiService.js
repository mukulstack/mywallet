// const axios = require('axios');

// exports.getBudgetSuggestion = async (transactions) => {
//   try {
//     // Prepare summary
//     let income = 0;
//     let expense = 0;

//     transactions.forEach(t => {
//       if (t.type === 'income') income += t.amount;
//       else expense += t.amount;
//     });

//     // Example payload (you can replace with OpenAI later)
//     const response = {
//       budget: Math.round(income * 0.7),
//       tips: [
//         "Try to keep expenses under 70% of income",
//         "Reduce discretionary spending",
//         "Increase savings gradually"
//       ]
//     };

//     return response;

//   } catch (err) {
//     throw new Error("AI Service Failed");
//   }
// };