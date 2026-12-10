const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const robberSchema = new Schema({
    name:{ type: String, required: true },
    nationality:{ type: String },
    birthYear:{ type: Number, min: 1800 },
    status:{ type: String, required: true, enum: ["caught", "at large", "deceased", "released", "unknown"] },
    bio:{ type: String, required: true },
	image:{ type: String, default: "placeholder.png" },
    gangs:[{ type: Schema.Types.ObjectId, ref: "Gang" }]
}, { timestamps: true });

const Robber = mongoose.model("Robber", robberSchema);

module.exports = Robber;