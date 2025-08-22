// Budget Tracker – simple, robust, and class-friendly
(() => {
  // Elements
  const incomeEl = document.getElementById("income");
  const expenseEl = document.getElementById("expense");
  const balanceEl = document.getElementById("balance");
  const listEl = document.getElementById("transactions");
  const form = document.getElementById("transaction-form");
  const descEl = document.getElementById("desc");
  const amountEl = document.getElementById("amount");
  const typeEl = document.getElementById("type");
  const clearBtn = document.getElementById("clear");

  // Load state (handle old/bad data safely)
  let transactions = [];
  try {
    transactions = JSON.parse(localStorage.getItem("transactions")) || [];
    if (!Array.isArray(transactions)) transactions = [];
  } catch {
    transactions = [];
  }

  // Helpers
  const currency = (n) =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 2
    }).format(Number(n) || 0);

  function save() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }

  function updateSummary() {
    const income = transactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    const expense = transactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    incomeEl.textContent = currency(income);
    expenseEl.textContent = currency(expense);
    balanceEl.textContent = currency(income - expense);
  }

  function renderList() {
    listEl.innerHTML = "";
    if (transactions.length === 0) {
      const li = document.createElement("li");
      li.className = "empty";
      li.textContent = "No transactions yet.";
      listEl.appendChild(li);
      return;
    }

    transactions.forEach((t, i) => {
      const li = document.createElement("li");
      li.className = t.type;

      const desc = document.createElement("span");
      desc.textContent = t.desc;

      const amt = document.createElement("span");
      const sign = t.type === "income" ? "+" : "-";
      amt.textContent = `${sign}${Number(t.amount || 0).toFixed(2)}`;
      amt.className = "amount";

      const del = document.createElement("button");
      del.className = "del";
      del.setAttribute("aria-label", "Delete");
      del.textContent = "×";
      del.addEventListener("click", () => {
        transactions.splice(i, 1);
        save();
        renderList();
        updateSummary();
      });

      li.appendChild(desc);
      li.appendChild(amt);
      li.appendChild(del);
      listEl.appendChild(li);
    });
  }

  // Form submit
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const desc = descEl.value.trim();
    const amount = Number(amountEl.value);
    const type = typeEl.value;

    if (!desc || !amount || amount <= 0) {
      alert("Please enter a description and a positive amount.");
      return;
    }

    transactions.push({ desc, amount, type });
    save();
    renderList();
    updateSummary();
    form.reset();
    descEl.focus();
  });

  // Clear all
  clearBtn.addEventListener("click", () => {
    if (confirm("Clear all transactions?")) {
      transactions = [];
      save();
      renderList();
      updateSummary();
    }
  });

  // Init
  renderList();
  updateSummary();
})();
