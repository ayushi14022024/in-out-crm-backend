"use strict";
const mongoose = require("mongoose");
const Schema = mongoose.Schema;
/**
 * Creating Category Schema Model
 */
const contentSchema = new Schema(
  {
    title: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      default: ""
    }
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);
module.exports = mongoose.model("Content", contentSchema);