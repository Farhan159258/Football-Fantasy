// Generates src/data/players.ts from a curated list of 100 real, well-known
// footballers. Ratings/prices/stats are illustrative approximations for
// gameplay purposes, not official data — club/position/nationality are
// accurate as of this dataset's last update, but transfers happen constantly,
// so treat these as "close enough for a demo" rather than a live feed.
const fs = require("fs");
const path = require("path");

// tier: 1 = world-class superstar, 2 = elite starter, 3 = strong squad player, 4 = solid depth
const RAW = [
  // --- Goalkeepers (12) ---
  ["Thibaut Courtois", "Real Madrid", "GK", "Belgium", 33, 1],
  ["Alisson Becker", "Liverpool", "GK", "Brazil", 33, 1],
  ["Ederson", "Manchester City", "GK", "Brazil", 32, 2],
  ["Marc-André ter Stegen", "FC Barcelona", "GK", "Germany", 33, 2],
  ["Gianluigi Donnarumma", "Manchester City", "GK", "Italy", 27, 1],
  ["Jan Oblak", "Atletico Madrid", "GK", "Slovenia", 33, 2],
  ["Manuel Neuer", "Bayern Munich", "GK", "Germany", 40, 2],
  ["Mike Maignan", "AC Milan", "GK", "France", 30, 2],
  ["David Raya", "Arsenal", "GK", "Spain", 30, 2],
  ["Emiliano Martínez", "Aston Villa", "GK", "Argentina", 33, 2],
  ["Yassine Bounou", "Al-Hilal", "GK", "Morocco", 34, 4],
  ["André Onana", "Manchester United", "GK", "Cameroon", 30, 4],

  // --- Defenders (28) ---
  ["Virgil van Dijk", "Liverpool", "DEF", "Netherlands", 34, 1],
  ["Rúben Dias", "Manchester City", "DEF", "Portugal", 28, 1],
  ["William Saliba", "Arsenal", "DEF", "France", 24, 1],
  ["Antonio Rüdiger", "Real Madrid", "DEF", "Germany", 32, 2],
  ["Éder Militão", "Real Madrid", "DEF", "Brazil", 27, 2],
  ["Marquinhos", "Paris Saint-Germain", "DEF", "Brazil", 31, 2],
  ["Kim Min-jae", "Bayern Munich", "DEF", "South Korea", 29, 2],
  ["Alessandro Bastoni", "Inter Milan", "DEF", "Italy", 26, 2],
  ["Josko Gvardiol", "Manchester City", "DEF", "Croatia", 24, 1],
  ["Achraf Hakimi", "Paris Saint-Germain", "DEF", "Morocco", 27, 1],
  ["Trent Alexander-Arnold", "Real Madrid", "DEF", "England", 27, 1],
  ["Kyle Walker", "Manchester City", "DEF", "England", 35, 4],
  ["Theo Hernández", "AC Milan", "DEF", "France", 28, 2],
  ["Alphonso Davies", "Bayern Munich", "DEF", "Canada", 25, 2],
  ["Jules Koundé", "FC Barcelona", "DEF", "France", 27, 2],
  ["Pau Cubarsí", "FC Barcelona", "DEF", "Spain", 19, 2],
  ["Dean Huijsen", "Real Madrid", "DEF", "Spain", 21, 3],
  ["Gabriel Magalhães", "Arsenal", "DEF", "Brazil", 28, 2],
  ["Ben White", "Arsenal", "DEF", "England", 28, 3],
  ["John Stones", "Manchester City", "DEF", "England", 31, 4],
  ["Nathan Aké", "Manchester City", "DEF", "Netherlands", 30, 4],
  ["Lucas Hernández", "Paris Saint-Germain", "DEF", "France", 30, 4],
  ["Giovanni Di Lorenzo", "Napoli", "DEF", "Italy", 32, 4],
  ["Alessandro Buongiorno", "Napoli", "DEF", "Italy", 26, 4],
  ["Milan Škriniar", "Fenerbahçe", "DEF", "Slovakia", 30, 4],
  ["Manuel Akanji", "Manchester City", "DEF", "Switzerland", 30, 4],
  ["Nico Schlotterbeck", "Borussia Dortmund", "DEF", "Germany", 26, 3],
  ["Ronald Araújo", "FC Barcelona", "DEF", "Uruguay", 26, 2],

  // --- Midfielders (32) ---
  ["Kevin De Bruyne", "Napoli", "MID", "Belgium", 34, 1],
  ["Rodri", "Manchester City", "MID", "Spain", 29, 1],
  ["Jude Bellingham", "Real Madrid", "MID", "England", 22, 1],
  ["Pedri", "FC Barcelona", "MID", "Spain", 23, 1],
  ["Gavi", "FC Barcelona", "MID", "Spain", 21, 2],
  ["Federico Valverde", "Real Madrid", "MID", "Uruguay", 27, 1],
  ["Declan Rice", "Arsenal", "MID", "England", 26, 1],
  ["Martin Ødegaard", "Arsenal", "MID", "Norway", 27, 1],
  ["Bruno Fernandes", "Manchester United", "MID", "Portugal", 31, 2],
  ["Jamal Musiala", "Bayern Munich", "MID", "Germany", 23, 1],
  ["Florian Wirtz", "Liverpool", "MID", "Germany", 23, 1],
  ["Aurélien Tchouaméni", "Real Madrid", "MID", "France", 25, 2],
  ["Eduardo Camavinga", "Real Madrid", "MID", "France", 23, 2],
  ["Frenkie de Jong", "FC Barcelona", "MID", "Netherlands", 28, 2],
  ["Nicolò Barella", "Inter Milan", "MID", "Italy", 28, 2],
  ["Hakan Çalhanoğlu", "Inter Milan", "MID", "Turkey", 32, 2],
  ["Alexis Mac Allister", "Liverpool", "MID", "Argentina", 27, 2],
  ["Dominik Szoboszlai", "Liverpool", "MID", "Hungary", 25, 2],
  ["Ryan Gravenberch", "Liverpool", "MID", "Netherlands", 24, 2],
  ["Enzo Fernández", "Chelsea", "MID", "Argentina", 25, 2],
  ["Moisés Caicedo", "Chelsea", "MID", "Ecuador", 24, 2],
  ["Cole Palmer", "Chelsea", "MID", "England", 23, 1],
  ["Mason Mount", "Manchester United", "MID", "England", 27, 4],
  ["Scott McTominay", "Napoli", "MID", "Scotland", 29, 2],
  ["Warren Zaïre-Emery", "Paris Saint-Germain", "MID", "France", 20, 2],
  ["Vitinha", "Paris Saint-Germain", "MID", "Portugal", 26, 2],
  ["João Neves", "Paris Saint-Germain", "MID", "Portugal", 21, 2],
  ["Ilkay Gündoğan", "Manchester City", "MID", "Germany", 35, 4],
  ["Mikel Merino", "Arsenal", "MID", "Spain", 29, 4],
  ["Sandro Tonali", "Newcastle United", "MID", "Italy", 26, 2],
  ["Bruno Guimarães", "Newcastle United", "MID", "Brazil", 28, 2],
  ["Youri Tielemans", "Aston Villa", "MID", "Belgium", 28, 4],

  // --- Forwards (28) ---
  ["Lionel Messi", "Inter Miami", "FWD", "Argentina", 38, 1],
  ["Cristiano Ronaldo", "Al-Nassr", "FWD", "Portugal", 41, 2],
  ["Kylian Mbappé", "Real Madrid", "FWD", "France", 27, 1],
  ["Erling Haaland", "Manchester City", "FWD", "Norway", 25, 1],
  ["Mohamed Salah", "Liverpool", "FWD", "Egypt", 33, 1],
  ["Vinícius Júnior", "Real Madrid", "FWD", "Brazil", 25, 1],
  ["Bukayo Saka", "Arsenal", "FWD", "England", 24, 1],
  ["Ousmane Dembélé", "Paris Saint-Germain", "FWD", "France", 28, 1],
  ["Rafael Leão", "AC Milan", "FWD", "Portugal", 26, 2],
  ["Khvicha Kvaratskhelia", "Paris Saint-Germain", "FWD", "Georgia", 25, 2],
  ["Viktor Gyökeres", "Arsenal", "FWD", "Sweden", 27, 1],
  ["Harry Kane", "Bayern Munich", "FWD", "England", 32, 1],
  ["Lautaro Martínez", "Inter Milan", "FWD", "Argentina", 28, 1],
  ["Robert Lewandowski", "FC Barcelona", "FWD", "Poland", 37, 2],
  ["Ademola Lookman", "Atalanta", "FWD", "Nigeria", 28, 2],
  ["Nico Williams", "Athletic Bilbao", "FWD", "Spain", 23, 2],
  ["Lamine Yamal", "FC Barcelona", "FWD", "Spain", 18, 1],
  ["Julián Álvarez", "Atletico Madrid", "FWD", "Argentina", 25, 1],
  ["Alexander Isak", "Liverpool", "FWD", "Sweden", 26, 1],
  ["Anthony Gordon", "Newcastle United", "FWD", "England", 24, 2],
  ["Phil Foden", "Manchester City", "FWD", "England", 25, 2],
  ["Jack Grealish", "Everton", "FWD", "England", 30, 4],
  ["Marcus Rashford", "FC Barcelona", "FWD", "England", 28, 2],
  ["Antoine Griezmann", "Atletico Madrid", "FWD", "France", 34, 2],
  ["Serhou Guirassy", "Borussia Dortmund", "FWD", "Guinea", 29, 2],
  ["Randal Kolo Muani", "Juventus", "FWD", "France", 26, 4],
  ["Victor Osimhen", "Galatasaray", "FWD", "Nigeria", 26, 2],
  ["Darwin Núñez", "Al-Hilal", "FWD", "Uruguay", 26, 4],
];

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

