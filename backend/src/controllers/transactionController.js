const Transaction = require('../models/Transaction');

exports.addTransaction = async (req, res) => {
  try {
    const data = await Transaction.create({
      ...req.body,
      userId: req.user
    });

    res.status(201).json(data);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.getTransactions = async (req, res) => {
  try {
    const { type, startDate, endDate } = req.query;

    const query = { userId: req.user };

    if (type) query.type = type;

    if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const data = await Transaction.find(query).sort({ date: -1 });

    res.json(data);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.deleteTransaction = async (req, res) => {
  try {
    await Transaction.findOneAndDelete({
      _id: req.params.id,
      userId: req.user
    });

    res.json({ msg: "Deleted successfully" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// ✅ ADDED: Update Transaction
exports.updateTransaction = async (req, res) => {
  try {
    const updated = await Transaction.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user
      },
      req.body,
      { new: true }
    );

    res.json(updated);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};