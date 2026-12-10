const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const gangSchema = new Schema({
    name:{ type: String, required: true, unique: true },
    country:{ type: String, required: true },
    activeFrom:{ type: Number, min: 1800 },
    activeTo:{ type: Number, min: 1800 },
    description:{ type: String, required: true }
}, { timestamps: true });

const Gang = mongoose.model("Gang", gangSchema);

module.exports = Gang;