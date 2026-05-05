// const cron = require('node-cron');
// const RecurringRule = require('../models/RecurringRule');
// const Transaction = require('../models/Transaction');

// const isDue = (rule, today) => {
//   const last = rule.lastRun || rule.startDate;

//   const diffDays = Math.floor((today - last) / (1000 * 60 * 60 * 24));

//   switch (rule.frequency) {
//     case 'daily':
//       return diffDays >= 1;

//     case 'weekly':
//       return diffDays >= 7;

//     case 'monthly':
//       return today.getDate() === new Date(rule.startDate).getDate();

//     case 'yearly':
//       return (
//         today.getDate() === new Date(rule.startDate).getDate() &&
//         today.getMonth() === new Date(rule.startDate).getMonth()
//       );

//     default:
//       return false;
//   }
// };

// const runRecurring = async () => {
//   const today = new Date();

//   const rules = await RecurringRule.find();

//   for (let rule of rules) {

//     if (rule.endDate && today > rule.endDate) continue;

//     if (!isDue(rule, today)) continue;

//     // Prevent duplicate same-day entry
//     const existing = await Transaction.findOne({
//       recurringId: rule._id,
//       date: {
//         $gte: new Date(today.setHours(0,0,0,0)),
//         $lte: new Date(today.setHours(23,59,59,999))
//       }
//     });

//     if (existing) continue;

//     await Transaction.create({
//       userId: rule.userId,
//       type: rule.type,
//       category: rule.category,
//       amount: rule.amount,
//       date: today,
//       isRecurring: true,
//       recurringId: rule._id
//     });

//     rule.lastRun = today;
//     await rule.save();
//   }
// };

// // Run every day at midnight
// cron.schedule('0 0 * * *', runRecurring);

// module.exports = runRecurring;


const cron = require('node-cron');
const RecurringRule = require('../models/RecurringRule');
const Transaction = require('../models/Transaction');

const isDue = (rule, today) => {
  const start = new Date(rule.startDate);

  if (rule.frequency === 'daily') return true;

  if (rule.frequency === 'weekly') {
    return today.getDay() === start.getDay();
  }

  if (rule.frequency === 'monthly') {
    return today.getDate() === start.getDate();
  }

  if (rule.frequency === 'yearly') {
    return (
      today.getDate() === start.getDate() &&
      today.getMonth() === start.getMonth()
    );
  }

  return false;
};

const runRecurring = async () => {
  const today = new Date();

  const startOfDay = new Date(today);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(today);
  endOfDay.setHours(23, 59, 59, 999);

  const rules = await RecurringRule.find();

  for (let rule of rules) {

    if (rule.endDate && today > rule.endDate) continue;

    if (!isDue(rule, today)) continue;

    // ✅ Prevent duplicate SAME DAY (correctly)
    const existing = await Transaction.findOne({
      recurringId: rule._id,
      date: {
        $gte: startOfDay,
        $lte: endOfDay
      }
    });

    if (existing) continue;

    await Transaction.create({
      userId: rule.userId,
      type: rule.type,
      category: rule.category,
      amount: rule.amount,
      date: new Date(),
      isRecurring: true,
      recurringId: rule._id
    });

    rule.lastRun = new Date();
    await rule.save();
  }
};


// ✅ CHANGE THIS LINE (IMPORTANT)
cron.schedule('* * * * *', runRecurring); // every minute

module.exports = runRecurring;