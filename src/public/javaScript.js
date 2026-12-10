// delete a robber
const deleteBtnElement = document.getElementById("deleteBtn");

// the button only exists on the details page, so check first
if (deleteBtnElement) {
    deleteBtnElement.addEventListener("click", (e) => {
        // ask first, so a robber is not deleted by accident
        if (!confirm("Delete this robber?")) {
            return;
        }

        // the address of the delete route, with the id stored on the button
        const backEndPoint = `/robbers/${deleteBtnElement.dataset.id}`;

        // fetch sends the DELETE request, the server answers with JSON
        fetch(backEndPoint, { method: "DELETE" })
            .then((response) => response.json())
            .then((responseJson) => window.location.href = responseJson.redirect)
            .catch((error) => console.log(error));
    });
}

// ---------- edit a robber (details page) ----------
const editBtnElement = document.getElementById("editBtn");
const cancelBtnElement = document.getElementById("cancelBtn");
const viewRobberDivElement = document.getElementById("viewRobber");
const editRobberDivElement = document.getElementById("editRobber");

// these elements only exist on the details page, so check first
if (editBtnElement) {
    // Edit: hide the details and show the form
    editBtnElement.addEventListener("click", (e) => {
        viewRobberDivElement.hidden = true;
        editRobberDivElement.hidden = false;
    });

    // Cancel: hide the form and show the details again
    cancelBtnElement.addEventListener("click", (e) => {
        editRobberDivElement.hidden = true;
        viewRobberDivElement.hidden = false;
    });
}

// ---------- charts page ----------
const stolenChartElement = document.getElementById("stolenChart");

// the canvas only exists on the charts page, so check first
if (stolenChartElement) {
    // text and lines that look good on the dark background
    Chart.defaults.color = "#aab4cf";
    Chart.defaults.borderColor = "#26314d";

    loadStolenChart();
}

async function loadStolenChart() {
    try {
        // AJAX: ask the server for the data
        const response = await fetch("/api/stats/stolen");

        if (!response.ok) {
            throw new Error("HTTP " + response.status);
        }

        const heists = await response.json();

        // draw the bar chart: one bar for each heist
        new Chart(stolenChartElement, {
            type: "bar",
            data: {
                labels: heists.map((heist) => heist.title),
                datasets: [{
                    label: "Stolen (USD)",
                    data: heists.map((heist) => heist.amountStolen),
                    backgroundColor: "#1e90ff"
                }]
            },
            options: {
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        // show 9000000 as $9,000,000
                        ticks: {
                            callback: (value) => "$" + value.toLocaleString("en-US")
                        }
                    }
                }
            }
        });

    } catch (error) {
        console.log(error);
    }
}

// ---------- charts page: robbers by status ----------
const statusChartElement = document.getElementById("statusChart");

// the canvas only exists on the charts page, so check first
if (statusChartElement) {
    loadStatusChart();
}

async function loadStatusChart() {
    try {
        // AJAX: ask the server for the data
        const response = await fetch("/api/stats/status");

        if (!response.ok) {
            throw new Error("HTTP " + response.status);
        }

        const statuses = await response.json();

        // one colour for each status (same colours as the badges)
        const colours = {
            "caught": "#1c9d5a",
            "at large": "#d93a3a",
            "released": "#3b82ff",
            "deceased": "#7d89ad",
            "unknown": "#555555"
        };

        // draw the doughnut chart: one slice for each status
        new Chart(statusChartElement, {
            type: "doughnut",
            data: {
                labels: statuses.map((item) => item._id),
                datasets: [{
                    data: statuses.map((item) => item.total),
                    backgroundColor: statuses.map((item) => colours[item._id]),
                    borderColor: "#111a33"
                }]
            }
        });

    } catch (error) {
        console.log(error);
    }
}

// ---------- charts page: heists by method ----------
const methodChartElement = document.getElementById("methodChart");

// the canvas only exists on the charts page
if (methodChartElement) {
    loadMethodChart();
}

async function loadMethodChart() {
    try {
        // AJAX: ask the server for the data
        const response = await fetch("/api/stats/methods");

        if (!response.ok) {
            throw new Error("HTTP " + response.status);
        }

        const methods = await response.json();

        // draw the pie chart: one slice for each method
        new Chart(methodChartElement, {
            type: "pie",
            data: {
                labels: methods.map((item) => item._id),
                datasets: [{
                    data: methods.map((item) => item.total),
                    backgroundColor: ["#3b82ff", "#1c9d5a", "#d93a3a", "#e0a82e", "#8e5bd9", "#2bb3c0"],
                    borderColor: "#111a33"
                }]
            }
        });

    } catch (error) {
        console.log(error);
    }
}

// ---------- charts page: robbers per gang ----------
const gangChartElement = document.getElementById("gangChart");

// the canvas only exists on the charts page
if (gangChartElement) {
    loadGangChart();
}

async function loadGangChart() {
    try {
        // AJAX: ask the server for the data
        const response = await fetch("/api/stats/gangs");

        if (!response.ok) {
            throw new Error("HTTP " + response.status);
        }

        const gangs = await response.json();

        // draw the bar chart: one bar for each gang
        new Chart(gangChartElement, {
            type: "bar",
            data: {
                labels: gangs.map((item) => item.name),
                datasets: [{
                    label: "Robbers",
                    data: gangs.map((item) => item.total),
                    backgroundColor: "#1e90ff"
                }]
            },
            options: {
                plugins: { legend: { display: false } },
                // whole numbers only on the y axis
                scales: { y: { ticks: { stepSize: 1 } } }
            }
        });

    } catch (error) {
        console.log(error);
    }
}