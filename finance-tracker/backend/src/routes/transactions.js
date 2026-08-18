const express = require("express");
const prisma = require("../db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

// Every route in this file requires a logged-in user, and every query is
// scoped to req.user.id so users can only ever see their own data.
router.use(requireAuth);

function validateTransactionBody(body) {
  const { amount, type, category, date } = body;
  const errors = [];

  if (typeof amount !== "number" || Number.isNaN(amount) || amount <= 0) {
    errors.push("amount must be a positive number.");
  }
  if (type !== "INCOME" && type !== "EXPENSE") {
    errors.push('type must be "INCOME" or "EXPENSE".');
  }
  if (!category || typeof category !== "string") {
    errors.push("category is required.");
  }
  if (!date || Number.isNaN(Date.parse(date))) {
    errors.push("date must be a valid date.");
  }
  return errors;
}

// GET /api/transactions?category=&type=&from=&to=
router.get("/", async (req, res) => {
  const { category, type, from, to } = req.query;

  const where = { userId: req.user.id };
  if (category) where.category = category;
  if (type) where.type = type;
  if (from || to) {
    where.date = {};
    if (from) where.date.gte = new Date(from);
    if (to) where.date.lte = new Date(to);
  }

  const transactions = await prisma.transaction.findMany({
    where,
    orderBy: { date: "desc" },
  });

  res.json(transactions);
});

// GET /api/transactions/summary?from=&to=
// Returns totals used to power the dashboard charts.
router.get("/summary", async (req, res) => {
  const { from, to } = req.query;

  const where = { userId: req.user.id };
  if (from || to) {
    where.date = {};
    if (from) where.date.gte = new Date(from);
    if (to) where.date.lte = new Date(to);
  }

  const transactions = await prisma.transaction.findMany({ where });

  let totalIncome = 0;
  let totalExpense = 0;
  const byCategory = {};

  for (const t of transactions) {
    if (t.type === "INCOME") {
      totalIncome += t.amount;
    } else {
      totalExpense += t.amount;
      byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
    }
  }

  const categoryBreakdown = Object.entries(byCategory)
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total);

  res.json({
    totalIncome,
    totalExpense,
    netBalance: totalIncome - totalExpense,
    categoryBreakdown,
  });
});

// POST /api/transactions
router.post("/", async (req, res) => {
  const errors = validateTransactionBody(req.body);
  if (errors.length) {
    return res.status(400).json({ error: errors.join(" ") });
  }

  const { amount, type, category, note, date } = req.body;

  const transaction = await prisma.transaction.create({
    data: {
      amount,
      type,
      category,
      note: note || null,
      date: new Date(date),
      userId: req.user.id,
    },
  });

  res.status(201).json(transaction);
});

// PUT /api/transactions/:id
router.put("/:id", async (req, res) => {
  const { id } = req.params;

  const existing = await prisma.transaction.findUnique({ where: { id } });
  if (!existing || existing.userId !== req.user.id) {
    return res.status(404).json({ error: "Transaction not found." });
  }

  const errors = validateTransactionBody(req.body);
  if (errors.length) {
    return res.status(400).json({ error: errors.join(" ") });
  }

  const { amount, type, category, note, date } = req.body;

  const updated = await prisma.transaction.update({
    where: { id },
    data: { amount, type, category, note: note || null, date: new Date(date) },
  });

  res.json(updated);
});

// DELETE /api/transactions/:id
router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  const existing = await prisma.transaction.findUnique({ where: { id } });
  if (!existing || existing.userId !== req.user.id) {
    return res.status(404).json({ error: "Transaction not found." });
  }

  await prisma.transaction.delete({ where: { id } });
  res.status(204).send();
});

module.exports = router;
