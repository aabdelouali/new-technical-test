const express = require("express");
const passport = require("passport");

const Project = require("../models/project");
const Expense = require("../models/expense");

const ERROR_CODES = require("../utils/errorCodes");
const { capture } = require("../services/sentry");
const { categorizeExpense } = require("../services/ai");

const router = express.Router();


router.get("/", passport.authenticate(["user", "admin"], { session: false }), async (req, res) => {
  try {
    const { projectId } = req.query;
    if (!projectId) return res.status(400).send({ ok: false, error: "PROJECT_ID_REQUIRED" });

    const project = await Project.findOne({ _id: projectId, user: req.user._id });
    if (!project) return res.status(404).send({ ok: false, error: "PROJECT_NOT_FOUND" });

    const expenses = await Expense.find({ user: req.user._id, project: projectId }).sort({ createdAt: -1 });
    return res.status(200).send({ ok: true, data: expenses });
  } catch (error) {
    capture(error);
    return res.status(500).send({ ok: false, code: ERROR_CODES.SERVER_ERROR, error });
  }
});


router.post("/", passport.authenticate(["user", "admin"], { session: false }), async (req, res) => {
  try {
    const { projectId, label, amount } = req.body;

    if (!projectId) return res.status(400).send({ ok: false, error: "PROJECT_ID_REQUIRED" });
    if (!label || typeof label !== "string") return res.status(400).send({ ok: false, error: "LABEL_REQUIRED" });

    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) return res.status(400).send({ ok: false, error: "AMOUNT_INVALID" });

    const project = await Project.findOne({ _id: projectId, user: req.user._id });
    if (!project) return res.status(404).send({ ok: false, error: "PROJECT_NOT_FOUND" });
    const category = await categorizeExpense(label);

    const expense = await Expense.create({
      label: label.trim(),
      amount: parsedAmount,
      category,
      project: project._id,
      user: req.user._id,
    });

    const totals = await Expense.aggregate([
      { $match: { user: req.user._id, project: project._id } },
      { $group: { _id: "$project", total: { $sum: "$amount" } } },
    ]);

    const spent = totals.length ? totals[0].total : 0;
    const remaining = Number(project.budget) - spent;
    const isOverBudget = spent > Number(project.budget);

    return res.status(200).send({
      ok: true,
      data: { expense, budget: { spent, remaining, isOverBudget } },
    });
  } catch (error) {
    capture(error);
    return res.status(500).send({ ok: false, code: ERROR_CODES.SERVER_ERROR, error });
  }
});


router.delete("/:id", passport.authenticate(["user", "admin"], { session: false }), async (req, res) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, user: req.user._id });
    if (!expense) return res.status(404).send({ ok: false, error: "EXPENSE_NOT_FOUND" });

    await Expense.deleteOne({ _id: expense._id });
    return res.status(200).send({ ok: true });
  } catch (error) {
    capture(error);
    return res.status(500).send({ ok: false, code: ERROR_CODES.SERVER_ERROR, error });
  }
});

module.exports = router;
