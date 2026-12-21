const STORAGE_KEY = "knightly-progress-v1";

const initialState = {
  solved: false,
  minutes: 80,
  streak: 3,
  selected: null,
};

function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return { ...initialState, ...saved };
  } catch {
    return { ...initialState };
  }
}

const progress = readProgress();
const boardElement = document.querySelector("#chessboard");
const toast = document.querySelector("#toast");
const puzzleMessage = document.querySelector("#puzzle-message");
let toastTimer;

const pieces = progress.solved
  ? { "a8": ["♖", "white"], "e1": ["♔", "white"], "e8": ["♚", "black"] }
  : { "a1": ["♖", "white"], "e1": ["♔", "white"], "a8": ["♜", "black"], "e8": ["♚", "black"] };

const views = {
  training: {
    eyebrow: "YOUR PERSONAL PLAN",
    title: "Daily training",
    description: "Small, focused sessions build the pattern recognition and confidence that show up in your games. Your plan mixes tactics, understanding, and reflection.",
    cards: [
      ["♞", "Tactics that stick", "Solve a few carefully chosen positions. Look for checks, captures, and threats before you move.", "Continue today's puzzles"],
      ["◈", "Learn one idea", "Understand the reason behind a good move—not just the move itself—with short, practical lessons.", "Continue the center lesson"],
      ["⌕", "Review and reflect", "A quick review after a game helps turn one mistake into a lesson you remember.", "Review your last game"],
    ],
    banner: "<strong>Today's plan: about 25 minutes.</strong> Take it at your own pace; consistency matters more than cramming.",
  },
  courses: {
    eyebrow: "LEARN WITH PURPOSE",
    title: "Courses for your next level",
    description: "Build a foundation that holds up at the board. Start with the ideas that matter most, then add depth as your understanding grows.",
    cards: [
      ["◈", "The opening principles", "Develop with purpose, fight for the center, and get your king to safety. 5 bite-sized lessons.", "Resume · Lesson 2"],
      ["♞", "Tactics: see the whole board", "Learn forks, pins, discovered attacks, and the habits that help you spot them in real games.", "Explore course"],
      ["♔", "Endgames made practical", "Learn king activity, pawn races, and the essential checkmates you can rely on.", "Explore course"],
    ],
    banner: "<strong>Learn ideas, not just moves.</strong> Grandmasters build on fundamentals: calculation, evaluation, and patient decision-making.",
  },
  openings: {
    eyebrow: "PLAY THE FIRST MOVES WITH CONFIDENCE",
    title: "Opening study",
    description: "A good opening gets your pieces into the game and gives you a plan. Focus on the why behind each setup instead of trying to memorize everything.",
    cards: [
      ["♙", "As White: build a strong center", "Simple principles for 1. e4 and 1. d4, with plans you can understand and reuse.", "Study the basics"],
      ["♟", "As Black vs 1. e4", "Meet the most common first move with sound development and clear middlegame ideas.", "Explore responses"],
      ["♟", "As Black vs 1. d4", "Choose a reliable setup and learn how to challenge White's center.", "Explore responses"],
    ],
    banner: "<strong>Study the position, not a script.</strong> If you understand development and king safety, you'll know what to do when your opponent surprises you.",
  },
  endgames: {
    eyebrow: "MAKE THE ADVANTAGE COUNT",
    title: "Endgame practice",
    description: "Fewer pieces means every tempo matters. Learn to activate your king, create passed pawns, and convert the positions you worked hard to reach.",
    cards: [
      ["♔", "Essential checkmates", "Practice king and queen, and king and rook versus a lone king until they feel natural.", "Practice checkmates"],
      ["♙", "King and pawn endings", "Learn opposition, the square rule, and how to escort a pawn to promotion.", "Study pawn endings"],
      ["♖", "Rook endings", "Discover active rook principles and the defensive ideas that save half-points.", "Explore rook endings"],
    ],
    banner: "<strong>Make your king a piece.</strong> In the endgame, an active king is often the difference between a draw and a win.",
  },
  progress: {
    eyebrow: "NOTICE HOW FAR YOU'VE COME",
    title: "Your progress",
    description: "Improvement takes time, and your habits are the part you control. Celebrate showing up, then use each game and puzzle as feedback for what to practice next.",
    cards: [
      ["◷", `${progress.minutes} minutes practiced`, "Your weekly goal is 120 minutes. Keep a steady rhythm and your learning will compound.", "Keep practicing"],
      ["♞", `${progress.solved ? "1" : "0"} puzzles solved today`, "Tactics are pattern recognition. A thoughtful attempt teaches more than a rushed guess.", "Try today's puzzle"],
      ["✦", `${progress.streak} day streak`, "You've made time for chess several days in a row. A short session today keeps the habit alive.", "Start a session"],
    ],
    banner: "<strong>Grandmaster is a journey, not a promise.</strong> Keep learning, play thoughtful games, and measure progress in the quality of your decisions.",
  },
  saved: {
    eyebrow: "KEEP YOUR FAVORITES CLOSE",
    title: "Saved lessons",
    description: "Your saved lessons will live here, ready whenever you want to revisit an idea.",
    cards: [
      ["♡", "No saved lessons yet", "Save a course or lesson when you want to return to it later.", "Browse courses"],
    ],
    banner: "<strong>A good habit:</strong> after a lesson, try to spot the idea in one of your own games.",
  },
};

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      solved: progress.solved,
      minutes: progress.minutes,
      streak: progress.streak,
    }));
  } catch {
    showToast("Progress couldn't be saved in this browser.", true);
  }
  updateProgressUI();
}

