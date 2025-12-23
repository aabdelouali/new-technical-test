const express = require("express");
const passport = require("passport");

const Project = require("../models/project");
const Expense = require("../models/expense");

const ERROR_CODES = require("../utils/errorCodes");
const { capture } = require("../services/sentry");

const router = express.Router();


router.post("/", passport.authenticate(["user", "admin"], { session: false }), async (req, res) => {
  try {
    const { name, budget } = req.body;

    if (!name || typeof name !== "string") return res.status(400).send({ ok: false, error: "NAME_REQUIRED" });
    const parsedBudget = Number(budget);
    if (!Number.isFinite(parsedBudget) || parsedBudget < 0) return res.status(400).send({ ok: false, error: "BUDGET_INVALID" });

    const project = await Project.create({
      name: name.trim(),
      budget: parsedBudget,
      user: req.user._id,
    });

    return res.status(200).send({ ok: true, data: project });
  } catch (error) {
    capture(error);
    return res.status(500).send({ ok: false, code: ERROR_CODES.SERVER_ERROR, error });
  }
});


router.get("/", passport.authenticate(["user", "admin"], { session: false }), async (req, res) => {
  try {
    const projects = await Project.find({ user: req.user._id }).sort({ createdAt: -1 });

    if (!projects.length) return res.status(200).send({ ok: true, data: [] });

    const projectIds = projects.map((p) => p._id);

    const totals = await Expense.aggregate([
      { $match: { user: req.user._id, project: { $in: projectIds } } },
      { $group: { _id: "$project", total: { $sum: "$amount" } } },
    ]);

    const totalByProjectId = new Map(totals.map((t) => [String(t._id), t.total]));

    const data = projects.map((p) => {
      const spent = Number(totalByProjectId.get(String(p._id)) || 0);
      const remaining = Number(p.budget) - spent;
      return {
        project: p,
        spent,
        remaining,
        isOverBudget: spent > Number(p.budget),
      };
    });

    return res.status(200).send({ ok: true, data });
  } catch (error) {
    capture(error);
    return res.status(500).send({ ok: false, code: ERROR_CODES.SERVER_ERROR, error });
  }
});


router.delete("/:id", passport.authenticate(["user", "admin"], { session: false }), async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, user: req.user._id });
    if (!project) return res.status(404).send({ ok: false, error: "PROJECT_NOT_FOUND" });

    await Expense.deleteMany({ user: req.user._id, project: project._id });
    await Project.deleteOne({ _id: project._id });

    return res.status(200).send({ ok: true });
  } catch (error) {
    capture(error);
    return res.status(500).send({ ok: false, code: ERROR_CODES.SERVER_ERROR, error });
  }
});

module.exports = router;