const TIER_RATING = {
  1: [92, 97],
  2: [85, 91],
  3: [78, 84],
  4: [70, 77],
};

function priceFromRating(rating) {
  // Calibrated against a 700m squad budget: ~97 rating -> ~200m, ~90 -> ~115m,
  // ~85 -> ~85m, ~78 -> ~45m, ~70 -> ~10m. Leaves real room to strategize —
  // a full 15-player squad of the cheapest available players costs well
  // under budget, while a squad of several superstars is a genuine stretch.
  const raw = 0.15 * Math.pow(rating - 60, 2) - 5;
  return Math.max(4, Math.round(raw * 2) / 2);
}

function slug(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

let id = 1;
const players = RAW.map(([name, club, position, nationality, age, tier]) => {
  const [lo, hi] = TIER_RATING[tier];
  const rating = rand(lo, hi);
  const price = priceFromRating(rating);

  // Career-length-informed appearances, then goals/assists scaled by position + tier.
  const careerYears = Math.max(1, age - 18);
  const appearances = Math.min(700, Math.round(careerYears * rand(24, 42)));
  const tierMultiplier = { 1: 1.0, 2: 0.8, 3: 0.55, 4: 0.35 }[tier];

  let goals = 0;
  let assists = 0;
  if (position === "FWD") {
    goals = Math.round(appearances * rand(35, 55) / 100 * tierMultiplier);
    assists = Math.round(appearances * rand(10, 22) / 100 * tierMultiplier);
  } else if (position === "MID") {
    goals = Math.round(appearances * rand(8, 20) / 100 * tierMultiplier);
    assists = Math.round(appearances * rand(15, 30) / 100 * tierMultiplier);
  } else if (position === "DEF") {
    goals = Math.round(appearances * rand(1, 6) / 100 * tierMultiplier);
    assists = Math.round(appearances * rand(3, 10) / 100 * tierMultiplier);
  }

  const player = {
    id: `p${String(id).padStart(3, "0")}`,
    name,
    club,
    position,
    nationality,
    age,
    rating,
    price,
    photoUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(slug(name))}&backgroundType=gradientLinear`,
    goals,
    assists,
    appearances,
  };
  id++;
  return player;
});

players.sort((a, b) => b.rating - a.rating);

const tsHeader = `// Curated dataset of 100 real, well-known footballers.
// Ratings, prices, and career stats are illustrative approximations for
// gameplay balance — not official figures — and club rosters may have
// changed since this dataset was last generated. Player photos use
// generated initials avatars rather than real photographs.
// Regenerate with: npm run generate:players (see scripts/gen-players.js)
import type { Player } from "@/types";

export const players: Player[] = `;

const tsBody = JSON.stringify(players, null, 2);

fs.writeFileSync(
  path.join(__dirname, "..", "src", "data", "players.ts"),
  tsHeader + tsBody + ";\n"
);

console.log(`Generated ${players.length} real players.`);