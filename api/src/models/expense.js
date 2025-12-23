const mongoose = require("mongoose");

const MODELNAME = "expense";

const Schema = new mongoose.Schema({
  label: { type: String, required: true, trim: true },
  amount: { type: Number, required: true },
  category: { type: String, trim: true, default: "other" },


  project: { type: mongoose.Schema.Types.ObjectId, ref: "project", required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },

  createdAt: { type: Date, default: Date.now },
});

const OBJ = mongoose.model(MODELNAME, Schema);
module.exports = OBJ;
