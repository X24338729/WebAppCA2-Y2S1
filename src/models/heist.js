const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const heistSchema = new Schema({
    title:{ type: String, required: true },
    bank:{ type: Schema.Types.ObjectId, ref: "Bank", required: true },
    gang:{ type: Schema.Types.ObjectId, ref: "Gang" },
    date:{ type: Date, required: true },
    method: {
        type: String, required: true, enum: ["armed robbery", "tunnel", "inside job", "hostage taking", "cyber", "safe cracking"]
    },
	
    // amounts are in USD, so charts can add them up
    amountStolen: { type: Number, required: true, min: 0 },
    amountRecovered: {
        type: Number, min: 0,
        validate: {
            validator: function (value) { return value <= this.amountStolen; },
            message: "Recovered amount cannot be more than the stolen amount"
        }
    },
    description: { type: String, required: true },
    participants: [{
        robber: { type: Schema.Types.ObjectId, ref: "Robber", required: true },
        role:   { type: String, required: true }
    }],
    outcome: {
        caught:        { type: Boolean },
        sentenceYears: { type: Number, min: 0 }
    },
    source: { type: String }
}, { timestamps: true });

const Heist = mongoose.model("Heist", heistSchema);

module.exports = Heist;