require("dotenv").config();
const mongoose = require("mongoose");
const Bank = require("./models/bank");
const Gang = require("./models/gang");
const Robber = require("./models/robber");
const Heist = require("./models/heist");

// Data taken from the Wikipedia articles listed in each heist's "source" field

async function seed() {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB");

    // start from empty collections
    await Heist.deleteMany({});
    await Robber.deleteMany({});
    await Gang.deleteMany({});
    await Bank.deleteMany({});

    const banks = await Bank.insertMany([
        { name: "United California Bank", city: "Laguna Niguel", country: "United States" },
        { name: "Ocean National Bank", city: "New York City", country: "United States" },
        { name: "Seafirst Bank", city: "Lakewood", country: "United States" },
        { name: "Bank of America", city: "New York City", country: "United States" }
    ]);

    const gangs = await Gang.insertMany([
        { name: "Dinsio crew", country: "United States",
          description: "Burglary crew led by Amil Dinsio that robbed the United California Bank vault in 1972." },
        { name: "George Leonidas Leslie's gang", country: "United States",
          description: "Gang behind the 1869 Ocean National Bank robbery in New York City." },
        { name: "Trenchcoat Robbers", country: "United States",
          description: "Name given by the FBI to the robbers behind the 1997 Seafirst Bank robbery." }
    ]);

    // [name, nationality, birthYear, status, gang, bio]
    // null = not known. Some birth years are approximate.
    const robberData = [
        ["Amil Dinsio", "American", 1936, "caught", "Dinsio crew", "Leader and mastermind of the 1972 United California Bank burglary."],
        ["James Dinsio", "American", 1929, "caught", "Dinsio crew", "Brother of Amil Dinsio; explosives expert who designed the burglary tools."],
        ["Harry Barber", "American", 1941, "caught", "Dinsio crew", "Nephew of Amil Dinsio and crew member in the 1972 burglary."],
        ["Ronald Barber", "American", null, "caught", "Dinsio crew", "Nephew of Amil Dinsio and crew member in the 1972 burglary."],
        ["Charles Mulligan", "American", null, "caught", "Dinsio crew", "Brother-in-law of Amil Dinsio; acted as driver and lookout."],
        ["Phil Christopher", "American", 1942, "caught", "Dinsio crew", "Alarm expert who disarmed the bank alarm."],
        ["Charles Broeckel", "American", null, "unknown", "Dinsio crew", "Helped break open the safe deposit boxes; later testified against the crew in exchange for immunity."],

        ["George Leonidas Leslie", "American", 1842, "unknown", "George Leonidas Leslie's gang", "Leader and planner of the 1869 Ocean National Bank robbery."],
        ["Billy Porter", "American", 1850, "unknown", "George Leonidas Leslie's gang", "Getaway carriage driver in the 1869 robbery."],
        ["Gilbert Yost", "American", null, "unknown", "George Leonidas Leslie's gang", "Lookout in the 1869 robbery."],
        ["Jimmy Hope", "Irish-American", 1836, "unknown", "George Leonidas Leslie's gang", "Lookout in the 1869 robbery."],
        ["Johnny Dobbs", "American", null, "unknown", "George Leonidas Leslie's gang", "Entered the bank and opened the safe."],
        ["Johnny Irving", "American", null, "unknown", "George Leonidas Leslie's gang", "Insider who worked as a cleaner and let the gang in. Born in the 1840s or 1850s (exact year not known)."],
        ["John \"Red\" Leary", "American", 1840, "unknown", "George Leonidas Leslie's gang", "Entered the bank during the 1869 robbery."],
        ["Thomas \"Shang\" Draper", "American", 1839, "unknown", "George Leonidas Leslie's gang", "Lookout in the 1869 robbery."],

        ["Billy Kirkpatrick", "American", 1940, "caught", "Trenchcoat Robbers", "One of the two robbers in the 1997 Seafirst robbery; aged 57 at the time."],
        ["Ray Bowman", "American", 1943, "caught", "Trenchcoat Robbers", "One of the two robbers in the 1997 Seafirst robbery; aged 53 at the time."],

        ["Ralph Guarino", null, null, "caught", null, "Planner of the 1998 Bank of America robbery; later became an FBI informant."],
        ["Salvatore Calciano", null, null, "unknown", null, "World Trade Center worker who provided information and an employee ID badge."],
        ["Richie Gillette", "American", 1958, "caught", null, "Robber in the 1998 robbery; aged 39 at the time."],
        ["Melvin Folk", "American", 1954, "caught", null, "Robber in the 1998 robbery; aged 44 at the time."],
        ["Mike Reed", "American", 1963, "caught", null, "Robber in the 1998 robbery; aged 34 at the time."],

        ["Michael Kerrigan", "American", 1843, "unknown", "George Leonidas Leslie's gang", "Member of the Leslie gang in the 1869 Ocean National Bank robbery."]
    ];

    const robbers = await Robber.insertMany(robberData.map(([name, nationality, birthYear, status, gang, bio]) => ({
        name,
        // undefined fields are skipped by Mongoose
        nationality: nationality || undefined,
        birthYear: birthYear || undefined,
        status,
        bio,
        gangs: gang ? [gangs.find((g) => g.name === gang)._id] : []
    })));

    // helpers to find ids by name
    const bankId = (name) => banks.find((b) => b.name === name)._id;
    const gangId = (name) => gangs.find((g) => g.name === name)._id;
    const robberId = (name) => robbers.find((r) => r.name === name)._id;
    const crew = (list) => list.map(([name, role]) => ({ robber: robberId(name), role }));

    await Heist.insertMany([
        {
            title: "United California Bank burglary",
            bank: bankId("United California Bank"),
            gang: gangId("Dinsio crew"),
            date: new Date("1972-03-27"),
            method: "safe cracking",
            amountStolen: 9000000,
            description: "The crew blasted through the vault roof with dynamite, disarmed the alarm and broke open safe deposit boxes. Only some of the money was recovered.",
            participants: crew([
                ["Amil Dinsio", "leader"], ["James Dinsio", "explosives expert"],
                ["Harry Barber", "crew member"], ["Ronald Barber", "crew member"],
                ["Charles Mulligan", "driver and lookout"], ["Phil Christopher", "alarm expert"],
                ["Charles Broeckel", "muscle"]
            ]),
            outcome: { caught: true },
            source: "https://en.wikipedia.org/wiki/United_California_Bank_burglary"
        },
        {
            title: "Ocean National Bank robbery",
            bank: bankId("Ocean National Bank"),
            gang: gangId("George Leonidas Leslie's gang"),
            // June 1869: the exact day is not stated, 1 June is a placeholder
            date: new Date("1869-06-01"),
            method: "safe cracking",
            amountStolen: 768880,
            description: "With insider help the gang drilled into the vault from a rented basement over a weekend in June 1869. Amount is in 1869 dollars.",
            participants: crew([
                ["George Leonidas Leslie", "leader and planner"], ["Billy Porter", "getaway driver"],
                ["Gilbert Yost", "lookout"], ["Jimmy Hope", "lookout"],
                ["Johnny Dobbs", "safe opener"], ["Johnny Irving", "insider (cleaner)"],
                ["John \"Red\" Leary", "bank entry"], ["Thomas \"Shang\" Draper", "lookout"]
            ]),
            source: "https://en.wikipedia.org/wiki/Ocean_National_Bank_robbery"
        },
        {
            title: "Seafirst Bank robbery",
            bank: bankId("Seafirst Bank"),
            gang: gangId("Trenchcoat Robbers"),
            date: new Date("1997-02-10"),
            method: "armed robbery",
            amountStolen: 4461681,
            description: "Two robbers with drawn guns bound three employees and took cash from the vault of the Lakewood branch.",
            participants: crew([
                ["Billy Kirkpatrick", "robber"], ["Ray Bowman", "robber"]
            ]),
            outcome: { caught: true, sentenceYears: 15 },
            source: "https://en.wikipedia.org/wiki/Seafirst_Bank_robbery"
        },
        {
            title: "1998 Bank of America robbery",
            bank: bankId("Bank of America"),
            date: new Date("1998-01-14"),
            method: "armed robbery",
            amountStolen: 1600000,
            description: "Three men robbed guards delivering cash at the Bank of America in the World Trade Center North Tower, with insider help from a WTC worker.",
            participants: crew([
                ["Ralph Guarino", "planner"], ["Salvatore Calciano", "insider"],
                ["Richie Gillette", "robber"], ["Melvin Folk", "robber"], ["Mike Reed", "robber"]
            ]),
            outcome: { caught: true },
            source: "https://en.wikipedia.org/wiki/1998_Bank_of_America_robbery"
        }
    ]);

    console.log("Seed finished");
    await mongoose.disconnect();
}

seed().catch((error) => {
    console.log(error);
    mongoose.disconnect();
});