const express = require("express");
const cors = require("cors");
const fs = require("fs");
const cron = require("node-cron");

const app = express();
app.use(cors());

const TEAMS = ["Sky Chargers", "Bounce Titans", "Trampo Hawks", "Air Strikers"];
let season = 1;
let day = 1;
let standings = TEAMS.map(team => ({ name: team, points: 0 }));

const saveData = () => fs.writeFileSync("data.json", JSON.stringify({ season, day, standings }, null, 2));
const loadData = () => {
  if (fs.existsSync("data.json")) {
    const data = JSON.parse(fs.readFileSync("data.json"));
    season = data.season;
    day = data.day;
    standings = data.standings;
  }
};
loadData();

const randomScore = () => Math.floor(Math.random() * 6);

const playDay = () => {
  console.log(`=== Jour ${day} Saison ${season} ===`);
  const results = [];

  for (let i = 0; i < TEAMS.length; i += 2) {
    const team1 = TEAMS[i];
    const team2 = TEAMS[i + 1];
    const score1 = randomScore();
    const score2 = randomScore();

    let points1 = 0, points2 = 0;
    if (score1 > score2) points1 = 3;
    else if (score1 < score2) points2 = 3;
    else points1 = points2 = 1;

    standings.find(t => t.name === team1).points += points1;
    standings.find(t => t.name === team2).points += points2;

    results.push({ team1, score1, points1, team2, score2, points2 });
    console.log(`${team1} ${score1} (${points1}pts) - ${score2} (${points2}pts) ${team2}`);
  }

  day++;
  if (day > 20) {
    const winner = standings.reduce((a, b) => (a.points > b.points ? a : b));
    console.log(`🏆 Saison ${season} terminée ! Vainqueur : ${winner.name}`);
    season++;
    day = 1;
    standings = TEAMS.map(team => ({ name: team, points: 0 }));
  }

  saveData();
  return results;
};

// Cron à 21h45 Paris
cron.schedule("45 21 * * *", () => {
  console.log("⏰ Simulation quotidienne Aéroball en cours...");
  playDay();
}, { timezone: "Europe/Paris" });

// Endpoints
app.get("/standings", (req, res) => res.json({ season, day, standings }));
app.get("/play", (req, res) => res.json({ season, day, results: playDay(), standings }));

app.listen(3000, () => console.log("Server Aéroball running on port 3000"));
