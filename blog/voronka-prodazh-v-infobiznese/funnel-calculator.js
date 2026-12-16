(() => {
  const calculator = document.querySelector("[data-funnel-calculator]");
  const fields = [...calculator.querySelectorAll("input")];
  const defaults = fields.map((field) => field.value);
  const results = calculator.querySelector("[data-funnel-results]");
  const error = calculator.querySelector("[data-funnel-error]");
  const outputs = [...results.querySelectorAll("[data-result]")];
  const formatters = {
    count: new Intl.NumberFormat("ru-RU", { useGrouping: "min2", maximumFractionDigits: 2 }),
    money: new Intl.NumberFormat("ru-RU", { useGrouping: "min2", maximumFractionDigits: 0 }),
    percent: new Intl.NumberFormat("ru-RU", { useGrouping: "min2", maximumFractionDigits: 1 }),
  };
  const units = { count: "", money: "\u00a0₽", percent: "%" };
  const rules = {
    nonnegative: "Введите число от 0.",
    positive: "Введите число больше 0.",
    percent: "Введите число от 0 до 100.",
    signed: "Введите число.",
  };

  function readNumber(field) {
    const text = field.value.trim();
    if (!/^[+-]?(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)(?:[,.]\d+)?$/.test(text)) return null;
    const value = Number(text.replace(/[ \u00a0\u202f]/g, "").replace(",", "."));
    if (!Number.isFinite(value)) return null;
    if (field.dataset.rule === "positive" && value <= 0) return null;
    if (field.dataset.rule === "nonnegative" && value < 0) return null;
    if (field.dataset.rule === "percent" && (value < 0 || value > 100)) return null;
    return value;
  }

  function divide(numerator, denominator) {
    return denominator === 0 ? null : numerator / denominator;
  }

  function update() {
    const values = fields.map(readNumber);
    const invalid = values.indexOf(null);
    fields.forEach((field, index) => {
      field.setAttribute("aria-invalid", String(values[index] === null));
    });
    if (invalid !== -1) {
      const field = fields[invalid];
      error.textContent = `${field.previousElementSibling.textContent}. ${rules[field.dataset.rule]}`;
      results.hidden = true;
      return;
    }

    const [budget, registrationCost, attendance, qualification, payment, price, margin, fixed] = values;
    const registrations = budget / registrationCost;
    const participants = registrations * (attendance / 100);
    const qualified = participants * (qualification / 100);
    const buyers = qualified * (payment / 100);
    const revenue = buyers * price;
    const roas = divide(revenue, budget);
    const drr = divide(budget, revenue);
    const figures = {
      registrations, participants, qualified, buyers,
      participantCost: divide(budget, participants),
      qualifiedCost: divide(budget, qualified),
      buyerCost: divide(budget, buyers),
      revenue,
      roas: roas === null ? null : roas * 100,
      drr: drr === null ? null : drr * 100,
      profit: buyers * margin - budget - fixed,
    };

    if (Object.values(figures).some((value) => value !== null && !Number.isFinite(value))) {
      error.textContent = "Слишком большие значения для расчёта. Уменьшите введённые числа.";
      results.hidden = true;
      return;
    }

    error.textContent = "";
    outputs.forEach((output) => {
      const value = figures[output.dataset.result];
      const unit = output.dataset.unit;
      output.textContent = value === null
        ? "не рассчитывается"
        : formatters[unit].format(value === 0 ? 0 : value) + units[unit];
    });
    results.hidden = false;
  }

  calculator.addEventListener("input", update);
  calculator.querySelector("button").addEventListener("click", () => {
    fields.forEach((field, index) => { field.value = defaults[index]; });
    update();
  });
  update();
  calculator.hidden = false;
})();
