"use strict";
const byId = id => document.getElementById(id);
const sections = ["menu", "setup", "game", "results", "info"];
function show(id) {
  sections.forEach(section => { byId(section).hidden = section !== id; });
  byId("message").textContent = "";
}
const roll = () => Math.floor(Math.random() * 6) + 1;
const newCard = () => Array.from({length: 4}, roll);
let players, cards, turn, selected;
function startGame(names) {
  players = names.map(name => ({name, score: 0, dice: Array.from({length: 6}, () => ({value: 0, card: -1}))}));
  cards = Array.from({length: 3}, newCard);
  turn = 0;
  show("game");
  beginTurn();
}
function beginTurn() {
  selected = -1;
  const dice = players[turn].dice;
  if (dice.every(d => d.card !== -1)) dice.forEach(d => { d.card = -1; });
  dice.forEach(d => { if (d.card === -1) d.value = roll(); });
  render();
}
function matches(cardIndex) {
  const used = new Set();
  return cards[cardIndex].map(value => {
    const index = players[turn].dice.findIndex((die, i) => die.card === cardIndex && die.value === value && !used.has(i));
    if (index !== -1) used.add(index);
    return index;
  });
}
function render() {
  byId("scores").replaceChildren();
  players.forEach((p, i) => {
    const box = document.createElement("div");
    box.className = "score" + (i === turn ? " active" : "");
    const name = document.createElement("span");
    name.textContent = p.name;
    const score = document.createElement("strong");
    score.textContent = p.score + " points";
    box.append(name, score);
    byId("scores").append(box);
  });
  byId("turn").textContent = players[turn].name + "'s turn";
  byId("cards").replaceChildren();
  cards.forEach((card, i) => {
    const box = document.createElement("div");
    box.className = "card";
    const title = document.createElement("strong");
    title.textContent = "Card " + (i + 1);
    const faces = document.createElement("div");
    faces.className = "faces";
    const found = matches(i);
    card.forEach((value, j) => {
      const face = document.createElement("span");
      face.className = "face" + (found[j] !== -1 ? " matched" : "");
      face.textContent = value;
      faces.append(face);
    });
    const status = document.createElement("small");
    status.textContent = found.filter(n => n !== -1).length + "/4 matched";
    const button = document.createElement("button");
    button.textContent = "Commit to card";
    button.disabled = selected === -1;
    button.onclick = () => commit(i);
    box.append(title, faces, status, button);
    byId("cards").append(box);
  });
  byId("dice").replaceChildren();
  players[turn].dice.forEach((die, i) => {
    if (die.card !== -1) return;
    const button = document.createElement("button");
    button.className = "die" + (selected === i ? " selected" : "");
    button.textContent = die.value;
    button.setAttribute("aria-label", "Die " + (i + 1) + ", value " + die.value);
    button.setAttribute("aria-pressed", String(selected === i));
    button.onclick = () => { selected = i; render(); };
    byId("dice").append(button);
  });
  byId("selection").textContent = selected === -1 ? "Select a die to continue." : "Die " + (selected + 1) + " selected.";
}
function commit(cardIndex) {
  if (selected < 0 || players[turn].dice[selected].card !== -1) return;
  players[turn].dice[selected].card = cardIndex;
  selected = -1;
  if (matches(cardIndex).every(i => i !== -1)) {
    players[turn].score += 10;
    cards[cardIndex] = newCard();
    players.forEach(p => p.dice.forEach(d => { if (d.card === cardIndex) d.card = -1; }));
    if (players[turn].score >= 40) {
      show("results");
      byId("winner").textContent = players[turn].name + " wins!";
      byId("finalScores").textContent = players.map(p => p.name + ": " + p.score).join(" · ");
      return;
    }
    const name = players[turn].name;
    nextTurn();
    byId("message").textContent = name + " completed a card and earned 10 points.";
  } else {
    render();
    if (players[turn].dice.every(d => d.card !== -1)) {
      byId("message").textContent = "All dice are committed. End your turn to pick them up on your next turn.";
    } else byId("message").textContent = "Die committed.";
  }
}
function nextTurn() {
  turn = 1 - turn;
  beginTurn();
}
byId("start").onclick = () => show("setup");
byId("names").onsubmit = event => {
  event.preventDefault();
  const names = [byId("name1").value.trim(), byId("name2").value.trim()];
  if (names.some(n => !n)) { byId("message").textContent = "Enter both player names."; return; }
  startGame(names);
};
document.querySelectorAll(".back").forEach(button => { button.onclick = () => show("menu"); });
byId("end").onclick = () => { nextTurn(); byId("message").textContent = ""; };
byId("quit").onclick = () => show("menu");
byId("rules").onclick = () => {
  show("info");
  byId("infoTitle").textContent = "Game rules";
  byId("infoBody").innerHTML = "<ol><li>Two players share three scoring cards, each containing four numbers.</li><li>On your turn, roll your uncommitted dice. Select a die and commit it to a card.</li><li>Match all four numbers on a card using distinct dice to earn 10 points. Duplicate numbers require separate dice.</li><li>Dice on incomplete cards stay committed. If all your dice are committed, pick them up at the start of your next turn.</li><li>When a card is completed, it is replaced and both players reclaim dice committed to it.</li><li>First to 40 points wins.</li></ol>";
};
byId("leaders").onclick = async () => {
  show("info");
  byId("infoTitle").textContent = "Leaderboard";
  const body = byId("infoBody");
  body.textContent = "Loading…";
  try {
    const response = await fetch("leaderboard.txt");
    if (!response.ok) throw new Error("Unable to load leaderboard");
    const lines = (await response.text()).trim().split(/\r?\n/);
    const table = document.createElement("table");
    const header = table.createTHead().insertRow();
    ["Position", "Player", "Wins"].forEach(label => { const th = document.createElement("th"); th.textContent = label; header.append(th); });
    const tbody = table.createTBody();
    lines.forEach(line => {
      const fields = line.split(",").map(s => s.trim());
      if (fields.length !== 3) return;
      const row = tbody.insertRow();
      fields.forEach(value => { row.insertCell().textContent = value; });
    });
    body.replaceChildren(table);
  } catch (error) { body.textContent = "Could not load leaderboard. Open the game through a web server or GitHub Pages."; }
};