function updateProgressUI() {
  document.querySelector("#minutes-count").textContent = progress.minutes;
  const percent = Math.min(100, Math.round((progress.minutes / 120) * 100));
  document.querySelector("#goal-percent").textContent = `${percent}%`;
  document.querySelector(".goal-ring").style.background = `conic-gradient(#4d8c68 0 ${percent}%, #e8efe9 ${percent}% 100%)`;
  document.querySelector("#streak-count").textContent = progress.streak;
  document.querySelector("#puzzle-status").textContent = progress.solved ? "Completed ✓" : "4 puzzles";
}

function renderBoard() {
  boardElement.replaceChildren();
  for (let rank = 8; rank >= 1; rank -= 1) {
    for (let file = 0; file < 8; file += 1) {
      const squareName = `${String.fromCharCode(97 + file)}${rank}`;
      const piece = pieces[squareName];
      const square = document.createElement("button");
      square.type = "button";
      square.className = `square ${(rank + file) % 2 === 0 ? "light" : "dark"}`;
      square.setAttribute("role", "gridcell");
      square.setAttribute("aria-label", `${squareName}${piece ? `, ${piece[1]} ${piece[0]}` : ""}`);
      if (piece) {
        square.textContent = piece[0];
        square.classList.add(`${piece[1]}-piece`);
      }
      if (progress.selected === squareName) square.classList.add("selected");
      if (progress.selected === "a1" && squareName === "a8") square.classList.add("capture-target");
      if (squareName === "a1" && pieces.a8 === undefined) square.classList.add("last-move");
      square.addEventListener("click", () => selectSquare(squareName));
      boardElement.append(square);
    }
  }
}

function selectSquare(squareName) {
  if (progress.solved) return;
  if (progress.selected === "a1" && squareName === "a8") {
    delete pieces.a1;
    pieces.a8 = ["♖", "white"];
    progress.selected = null;
    progress.solved = true;
    progress.minutes = Math.min(120, progress.minutes + 5);
    puzzleMessage.textContent = "Rxa8+! You win the rook and give check.";
    renderBoard();
    saveProgress();
    showToast("Brilliant! The rook was undefended.");
    return;
  }
  if (squareName === "a1" && pieces.a1) {
    progress.selected = progress.selected === squareName ? null : squareName;
    puzzleMessage.textContent = progress.selected ? "Now capture the rook on a8." : "White to move. Find the winning capture.";
    renderBoard();
    return;
  }
  if (progress.selected) {
    progress.selected = null;
    puzzleMessage.textContent = "Not quite. Look for a piece you can win safely.";
    renderBoard();
    showToast("Try again: can your rook capture the rook on a8?", true);
    window.setTimeout(() => {
      if (!progress.solved && !progress.selected) puzzleMessage.textContent = "White to move. Find the winning capture.";
    }, 2200);
  }
}

