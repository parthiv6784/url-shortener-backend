import mongoose from "mongoose";

const historySchema = new mongoose.Schema(
  {
    linkId: { type: mongoose.Schema.Types.ObjectId, ref: "Link" },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

    action: {
      type: String,
      enum: ["CREATED", "UPDATED", "DELETED", "VISITED"],
      required: true,
    },
    previousData: {
      type: Object, 
      default: null,
    },
    visitCount:{
        type:Number,
        default:0,
    },
    newData: {
      type: Object,
      default: null,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);
export default mongoose.model("History", historySchema);
