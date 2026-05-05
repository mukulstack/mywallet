const Category = require('../models/Category');

exports.createCategory = async (req, res) => {
  try {
    const { name, type } = req.body;

    const category = await Category.create({
      name,
      type,
      userId: req.user,
      isDefault: false
    });

    res.status(201).json(category);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.getCategories = async (req, res) => {
  try {
    const categories = await Category.find({
      $or: [
        { userId: null },       // default
        { userId: req.user }    // user custom
      ]
    });

    res.json(categories);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};