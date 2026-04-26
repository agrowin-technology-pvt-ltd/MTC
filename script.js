const baseURL = "https://script.google.com/macros/s/AKfycbwTbhAKJvS01ygEZpZVxNdDqQWRP8Pev3PbqzSfrOo_oxJmzFbxb3YKPMJfrkJN9YaC/exec";

let sheets = [];
let index = 0;

// 🔹 Get all sheets
async function getSheets() {
  try {
    const res = await fetch(baseURL + "?list=true");
    sheets = await res.json();

    if (!sheets || sheets.length === 0) {
      document.getElementById("sheetTitle").innerText = "No Bus Data Found";
      return;
    }

    loadData(sheets[index]);

  } catch (err) {
    console.error("Sheet Load Error:", err);
  }
}

// 🔹 Load data + depot
async function loadData(sheet) {
  try {

    sheet = sheet.trim(); // 🔥 important fix

    // ✅ Fetch both in parallel (faster)
    const [tableRes, depotRes] = await Promise.all([
      fetch(baseURL + "?sheet=" + sheet),
      fetch(baseURL + "?depot=" + sheet)
    ]);

    const data = await tableRes.json();
    let depotName = await depotRes.text();

    // 🔥 Fix bad values
    if (!depotName || depotName === "NOT_FOUND" || depotName === "UNKNOWN") {
      depotName = "N/A";
    }

    // ✅ Set title
   
    document.getElementById("sheetTitle").innerText =
      "Fleet Number : " + sheet + "        "+ "   |  Depot Name: " + depotName;

    // =========================
    // 🔹 TABLE HEADER
    // =========================
    let headers = data[0] || [];
    let headerHTML = "<tr>";

    for (let i = 0; i < headers.length; i++) {
      headerHTML += "<th>" + headers[i] + "</th>";
    }

    headerHTML += "</tr>";
    document.querySelector("thead").innerHTML = headerHTML;

    // =========================
    // 🔹 TABLE BODY
    // =========================
    let rows = "";

    for (let i = 1; i < data.length; i++) {

      let row = "<tr>";

      for (let j = 0; j < data[i].length; j++) {

        let value = data[i][j] || "";

        // ✅ Date formatting (safe)
        if ((j === 1 || j === 2 || j === 4 || j === 5) && value) {
          let parsed = Date.parse(value);
          if (!isNaN(parsed)) {
            value = new Date(parsed).toLocaleString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
              hour12: true
            });
          }
        }

        // ✅ Trip Duration fix
        if (j === 7 && value && !isNaN(value)) {
          value = (value * 24 * 60).toFixed(1) + " mins";
        }

        row += "<td>" + value + "</td>";
      }

      row += "</tr>";
      rows += row;
    }

    document.getElementById("tableBody").innerHTML = rows;

  } catch (err) {
    console.error("Data Load Error:", err);
    document.getElementById("sheetTitle").innerText = "Error loading data";
  }
}

// 🔹 Slide next
function nextSlide() {
  if (sheets.length === 0) return;
  index = (index + 1) % sheets.length;
  loadData(sheets[index]);
}

// 🔹 Slide prev
function prevSlide() {
  if (sheets.length === 0) return;
  index = (index - 1 + sheets.length) % sheets.length;
  loadData(sheets[index]);
}

// 🔹 Auto slide
setInterval(nextSlide, 5000);

// 🔹 Start
getSheets();