function showToast(message, isError = false) {
  toast.textContent = message;
  toast.classList.toggle("error", isError);
  toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2600);
}

function showView(viewName) {
  const dashboard = document.querySelector("#dashboard-view");
  const alternate = document.querySelector("#alternate-view");
  const view = views[viewName];
  if (!view) return;
  document.querySelectorAll("[data-view]").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === viewName);
  });
  document.querySelector("#breadcrumb-current").textContent = view.title;
  dashboard.classList.add("hidden");
  alternate.classList.remove("hidden");
  alternate.innerHTML = `
    <p class="alt-eyebrow">${view.eyebrow}</p>
    <h1>${view.title}</h1>
    <p class="alt-description">${view.description}</p>
    <div class="alt-grid">${view.cards.map(([icon, title, description, action]) => `
      <article class="alt-card">
        <div class="alt-card-icon" aria-hidden="true">${icon}</div>
        <h3>${title}</h3>
        <p>${description}</p>
        <button class="alt-action" data-alt-action="${action}">${action} →</button>
      </article>`).join("")}
    </div>
    <div class="alt-banner">${view.banner}</div>`;
  alternate.querySelectorAll("[data-alt-action]").forEach((button) => {
    button.addEventListener("click", () => handleAction(button.dataset.altAction));
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showDashboard() {
  document.querySelectorAll("[data-view]").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === "overview");
  });
  document.querySelector("#breadcrumb-current").textContent = "Overview";
  document.querySelector("#dashboard-view").classList.remove("hidden");
  document.querySelector("#alternate-view").classList.add("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function handleAction(action) {
  if (action.includes("puzzle") || action.includes("tactics")) {
    showDashboard();
    document.querySelector("#puzzle-card").scrollIntoView({ behavior: "smooth", block: "center" });
    document.querySelector("#chessboard button").focus({ preventScroll: true });
  } else if (action.includes("course") || action.includes("lesson") || action.includes("Study") || action.includes("Explore")) {
    showToast("Lesson ready — take it one idea at a time.");
  } else if (action.includes("game")) {
    showToast("Your game review is ready to explore.");
  } else {
    showToast("Your training session is ready.");
  }
}

document.querySelectorAll("[data-view]").forEach((button) => {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    button.dataset.view === "overview" ? showDashboard() : showView(button.dataset.view);
  });
});

document.querySelectorAll("[data-action]").forEach((button) => {
  button.addEventListener("click", () => {
    const action = button.dataset.action;
    if (action === "start-puzzle") {
      document.querySelector("#puzzle-card").scrollIntoView({ behavior: "smooth", block: "center" });
      boardElement.querySelector("button")?.focus({ preventScroll: true });
    } else if (action === "start-session") {
      document.querySelector("#daily-training").scrollIntoView({ behavior: "smooth", block: "start" });
      showToast("Your 25-minute training plan is ready.");
    } else if (action === "open-lesson") {
      showView("courses");
    } else if (action === "review-game") {
      showToast("Your last game is ready for review.");
    }
  });
});

document.querySelector("#hint-button").addEventListener("click", () => {
  puzzleMessage.textContent = "Hint: the rook on a1 has a clear path up the a-file.";
  if (!progress.solved) {
    progress.selected = "a1";
    renderBoard();
  }
});

document.querySelector("#today-date").textContent = new Intl.DateTimeFormat("en", {
  weekday: "short", month: "short", day: "numeric",
}).format(new Date());

renderBoard();
updateProgressUI();
if (progress.solved) puzzleMessage.textContent = "Rxa8+! You won the rook in today's puzzle.";
