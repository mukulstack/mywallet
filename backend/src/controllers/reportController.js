const Transaction = require('../models/Transaction');
const PDFDocument = require('pdfkit');

exports.exportCSV = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const query = { userId: req.user };

    if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const transactions = await Transaction.find(query).sort({ date: -1 });

    let csv = "Type,Category,Amount,Date\n";

    transactions.forEach(t => {
      csv += `${t.type},${t.category},${t.amount},${t.date.toISOString()}\n`;
    });

    res.header('Content-Type', 'text/csv');
    res.attachment('report.csv');
    res.send(csv);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.exportPDF = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const query = { userId: req.user };

    if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const transactions = await Transaction.find(query).sort({ date: -1 });

    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(t => {
      if (t.type === 'income') totalIncome += t.amount;
      else totalExpense += t.amount;
    });

    const savings = totalIncome - totalExpense;

    const doc = new PDFDocument();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=report.pdf');

    doc.pipe(res);

    // Title
    doc.fontSize(18).text("Financial Report", { align: "center" });
    doc.moveDown();

    // Summary
    doc.fontSize(12).text(`Total Income: ${totalIncome}`);
    doc.text(`Total Expense: ${totalExpense}`);
    doc.text(`Savings: ${savings}`);
    doc.moveDown();

    // Transactions
    doc.text("Transactions:");
    doc.moveDown();

    transactions.forEach(t => {
      doc.text(
        `${t.type.toUpperCase()} | ${t.category} | ₹${t.amount} | ${t.date.toDateString()}`
      );
    });

    doc.end();

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};