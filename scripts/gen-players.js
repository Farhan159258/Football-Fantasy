const path = require('path');
// One-off generator script: produces src/data/players.ts with 100 mock players.
const fs = require('fs');

const clubs = [
  "Manchester City", "Arsenal", "Liverpool", "Manchester United", "Chelsea",
  "Tottenham Hotspur", "Real Madrid", "FC Barcelona", "Bayern Munich",
  "Paris Saint-Germain", "Juventus", "Inter Milan", "AC Milan", "Napoli",
  "Borussia Dortmund", "Atletico Madrid", "Newcastle United", "Aston Villa",
  "AFC Ajax", "Benfica",
];

const nationalities = [
  "England", "Spain", "France", "Germany", "Brazil", "Argentina", "Portugal",
  "Netherlands", "Italy", "Belgium", "Croatia", "Uruguay", "Norway", "Senegal",
  "Nigeria", "Morocco", "Japan", "South Korea", "USA", "Poland",
];

const firstNames = [
  "Lucas", "Mateo", "Diego", "Kai", "Marco", "Andres", "Theo", "Rafael",
  "Bruno", "Leon", "Hugo", "Noah", "Elias", "Tomas", "Victor", "Adam",
  "Igor", "Sami", "Malik", "Oscar", "Felix", "Ivan", "Pedro", "Ramon",
  "Jonas", "Erik", "Mats", "Dario", "Nico", "Ola",
];

const lastNames = [
  "Silva", "Fernandez", "Mueller", "Novak", "Costa", "Rossi", "Nilsson",
  "Kowalski", "Dubois", "Santos", "Almeida", "Berg", "Haas", "Moreno",
  "Okafor", "Diallo", "Tanaka", "Park", "Johnson", "Smith", "Garcia",
  "Lindqvist", "Petrov", "Vidal", "Correia", "Bakker", "Larsen", "Pereira",
  "Schmidt", "Kovac",
];

const positions = ["GK", "DEF", "MID", "FWD"];
const positionCounts = { GK: 12, DEF: 30, MID: 38, FWD: 20 }; // sums to 100

function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function pick(arr) { return arr[rand(0, arr.length - 1)]; }
function priceFromRating(rating) {
  // Non-linear: higher rated players cost disproportionately more
  const base = Math.pow(rating - 55, 2) * 0.015;
  return Math.max(4.0, Math.round((base + rand(0, 3)) * 10) / 10);
}

let id = 1;
const players = [];

for (const position of positions) {
  for (let i = 0; i < positionCounts[position]; i++) {
    const rating = rand(58, 91);
    const age = rand(17, 36);
    const appearances = rand(5, 300);
    const goals = position === "GK" ? 0 : Math.round(appearances * (position === "FWD" ? rand(2, 8) / 10 : position === "MID" ? rand(1, 4) / 10 : rand(0, 2) / 10));
    const assists = position === "GK" ? 0 : Math.round(appearances * (position === "MID" ? rand(1, 5) / 10 : rand(0, 3) / 10));
    const name = `${pick(firstNames)} ${pick(lastNames)}`;
    players.push({
      id: `p${String(id).padStart(3, "0")}`,
      name,
      club: pick(clubs),
      position,
      nationality: pick(nationalities),
      age,
      rating,
      price: priceFromRating(rating),
      photoUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundType=gradientLinear`,
      goals,
      assists,
      appearances,
    });
    id++;
  }
}

// Sort by rating desc for a nicer default order
players.sort((a, b) => b.rating - a.rating);

const tsHeader = `// Auto-generated mock player dataset (100 players).
// Regenerate with: node gen_players.js (see scripts/README for details)
import type { Player } from "@/types";

export const players: Player[] = `;

const tsBody = JSON.stringify(players, null, 2);

fs.writeFileSync(path.join(__dirname, "..", "src", "data", "players.ts"), tsHeader + tsBody + ";\n");
console.log(`Generated ${players.length} players.`);
