require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");

const Robber = require("./models/robber");
const Heist = require("./models/heist");
const Bank = require("./models/bank");
const Gang = require("./models/gang");

const app = express();
const dbURI = process.env.MONGODB_URI;

app.set("view engine", "ejs");

// middleware
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));

// connect to DB, then listen
mongoose.connect(dbURI)
    .then((result) => {
        console.log("Connected to MongoDB");
        app.listen(process.env.PORT || 3000);
    })
    .catch((error) => console.log(error));

// routes
app.get("/", (request, response) => {
    Robber.find().sort({ createdAt: -1 })
        .then((result) => response.render("index", { title: "Home", robbers: result }))
        .catch((error) => {
            console.log(error);
            response.status(500).send("Could not load robbers");
        });
});

// details page of one robber, found by the id in the address
app.get("/robbers/:id", (request, response) => {
    const id = request.params.id;

    // populate("gangs") replaces the gang ids with the real gang documents
    Robber.findById(id).populate("gangs")
        .then((result) => {
            // no robber with that id: show the 404 page
            if (!result) {
                return response.status(404).render("404", { title: "404" });
            }
            // the heists this robber took part in (with their bank)
            return Heist.find({ "participants.robber": id }).populate("bank")
                .then((heists) => response.render("robber", { title: result.name, robber: result, heists: heists }));
        })
        .catch((error) => {
            console.log(error);   // shows the real error in the terminal
            response.status(404).render("404", { title: "404" });
        });
});

// shows the "Report a robber" form page
app.get("/report", (request, response) => {
    response.render("report", { title: "Report a robber" });
});

// deletes one robber and answers with JSON (called by fetch in robber.ejs)
app.delete("/robbers/:id", (request, response) => {
    const id = request.params.id;

    Robber.findByIdAndDelete(id)
        .then((result) => {
            // MongoDB has no cascade, so remove the robber from the heists too
            return Heist.updateMany({}, { $pull: { participants: { robber: id } } });
        })
        .then((result) => response.json({ redirect: "/" }))
        .catch((error) => {
            console.log(error);
            response.status(500).json({ error: "Could not delete robber" });
        });
});

// saves the edit form (a form can only send GET or POST, so we use POST here)
app.post("/robbers/:id", (request, response) => {
    const id = request.params.id;
    const { name, nationality, birthYear, status, image, bio } = request.body;

    const changes = { name, nationality, birthYear, status, bio };

    // an empty image name would break the picture, so keep the old one
    if (image) {
        changes.image = image;
    }

    // runValidators: updates skip the schema checks unless we ask for them
    Robber.findByIdAndUpdate(id, changes, { runValidators: true })
        .then((result) => response.redirect(`/robbers/${id}`))
        .catch((error) => {
            console.log(error);
            response.status(500).send("Could not update robber");
        });
});

// shows the charts page
app.get("/charts", (request, response) => {
    response.render("charts", { title: "Charts" });
});

// data for the chart: sends JSON, not a page (called by fetch in javaScript.js)
app.get("/api/stats/stolen", (request, response) => {
    Heist.find().sort({ date: 1 }).select("title date amountStolen")
        .then((result) => response.json(result))
        .catch((error) => {
            console.log(error);
            response.status(500).json({ error: "Could not load chart data" });
        });
});

// receives the report form and saves the new robber in the database
app.post("/robbers", (request, response) => {
    const data = request.body;

    // empty optional fields would override the schema defaults, so remove them
    Object.keys(data).forEach((key) => {
        if (data[key] === "") {
            delete data[key];
        }
    });

    const robber = new Robber(data);

    robber.save()
        .then((result) => response.redirect("/"))
        .catch((error) => {
            console.log(error);
            response.status(500).send("Could not save robber");
        });
});

app.get("/api/stats/status", (request, response) => {
    // $group puts the robbers with the same status together and counts them
    Robber.aggregate([
        { $group: { _id: "$status", total: { $sum: 1 } } },
        { $sort: { total: -1 } }
    ])
        .then((result) => response.json(result))
        .catch((error) => {
            console.log(error);
            response.status(500).json({ error: "Could not load chart data" });
        });
});

// counts the heists for each method, sends JSON
app.get("/api/stats/methods", (request, response) => {
    // $group puts the heists with the same method together and counts them
    Heist.aggregate([
        { $group: { _id: "$method", total: { $sum: 1 } } },
        { $sort: { total: -1 } }
    ])
        .then((result) => response.json(result))
        .catch((error) => {
            console.log(error);
            response.status(500).json({ error: "Could not load chart data" });
        });
});

// counts the robbers in each gang, sends JSON
app.get("/api/stats/gangs", (request, response) => {
    Robber.aggregate([
        // $unwind makes one document for each gang of a robber
        { $unwind: "$gangs" },
        // $group counts the robbers for each gang id
        { $group: { _id: "$gangs", total: { $sum: 1 } } },
        // $lookup gets the gang name from the gangs collection
        { $lookup: { from: "gangs", localField: "_id", foreignField: "_id", as: "gang" } },
        { $unwind: "$gang" },
        { $project: { _id: 0, name: "$gang.name", total: 1 } },
        { $sort: { total: -1 } }
    ])
        .then((result) => response.json(result))
        .catch((error) => {
            console.log(error);
            response.status(500).json({ error: "Could not load chart data" });
        });
});

// heists page: all heists with their bank and gang details
app.get("/heists", (request, response) => {
    Heist.find().sort({ date: -1 }).populate("bank").populate("gang")
        .then((result) => {
            response.render("heists", { title: "Heists", heists: result });
        })
        .catch((error) => {
            console.log(error);
            response.status(404).render("404", { title: "404" });
        });
});

// 404 handler always stays LAST
app.use((request, response) => {
    response.status(404).render("404", { title: "404" });
});