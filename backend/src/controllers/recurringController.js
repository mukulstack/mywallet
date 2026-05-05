const RecurringRule = require('../models/RecurringRule');

exports.createRule = async (req, res) => {
  try {
    const rule = await RecurringRule.create({
      ...req.body,
      userId: req.user
    });

    res.status(201).json(rule);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.getRules = async (req, res) => {
  try {
    const rules = await RecurringRule.find({ userId: req.user });
    res.json(rules);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.deleteRule = async (req, res) => {
  try {
    await RecurringRule.findOneAndDelete({
      _id: req.params.id,
      userId: req.user
    });

    res.json({ msg: "Rule deleted" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};