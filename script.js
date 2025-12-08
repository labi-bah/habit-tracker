const calendar = document.getElementById("calendar");
const monthTitle = document.getElementById("monthTitle");
const habitListDiv = document.getElementById("habitList");
const habitNameInput = document.getElementById("habitName");
const habitGoalInput = document.getElementById("habitGoal");
const habitUnitInput = document.getElementById("habitUnit");
const habitIncrementInput = document.getElementById("habitIncrement");
const monthlySummaryDiv = document.getElementById("monthlySummary");

let currentDate = new Date();
let selectedDate = new Date();

let data = JSON.parse(localStorage.getItem("habitData")) || {};
let habits = JSON.parse(localStorage.getItem("habitList")) || [];

// Save
function save() {
  localStorage.setItem("habitData", JSON.stringify(data));
  localStorage.setItem("habitList", JSON.stringify(habits));
}

// Date key
function dateKey(d) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Add habit
function addHabit() {
  const name = habitNameInput.value.trim();
  const goal = Number(habitGoalInput.value);
  const unit = habitUnitInput.value.trim() || "";
  const increment = Number(habitIncrementInput.value) || 1;

  if (!name || !goal) return alert("Enter habit name and goal");

  habits.push({ name, goal, unit, increment });
  habitNameInput.value = "";
  habitGoalInput.value = "";
  habitUnitInput.value = "";
  habitIncrementInput.value = "";
  save();
  renderHabitList();
  renderMonthlySummary();
}

// Remove habit
function removeHabit(name) {
  habits = habits.filter(h => h.name !== name);
  for (let key in data) {
    if (data[key][name]) delete data[key][name];
  }
  save();
  renderHabitList();
  renderMonthlySummary();
}

// Render habits for selected day
function renderHabitList() {
  habitListDiv.innerHTML = "";
  const key = dateKey(selectedDate);
  if (!data[key]) data[key] = {};

  habits.forEach(h => {
    if (!data[key][h.name]) data[key][h.name] = { done: 0, goal: h.goal, unit: h.unit, increment: h.increment };

    const div = document.createElement("div");
    div.className = "habit-item";

    const span = document.createElement("span");
    span.innerText = `${h.name}: ${data[key][h.name].done} / ${h.goal} ${h.unit}`;
    div.appendChild(span);

    // PLUS
    const plusBtn = document.createElement("button");
    plusBtn.innerText = "＋";
    plusBtn.onclick = () => {
      data[key][h.name].done += h.increment;
      if (data[key][h.name].done > h.goal) data[key][h.name].done = h.goal;
      save();
      renderHabitList();
      renderMonthlySummary();
    };
    div.appendChild(plusBtn);

    // MINUS
    const minusBtn = document.createElement("button");
    minusBtn.innerText = "－";
    minusBtn.onclick = () => {
      data[key][h.name].done -= h.increment;
      if (data[key][h.name].done < 0) data[key][h.name].done = 0;
      save();
      renderHabitList();
      renderMonthlySummary();
    };
    div.appendChild(minusBtn);

    // Progress bar
    const barContainer = document.createElement("div");
    barContainer.className = "bar-container";
    const bar = document.createElement("div");
    bar.className = "bar";
    const percent = Math.min((data[key][h.name].done / h.goal) * 100, 100);
    bar.style.width = percent + "%";
    barContainer.appendChild(bar);
    div.appendChild(barContainer);

    // REMOVE button
    const removeBtn = document.createElement("button");
    removeBtn.innerText = "Remove";
    removeBtn.className = "remove";
    removeBtn.onclick = () => removeHabit(h.name);
    div.appendChild(removeBtn);

    habitListDiv.appendChild(div);
  });
}

// Calendar
function changeMonth(n) {
  currentDate.setMonth(currentDate.getMonth() + n);
  renderCalendar();
  renderMonthlySummary();
}

function renderCalendar() {
  calendar.innerHTML = "";
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const days = new Date(year, month + 1, 0).getDate();
  const todayKey = dateKey(new Date());

  for (let d = 1; d <= days; d++) {
    const dayDate = new Date(year, month, d);
    const key = dateKey(dayDate);

    const div = document.createElement("div");
    div.className = "day";
    div.innerText = d;

    if (key === todayKey) div.classList.add("today");
    if (key === dateKey(selectedDate)) div.classList.add("active");

    div.onclick = () => {
      selectedDate = dayDate;
      renderCalendar();
      renderHabitList();
      renderMonthlySummary();
    };

    calendar.appendChild(div);
  }

  monthTitle.innerText = currentDate.toLocaleString("default", { month: "long", year: "numeric" });
}

// Monthly summary
function renderMonthlySummary() {
  monthlySummaryDiv.innerHTML = "";
  if (!habits.length) return;

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const container = document.createElement("div");
  container.className = "summary-columns";

  const greenCol = document.createElement("div");
  greenCol.className = "green-column";
  greenCol.innerHTML = "<h4>Green ✅</h4>";

  const yellowCol = document.createElement("div");
  yellowCol.className = "yellow-column";
  yellowCol.innerHTML = "<h4>Yellow ⚠️</h4>";

  const redCol = document.createElement("div");
  redCol.className = "red-column";
  redCol.innerHTML = "<h4>Red ❌</h4>";

  habits.forEach(h => {
    let totalPercent = 0;
    let dayCount = 0;

    for (let d = 1; d <= daysInMonth; d++) {
      const key = dateKey(new Date(year, month, d));
      if (data[key] && data[key][h.name]) {
        const percent = Math.min(data[key][h.name].done / data[key][h.name].goal, 1);
        totalPercent += percent;
        dayCount++;
      }
    }

    const avgPercent = dayCount ? (totalPercent / dayCount) * 100 : 0;
    const p = document.createElement("p");
    p.innerText = `${h.name}: ${Math.round(avgPercent)}%`;

    if (avgPercent >= 80) greenCol.appendChild(p);
    else if (avgPercent >= 50) yellowCol.appendChild(p);
    else redCol.appendChild(p);
  });

  container.appendChild(greenCol);
  container.appendChild(yellowCol);
  container.appendChild(redCol);
  monthlySummaryDiv.appendChild(container);
}

// Initial render
renderCalendar();
renderHabitList();
renderMonthlySummary();
