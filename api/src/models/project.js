const mongoose = require("mongoose");

const MODELNAME = "project";

const Schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  budget: { type: Number, required: true },

  user: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },

  createdAt: { type: Date, default: Date.now },
});

const OBJ = mongoose.model(MODELNAME, Schema);
module.exports = OBJ;
