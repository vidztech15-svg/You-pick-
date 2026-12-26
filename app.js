(() => {
  const $ = (selector) => document.querySelector(selector);
  const optionForm = $("#optionForm");
  const optionInput = $("#optionInput");
  const optionList = $("#optionList");
  const emptyState = $("#emptyState");
  const countPill = $("#countPill");
  const pickButton = $("#pickButton");
  const pickHint = $("#pickHint");
  const resultCard = $("#resultCard");
  const winnerText = $("#winnerText");
  const historySection = $("#historySection");
  const historyList = $("#historyList");
  const noRepeat = $("#noRepeat");
  const toast = $("#toast");

  let options = [];
  let previousPicks = [];
  let history = [];
  let currentWinner = "";
  let toastTimer;

  const presets = {
    food: ["Jollof rice", "Shawarma", "Amala", "Pizza", "Fried rice"],
    movies: ["Comedy", "Action", "Thriller", "Romance", "Documentary"],
    plans: ["Beach", "Cinema", "Game night", "Dinner out", "Stay in"],
    chores: ["Wash the plates", "Sweep the room", "Take out the rubbish", "Do the laundry"]
  };

  function notify(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  }

  function render() {
    optionList.innerHTML = "";
    emptyState.hidden = options.length > 0;
    options.forEach((option, index) => {
      const item = document.createElement("li");
      item.className = "option-chip";
      const label = document.createElement("span");
      label.textContent = option;
      const remove = document.createElement("button");
      remove.className = "remove-option";
      remove.type = "button";
      remove.textContent = "×";
      remove.setAttribute("aria-label", `Remove ${option}`);
      remove.addEventListener("click", () => {
        options.splice(index, 1);
        render();
      });
      item.append(label, remove);
      optionList.append(item);
    });
    countPill.textContent = `${options.length} ${options.length === 1 ? "option" : "options"}`;
    pickButton.disabled = options.length < 2;
    pickHint.textContent = options.length < 2
      ? "Add at least 2 options. We'll handle the hard part."
      : "Your options are in. Ready when you are.";
    if (currentWinner && !options.includes(currentWinner)) {
      resultCard.hidden = true;
      currentWinner = "";
    }
  }

  function addOption(value) {
    const clean = value.trim().replace(/\s+/g, " ");
    if (!clean) return;
    if (options.some(item => item.toLowerCase() === clean.toLowerCase())) {
      notify("That option is already on the list.");
      return;
    }
    if (options.length >= 50) {
      notify("Let's keep it to 50 options.");
      return;
    }
    options.push(clean);
    optionInput.value = "";
    render();
    optionInput.focus();
  }

  function pick() {
    let pool = options.slice();
    if (noRepeat.checked && pool.length > 1) {
      const remaining = pool.filter(item => !previousPicks.includes(item));
      if (remaining.length) pool = remaining;
      else previousPicks = [];
    }
    const winner = pool[Math.floor(Math.random() * pool.length)];
    currentWinner = winner;
    previousPicks.push(winner);
    winnerText.textContent = winner;
    resultCard.hidden = false;
    resultCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
    history.unshift({ winner, time: new Date() });
    history = history.slice(0, 8);
    renderHistory();
    pickButton.innerHTML = '<span class="pick-spark">✳</span><span>PICK AGAIN</span><span class="pick-arrow">↗</span>';
  }

  function renderHistory() {
    historySection.hidden = history.length === 0;
    historyList.innerHTML = "";
    history.forEach(entry => {
      const li = document.createElement("li");
      const name = document.createElement("span");
      name.textContent = entry.winner;
      const time = document.createElement("time");
      time.textContent = entry.time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      li.append(name, time);
      historyList.append(li);
    });
  }

  optionForm.addEventListener("submit", event => {
    event.preventDefault();
    addOption(optionInput.value);
  });

  document.querySelectorAll("[data-preset]").forEach(button => {
    button.addEventListener("click", () => {
      options = presets[button.dataset.preset].slice();
      previousPicks = [];
      currentWinner = "";
      resultCard.hidden = true;
      pickButton.innerHTML = '<span class="pick-spark">✳</span><span>PICK FOR ME</span><span class="pick-arrow">↗</span>';
      render();
    });
  });

  pickButton.addEventListener("click", pick);
  $("#againButton").addEventListener("click", pick);
  $("#clearButton").addEventListener("click", () => {
    options = [];
    previousPicks = [];
    currentWinner = "";
    resultCard.hidden = true;
    pickButton.innerHTML = '<span class="pick-spark">✳</span><span>PICK FOR ME</span><span class="pick-arrow">↗</span>';
    render();
    optionInput.focus();
  });
  $("#clearHistory").addEventListener("click", () => {
    history = [];
    renderHistory();
  });

  $("#shareButton").addEventListener("click", async () => {
    const text = `YOU PICK decided: ${currentWinner} ✳\nToo many options? Let YOU PICK make the call.`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "YOU PICK made the call!", text });
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        notify("Result copied. Share it with your people!");
      } else {
        const area = document.createElement("textarea");
        area.value = text;
        document.body.append(area);
        area.select();
        document.execCommand("copy");
        area.remove();
        notify("Result copied. Share it with your people!");
      }
    } catch (error) {
      if (error.name !== "AbortError") notify("Couldn't share just now. Try again.");
    }
  });

  $("#themeToggle").addEventListener("click", () => {
    document.body.classList.toggle("dark");
    $("#themeToggle").textContent = document.body.classList.contains("dark") ? "☾" : "☼";
  });

  $("#year").textContent = new Date().getFullYear();
  render();
})();