// const Budget = require('../models/Budget');
// const Transaction = require('../models/Transaction');
// const aiService = require('../services/aiService');
// const { generate } = require('../services/geminiService');


// exports.setManualBudget = async (req, res) => {
//   try {
//     const { month, amount } = req.body;

//     const budget = await Budget.findOneAndUpdate(
//       { userId: req.user, month },
//       {
//         budgetAmount: amount,
//         aiSuggested: false,
//         suggestions: []
//       },
//       { upsert: true, new: true }
//     );

//     res.json(budget);

//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// };


// exports.generateAIBudget = async (req, res) => {
//   try {
//     const { month } = req.body;

//     const transactions = await Transaction.find({
//       userId: req.user
//     });

//     const aiData = await aiService.getBudgetSuggestion(transactions);

//     const budget = await Budget.findOneAndUpdate(
//       { userId: req.user, month },
//       {
//         budgetAmount: aiData.budget,
//         aiSuggested: true,
//         suggestions: aiData.tips
//       },
//       { upsert: true, new: true }
//     );

//     res.json(budget);

//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// };


// exports.getBudget = async (req, res) => {
//   try {
//     const { month } = req.query;

//     const budget = await Budget.findOne({
//       userId: req.user,
//       month
//     });

//     res.json(budget);

//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// };

// exports.getSummary = async (req, res) => {
//   try {
//     const { transactions } = req.body;

//     const prompt = `
// Analyze this spending data and give clear, practical bullet point insights:

// ${JSON.stringify(transactions)}
// `;

//     // call your AI (OpenAI or whatever you're using)
//     const aiResponse = await someAI(prompt);

//     res.json({ summary: aiResponse });

//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// };




// // ======================
// // AI BUDGET SUGGESTIONS
// // ======================
// exports.getAISuggestions = async (req, res) => {
//   try {
//     const userId = req.user;

//     const now = new Date();
//     const prev = new Date(now);
//     prev.setMonth(prev.getMonth() - 1);

//     const start = new Date(prev.getFullYear(), prev.getMonth(), 1);
//     const end = new Date(prev.getFullYear(), prev.getMonth() + 1, 0);

//     const transactions = await Transaction.find({
//       userId,
//       date: { $gte: start, $lte: end }
//     });

//     let income = 0, expense = 0;
//     const categories = {};

//     transactions.forEach(t => {
//       if (t.type === 'income') income += t.amount;
//       else {
//         expense += t.amount;

//         if (!categories[t.category]) categories[t.category] = 0;
//         categories[t.category] += t.amount;
//       }
//     });

//     const prompt = `
// You are a financial advisor.

// Income: ${income}
// Expenses: ${expense}

// Category breakdown:
// ${JSON.stringify(categories)}

// Suggest 3 budget options.

// Return ONLY valid JSON:

// {
//   "conservative": number,
//   "balanced": number,
//   "flexible": number,
//   "reason": "short explanation"
// }
// `;

//     const raw = await generate(prompt);

//     const cleaned = raw.replace(/```json|```/g, '').trim();

//     const parsed = JSON.parse(cleaned);

//     res.json(parsed);

//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// };

// // ======================
// // AI INSIGHTS
// // ======================
// exports.getSummary = async (req, res) => {
//   try {
//     const { transactions } = req.body;

//     const prompt = `
// You are a personal finance advisor.

// Analyze this data and provide:

// - Top spending categories
// - Overspending warnings
// - Practical suggestions

// Keep it short, bullet points only.

// Data:
// ${JSON.stringify(transactions)}
// `;

//     const response = await generate(prompt);

//     res.json({ summary: response });

//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// };


const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');
const aiService = require('../services/aiService');
const { generate } = require('../services/geminiService');


// ======================
// MANUAL BUDGET
// ======================
exports.setManualBudget = async (req, res) => {
  try {
    const { month, amount } = req.body;

    const budget = await Budget.findOneAndUpdate(
      { userId: req.user, month },
      {
        budgetAmount: amount,
        aiSuggested: false,
        suggestions: []
      },
      { upsert: true, new: true }
    );

    res.json(budget);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// ======================
// LEGACY AI BUDGET (optional - you can remove later)
// ======================
exports.generateAIBudget = async (req, res) => {
  try {
    const { month } = req.body;

    const transactions = await Transaction.find({
      userId: req.user
    });

    const aiData = await aiService.getBudgetSuggestion(transactions);

    const budget = await Budget.findOneAndUpdate(
      { userId: req.user, month },
      {
        budgetAmount: aiData.budget,
        aiSuggested: true,
        suggestions: aiData.tips
      },
      { upsert: true, new: true }
    );

    res.json(budget);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// ======================
// GET BUDGET
// ======================
exports.getBudget = async (req, res) => {
  try {
    const { month } = req.query;

    const budget = await Budget.findOne({
      userId: req.user,
      month
    });

    res.json(budget);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// ======================
// AI BUDGET SUGGESTIONS (Gemini)
// ======================
exports.getAISuggestions = async (req, res) => {
  try {
    const userId = req.user;

    const now = new Date();
    const prev = new Date(now);
    prev.setMonth(prev.getMonth() - 1);

    const start = new Date(prev.getFullYear(), prev.getMonth(), 1);
    const end = new Date(prev.getFullYear(), prev.getMonth() + 1, 0);

    const transactions = await Transaction.find({
      userId,
      date: { $gte: start, $lte: end }
    });

    let income = 0, expense = 0;
    const categories = {};

    transactions.forEach(t => {
      if (t.type === 'income') income += t.amount;
      else {
        expense += t.amount;

        if (!categories[t.category]) categories[t.category] = 0;
        categories[t.category] += t.amount;
      }
    });

    const prompt = `
You are a financial advisor. All currency values are in Indian Rupees (₹). Please ensure any currency references in your response use Indian Rupees (₹) instead of dollars.

Income: ${income}
Expenses: ${expense}

Category breakdown:
${JSON.stringify(categories)}

Suggest 3 budget options.

Return ONLY valid JSON:

{
  "conservative": number,
  "balanced": number,
  "flexible": number,
  "reason": "short explanation"
}
`;

    const raw = await generate(prompt);

    let parsed;

    try {
      const cleaned = raw.replace(/```json|```/g, '').trim();
      parsed = JSON.parse(cleaned);
    } catch {
      parsed = {
        conservative: 0,
        balanced: 0,
        flexible: 0,
        reason: "AI response error. Please try again."
      };
    }

    res.json(parsed);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// ======================
// AI INSIGHTS (Gemini)
// ======================
exports.getSummary = async (req, res) => {
  try {
    const { transactions } = req.body;

    const prompt = `
You are a personal finance advisor. All currency values are in Indian Rupees (₹). Please ensure any currency references in your response use Indian Rupees (₹) instead of dollars.

Analyze the following data and return ONLY valid JSON.

Format:
{
  "insights": [
    "string",
    "string",
    "string"
  ]
}

Include:
- top spending category
- overspending warning
- improvement suggestion

Keep it short.

Data:
${JSON.stringify(transactions)}
`;

    const raw = await generate(prompt);

    let parsed;

    try {
      const cleaned = raw.replace(/```json|```/g, '').trim();
      parsed = JSON.parse(cleaned);
    } catch {
      parsed = {
        insights: ["Unable to generate insights. Please try again."]
      };
    }

    res.json(parsed);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};