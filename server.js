const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();

// Middlewares
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

// Using file name to match your specified layout description
const FILE_NAME = "patient-register.txt";

/* HOME PAGE */
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

/* ADD PATIENT */
app.post("/add-patient", (req, res) => {
    const {
        name,
        age,
        gender,
        dob,
        phone,
        address,
        disease
    } = req.body;

    /* BASIC VALIDATION */
    if (!name || !age || !gender || !dob || !phone || !address || !disease) {
        return res.status(400).send("<h2>All fields are required.</h2>");
    }

    // Creating a clean JSON object per line for scalable storage parsing
    const patientObj = {
        name,
        age,
        gender,
        dob,
        phone,
        address,
        disease,
        registeredOn: new Date().toLocaleString()
    };

    const patientData = JSON.stringify(patientObj) + "\n";

    fs.appendFile(FILE_NAME, patientData, (err) => {
        if (err) {
            return res.status(500).send("<h2>Error saving patient data.</h2>");
        }

        // Redirects to the homepage with a success parameter to trigger the alert banner
        res.redirect("/?success=true");
    });
});

/* VIEW PATIENTS */
app.get("/patients", (req, res) => {
    fs.readFile(FILE_NAME, "utf8", (err, data) => {
        // Handle cases where file doesn't exist yet or is empty
        if (err || !data.trim()) {
            return res.send(`
                <html>
                <head>
                    <title>Patient Records</title>
                    <link rel="stylesheet" href="style.css">
                </head>
                <body>
                    <nav>
                        <div class="logo">🏥 LifeLine Hospital</div>
                        <ul>
                            <li><a href="/">Home</a></li>
                            <li><a href="/patients">Patients</a></li>
                        </ul>
                    </nav>
                    <h1 style="text-align:center; margin-top:100px; color:#023e8a;">No patient records found.</h1>
                    <div style="text-align:center;">
                        <a class="back-link" href="/" style="display:inline-block; margin-top:20px;">Back to Home</a>
                    </div>
                </body>
                </html>
            `);
        }

        // Split text lines and map valid entries back to pure JavaScript Objects
        const lines = data.trim().split("\n");
        let tableRows = "";

        lines.forEach(line => {
            if (!line) return;
            try {
                const patient = JSON.parse(line);
                tableRows += `
                    <tr>
                        <td><strong>${patient.name}</strong></td>
                        <td>${patient.age}</td>
                        <td>${patient.gender}</td>
                        <td>${patient.dob}</td>
                        <td>${patient.phone}</td>
                        <td>${patient.address}</td>
                        <td><span class="disease-tag">${patient.disease}</span></td>
                    </tr>
                `;
            } catch (e) {
                // Skips parsing failures if formatting anomalies slip in
                console.error("Error parsing log line entry", e);
            }
        });

        res.send(`
        <html>
        <head>
            <title>Patient Records</title>
            <link rel="stylesheet" href="style.css">
        </head>
        <body>
            <nav>
                <div class="logo">🏥 LifeLine Hospital Dashboard</div>
                <ul>
                    <li><a href="/">Home</a></li>
                    <li><a href="/patients">Patients</a></li>
                </ul>
            </nav>

            <h1 style="margin-top: 40px;">🏥 Current Admitted Patient Directory</h1>

            <div class="table-container">
                <table class="records-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Age</th>
                            <th>Gender</th>
                            <th>DOB</th>
                            <th>Phone</th>
                            <th>Address</th>
                            <th>Condition/Disease</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${tableRows}
                    </tbody>
                </table>
            </div>

            <div style="text-align: center; margin-bottom: 40px;">
                <a href="/" class="back-link">← Admit Another Patient</a>
            </div>
        </body>
        </html>
        `);
    });
});

/* START SERVER */
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port http://localhost:${PORT}`);
});