function disableBrowserSuggestions(root = document) {
      root.querySelectorAll("form, input, textarea").forEach(el => {
        el.setAttribute("autocomplete", "off");
      });
    }

    disableBrowserSuggestions();

    new MutationObserver(mutations => {
      mutations.forEach(mutation => {
        mutation.addedNodes.forEach(node => {
          if (node.nodeType === Node.ELEMENT_NODE) disableBrowserSuggestions(node);
        });
      });
    }).observe(document.body, { childList: true, subtree: true });

    // ── NAV ──
    const navBtns = document.querySelectorAll('.nav-btn');
    const pages = document.querySelectorAll('.page');

    function showPage(pageName, savePage = true) {
      const targetPage = document.getElementById('page-' + pageName);
      const targetButton = document.querySelector(`[data-page="${pageName}"]`);

      if (!targetPage || !targetButton) return;

      navBtns.forEach(b => b.classList.remove('active'));
      pages.forEach(p => p.classList.remove('active'));

      targetButton.classList.add('active');
      targetPage.classList.add('active');

      if (savePage) {
        localStorage.setItem("activeFinancePage", pageName);
      }
    }

    showPage("overview", false);

    navBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        showPage(btn.dataset.page);
      });
    });

    // ── DATA ──
    const categories = ["Food","Transport","Housing","Shopping","Entertainment","Health","School","Business","Subscriptions","Other"];
    const NAME_LIMIT = 25;
    const NOTE_LIMIT = 50;

    let expenses = [];
    let subscriptions = [];
    let reimbursements = [];
    let buyListItems = [];
    let deletedSubscriptionChargeKeys = [];
    let paymentHistoryRows = [];
    let budgets = [];
    let buylistArchivedItems = [];
    let collapsedMonths = JSON.parse(localStorage.getItem("collapsedMonths")) || {};
    let editingExpenseId = null;
    let editingSubscriptionId = null;
    let editingReimbursementId = null;
    let editingBuyItemId = null;
    let overviewFilterMode = "month";
    const _initNow = new Date();
    let overviewSelectedYear = String(_initNow.getFullYear());
    let overviewFilterValue = `${_initNow.getFullYear()}-${String(_initNow.getMonth()+1).padStart(2,"0")}`;
    let overviewChartMode = "expenses";
    let moneyCalendarMode = "month";
    let moneyCalendarDate = new Date(_initNow.getFullYear(), _initNow.getMonth(), 1);

    // ── DOM REFS ──
    const expenseForm = document.getElementById("expenseForm");
    const expenseName = document.getElementById("expenseName");
    const expenseAmount = document.getElementById("expenseAmount");
    const expenseMonth = document.getElementById("expenseMonth");
    const expenseDay = document.getElementById("expenseDay");
    const expenseYear = document.getElementById("expenseYear");
    const expenseCategory = document.getElementById("expenseCategory");
    const transactionType = document.getElementById("transactionType");
    const formTitle = document.getElementById("formTitle");
    const nameLabel = document.getElementById("nameLabel");
    const categoryGroup = document.getElementById("categoryGroup");
    const submitBtn = document.getElementById("submitBtn");
    const cancelExpenseEditBtn = document.getElementById("cancelExpenseEditBtn");
    const expenseNote = document.getElementById("expenseNote");
    const useTodayExpenseBtn = document.getElementById("useTodayExpenseBtn");

    const subscriptionForm = document.getElementById("subscriptionForm");
    const subscriptionFormTitle = document.getElementById("subscriptionFormTitle");
    const subscriptionName = document.getElementById("subscriptionName");
    const subscriptionCost = document.getElementById("subscriptionCost");
    const subscriptionBilling = document.getElementById("subscriptionBilling");
    const subscriptionMonth = document.getElementById("subscriptionMonth");
    const subscriptionDay = document.getElementById("subscriptionDay");
    const subscriptionYear = document.getElementById("subscriptionYear");
    const subscriptionNote = document.getElementById("subscriptionNote");
    const subscriptionSubmitBtn = document.getElementById("subscriptionSubmitBtn");
    const cancelSubscriptionEditBtn = document.getElementById("cancelSubscriptionEditBtn");
    const subscriptionList = document.getElementById("subscriptionList");
    const monthlySubscriptionTotal = document.getElementById("monthlySubscriptionTotal");
    const annualSubscriptionTotal = document.getElementById("annualSubscriptionTotal");
    const useTodaySubscriptionBtn = document.getElementById("useTodaySubscriptionBtn");
    const exportSubscriptionsCsvBtn = document.getElementById("exportSubscriptionsCsvBtn");
    const exportSubscriptionsJsonBtn = document.getElementById("exportSubscriptionsJsonBtn");
    const importSubscriptionsCsvBtn = document.getElementById("importSubscriptionsCsvBtn");
    const subscriptionImportModeSelect = document.getElementById("subscriptionImportModeSelect");
    const importSubscriptionsCsvInput = document.getElementById("importSubscriptionsCsvInput");
    const overviewModeTabs = document.getElementById("overviewModeTabs");
    const overviewPeriodOptions = document.getElementById("overviewPeriodOptions");
    const overviewFilterCaption = document.getElementById("overviewFilterCaption");
    const overviewYearSelect = document.getElementById("overviewYearSelect");
    const overviewThisMonthBtn = document.getElementById("overviewThisMonthBtn");
    const expenseChartTitle = document.getElementById("expenseChartTitle");
    const chartModeButtons = document.getElementById("chartModeButtons");
    const moneyCalendarTitle = document.getElementById("moneyCalendarTitle");
    const moneyCalendarCaption = document.getElementById("moneyCalendarCaption");
    const moneyCalendarGrid = document.getElementById("moneyCalendarGrid");
    const calendarModeTabs = document.getElementById("calendarModeTabs");
    const calendarMonthSelect = document.getElementById("calendarMonthSelect");
    const calendarYearSelect = document.getElementById("calendarYearSelect");
    const calendarPrevBtn = document.getElementById("calendarPrevBtn");
    const calendarNextBtn = document.getElementById("calendarNextBtn");

    const searchInput = document.getElementById("searchInput");
    const typeFilter = document.getElementById("typeFilter");
    const categoryFilter = document.getElementById("categoryFilter");
    const yearFilter = document.getElementById("yearFilter");
    const monthFilter = document.getElementById("monthFilter");
    const sortFilter = document.getElementById("sortFilter");
    const expenseList = document.getElementById("expenseList");
    const exportCsvBtn = document.getElementById("exportCsvBtn");
    const exportJsonBtn = document.getElementById("exportJsonBtn");
    const importCsvBtn = document.getElementById("importCsvBtn");
    const importModeSelect = document.getElementById("importModeSelect");
    const importCsvInput = document.getElementById("importCsvInput");
    const resetFiltersBtn = document.getElementById("resetFiltersBtn");
    const collapseAllBtn = document.getElementById("collapseAllBtn");
    const expandAllBtn = document.getElementById("expandAllBtn");

    const reimbursementForm = document.getElementById("reimbursementForm");
    const reimbursementFormTitle = document.getElementById("reimbursementFormTitle");
    const reimbursementFrom = document.getElementById("reimbursementFrom");
    const reimbursementAmount = document.getElementById("reimbursementAmount");
    const reimbursementStatus = document.getElementById("reimbursementStatus");
    const reimbursementMonth = document.getElementById("reimbursementMonth");
    const reimbursementDay = document.getElementById("reimbursementDay");
    const reimbursementYear = document.getElementById("reimbursementYear");
    const reimbursementFor = document.getElementById("reimbursementFor");
    const reimbursementNote = document.getElementById("reimbursementNote");
    const reimbursementSubmitBtn = document.getElementById("reimbursementSubmitBtn");
    const cancelReimbursementEditBtn = document.getElementById("cancelReimbursementEditBtn");
    const useTodayReimbursementBtn = document.getElementById("useTodayReimbursementBtn");
    const reimbursementList = document.getElementById("reimbursementList");
    const reimbursementOutstandingTotal = document.getElementById("reimbursementOutstandingTotal");
    const reimbursementPaidTotal = document.getElementById("reimbursementPaidTotal");

    const buyListForm = document.getElementById("buyListForm");
    const buyListFormTitle = document.getElementById("buyListFormTitle");
    const buyItemName = document.getElementById("buyItemName");
    const buyItemCost = document.getElementById("buyItemCost");
    const buyItemPriority = document.getElementById("buyItemPriority");
    const buyItemLink = document.getElementById("buyItemLink");
    const buyItemStore = document.getElementById("buyItemStore");
    const buyItemCategory = document.getElementById("buyItemCategory");
    const buyItemNote = document.getElementById("buyItemNote");
    const buyListSubmitBtn = document.getElementById("buyListSubmitBtn");
    const cancelBuyListEditBtn = document.getElementById("cancelBuyListEditBtn");

    const buyListItemsEl = document.getElementById("buyListItems");
    const buyListArchiveEl = document.getElementById("buyListArchive");
    const archiveCountEl = document.getElementById("archiveCount");
    const buyListMainView = document.getElementById("buyListMainView");
    const buyListArchiveView = document.getElementById("buyListArchiveView");

    document.getElementById("showArchiveBtn").addEventListener("click", () => {
      buyListMainView.style.display = "none";
      buyListArchiveView.style.display = "";
    });
    document.getElementById("showBuyListBtn").addEventListener("click", () => {
      buyListArchiveView.style.display = "none";
      buyListMainView.style.display = "";
    });
    const buyListTotal = document.getElementById("buyListTotal");
    const buyListCount = document.getElementById("buyListCount");

    // ── HELPERS ──
    function limitText(value, limit) { return String(value || "").trim().slice(0, limit); }

    function limitToTwoDecimals(input) {
      input.addEventListener("input", () => {
        let value = input.value.replace(/[^\d.]/g, "");
        const parts = value.split(".");
        if (parts.length > 2) value = parts[0] + "." + parts.slice(1).join("");
        const [whole, decimal] = value.split(".");
        if (decimal !== undefined) value = whole + "." + decimal.slice(0, 2);
        input.value = value;
      });
      input.addEventListener("blur", () => { if (input.value !== "") input.value = Number(input.value).toFixed(2); });
    }

    function limitToDecimalPlaces(input, places) {
      input.addEventListener("input", () => {
        input.value = input.value.replace(/[^0-9.]/g, "");
        const parts = input.value.split(".");
        if (parts.length > 2) input.value = parts[0] + "." + parts.slice(1).join("");
        const [whole, decimal] = input.value.split(".");
        if (decimal && decimal.length > places) input.value = whole + "." + decimal.slice(0, places);
      });
    }

    function onlyNumbers(input) { input.value = input.value.replace(/\D/g, ""); }

    function setupDateInputs(monthInput, dayInput, yearInput) {
      [monthInput, dayInput, yearInput].forEach(input => {
        input.addEventListener("input", () => {
          onlyNumbers(input);
          if (input === monthInput && input.value.length === 2) dayInput.focus();
          if (input === dayInput && input.value.length === 2) yearInput.focus();
        });
      });
    }

    function setDateInputsFromISO(isoDate, monthInput, dayInput, yearInput) {
      if (!isoDate) { monthInput.value = ""; dayInput.value = ""; yearInput.value = ""; return; }
      const [year, month, day] = isoDate.split("-");
      monthInput.value = month; dayInput.value = day; yearInput.value = year;
    }

    function getISOFromDateInputs(monthInput, dayInput, yearInput) {
      const month = Number(monthInput.value), day = Number(dayInput.value), year = Number(yearInput.value);
      if (!monthInput.value || !dayInput.value || !yearInput.value) return null;
      if (yearInput.value.length !== 4) return null;
      if (month < 1 || month > 12) return null;
      if (day < 1 || day > 31) return null;
      const testDate = new Date(year, month - 1, day);
      if (testDate.getFullYear() !== year || testDate.getMonth() !== month - 1 || testDate.getDate() !== day) return null;
      return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    }

    function setTodayDateInputs(monthInput, dayInput, yearInput) {
      const today = new Date();
      monthInput.value = String(today.getMonth() + 1).padStart(2, "0");
      dayInput.value = String(today.getDate()).padStart(2, "0");
      yearInput.value = String(today.getFullYear());
    }

    function parseLocalDate(dateString) { const [y,m,d] = dateString.split("-").map(Number); return new Date(y, m-1, d); }
    function formatLocalDate(date) { return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`; }
    function formatDateForDisplay(isoDate) { if (!isoDate) return ""; const [y,m,d] = isoDate.split("-"); return `${m}/${d}/${y}`; }
    function getLastDayOfMonth(year, monthIndex) { return new Date(year, monthIndex + 1, 0).getDate(); }

    function addMonthsClamped(startDate, monthsToAdd) {
      const y = startDate.getFullYear(), m = startDate.getMonth(), d = startDate.getDate();
      const targetMonthIndex = m + monthsToAdd;
      const targetYear = y + Math.floor(targetMonthIndex / 12);
      const normMonth = ((targetMonthIndex % 12) + 12) % 12;
      return new Date(targetYear, normMonth, Math.min(d, getLastDayOfMonth(targetYear, normMonth)));
    }

    function addYearsClamped(startDate, yearsToAdd) {
      const y = startDate.getFullYear() + yearsToAdd, m = startDate.getMonth(), d = startDate.getDate();
      return new Date(y, m, Math.min(d, getLastDayOfMonth(y, m)));
    }

    function normalizeMoney(value) { return Number(value || 0).toFixed(2); }
    function normalizeKeyPart(value) { return String(value || "").trim().toLowerCase(); }
    function buildSubscriptionChargeKey(sub, date) { return `${sub.id}-${sub.billing}-${date}`; }
    function buildFallbackSubscriptionChargeKey(sub, date) { return [normalizeKeyPart(sub.name), normalizeKeyPart(sub.billing), normalizeMoney(sub.cost), date].join("-"); }

    function getSubscriptionChargeDates(subscription) {
      const today = new Date(); today.setHours(0,0,0,0);
      const startDate = parseLocalDate(subscription.startDate); startDate.setHours(0,0,0,0);
      if (startDate > today) return [];
      const chargeDates = [];
      let index = 0;
      while (true) {
        const chargeDate = subscription.billing === "Annually" ? addYearsClamped(startDate, index) : addMonthsClamped(startDate, index);
        chargeDate.setHours(0,0,0,0);
        if (chargeDate > today) break;
        chargeDates.push(formatLocalDate(chargeDate));
        index++;
      }
      return chargeDates;
    }

    function getCategoryPillClass(category) { return `pill-${String(category || "Other").toLowerCase().replaceAll(" ", "-")}`; }

    function escapeHtml(value) {
      return String(value ?? "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#039;");
    }

    function formatCurrency(value) { return new Intl.NumberFormat("en-US", { style:"currency", currency:"USD" }).format(value || 0); }
    function getMonth(dateString) { return dateString.slice(0, 7); }
    function getYear(dateString) { return dateString.slice(0, 4); }
    function getCurrentMonthKey() {
      const today = new Date();
      return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
    }
    function getQuarterKey(dateString) {
      const year = getYear(dateString);
      const month = Number(dateString.slice(5, 7));
      const quarter = Math.floor((month - 1) / 3) + 1;
      return `${year}-Q${quarter}`;
    }

    function compareQuarterKeysAsc(a, b) {
      const [yearA, quarterA] = a.split("-Q").map(Number);
      const [yearB, quarterB] = b.split("-Q").map(Number);
      if (yearA !== yearB) return yearA - yearB;
      return quarterA - quarterB;
    }

    function getOverviewYears() {
      const years = [...new Set(expenses.map(e => getYear(e.date)).filter(Boolean))]
        .sort((a, b) => Number(a) - Number(b));

      return years.length ? years : [String(new Date().getFullYear())];
    }

    function getDefaultOverviewYear() {
      const years = getOverviewYears();
      return years[years.length - 1];
    }

    function ensureOverviewSelectedYear() {
      const years = getOverviewYears();

      if (!overviewSelectedYear || !years.includes(overviewSelectedYear)) {
        overviewSelectedYear = getDefaultOverviewYear();
      }
    }

    function formatOverviewPeriodLabel(mode, value) {
      if (mode === "all") return "All transactions";
      if (!value) return "No data";

      if (mode === "month") {
        const [year, month] = value.split("-");
        const date = new Date(Number(year), Number(month) - 1, 1);
        return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
      }

      if (mode === "quarter") {
        const [year, quarter] = value.split("-Q");
        return `Q${quarter} ${year}`;
      }

      return value;
    }

    function getOverviewChipLines(mode, value) {
      if (mode === "month") {
        const [year, month] = value.split("-");
        const date = new Date(Number(year), Number(month) - 1, 1);
        return {
          main: date.toLocaleDateString("en-US", { month: "short" }),
          sub: year
        };
      }

      if (mode === "quarter") {
        const [year, quarter] = value.split("-Q");
        return {
          main: `Q${quarter}`,
          sub: year
        };
      }

      if (mode === "year") {
        return {
          main: value,
          sub: "Year"
        };
      }

      return {
        main: "All",
        sub: "Transactions"
      };
    }

    function getAvailableOverviewPeriods(mode) {
      if (mode === "all") {
        return ["all"];
      }

      if (mode === "month") {
        ensureOverviewSelectedYear();

        return Array.from({ length: 12 }, (_, index) => {
          const month = String(index + 1).padStart(2, "0");
          return `${overviewSelectedYear}-${month}`;
        });
      }

      if (mode === "quarter") {
        ensureOverviewSelectedYear();

        return [1, 2, 3, 4].map(quarter => {
          return `${overviewSelectedYear}-Q${quarter}`;
        });
      }

      return getOverviewYears();
    }

    function ensureOverviewFilterSelection() {
      if (overviewFilterMode === "all") {
        overviewFilterValue = "all";
        return;
      }

      if (overviewFilterMode === "month" || overviewFilterMode === "quarter") {
        ensureOverviewSelectedYear();
      }

      const available = getAvailableOverviewPeriods(overviewFilterMode);

      if (available.length === 0) {
        overviewFilterValue = "";
        return;
      }

      if (!overviewFilterValue || !available.includes(overviewFilterValue)) {
        if (overviewFilterMode === "month" || overviewFilterMode === "quarter") {
          const valuesWithData = available.filter(value => {
            return expenses.some(e => {
              if (overviewFilterMode === "month") return getMonth(e.date) === value;
              return getQuarterKey(e.date) === value;
            });
          });

          overviewFilterValue = valuesWithData.length
            ? valuesWithData[valuesWithData.length - 1]
            : available[0];
        } else {
          overviewFilterValue = available[available.length - 1];
        }
      }
    }

    function getOverviewFilteredExpenses() {
      if (overviewFilterMode === "all") return expenses;
      if (!overviewFilterValue) return [];

      return expenses.filter(e => {
        if (overviewFilterMode === "month") return getMonth(e.date) === overviewFilterValue;
        if (overviewFilterMode === "quarter") return getQuarterKey(e.date) === overviewFilterValue;
        return getYear(e.date) === overviewFilterValue;
      });
    }

    function formatMonthDivider(dateString) {
      const date = new Date(dateString + "T00:00:00");
      return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
    }

    function isValidSubscription(s) {
      return s && s.id && s.id !== "undefined" && s.name && s.name !== "undefined" && s.billing && s.billing !== "undefined" && s.startDate && s.startDate !== "undefined" && Number(s.cost) > 0;
    }

    function isValidExpense(e) {
      return e && e.id && e.id !== "undefined" && e.name && e.name !== "undefined" && e.date && e.date !== "undefined" && Number(e.amount) > 0;
    }

    // ── API ──
    async function loadData() {
      try {
        const response = await fetch("/api/data");

        if (!response.ok) {
          throw new Error("Failed to load saved data.");
        }

        const data = await response.json();

        expenses = (data.expenses || []).filter(isValidExpense);
        subscriptions = (data.subscriptions || []).filter(isValidSubscription);
        deletedSubscriptionChargeKeys = data.deletedSubscriptionChargeKeys || [];
        paymentHistoryRows = (data.paymentHistoryRows || []);
        budgets = (data.budgets || []);
        buylistArchivedItems = (data.buylistArchivedItems || []);
        reimbursements = (data.reimbursements || []).filter(isValidReimbursement).map(r => ({
          ...r,
          paymentHistory: paymentHistoryRows.filter(h => h.reimbursementId === r.id)
        }));
        buyListItems = (data.buyListItems || []).filter(isValidBuyItem);
      } catch (error) {
        console.error(error);
        alert("Could not load your saved spending data.");
      }
    }

    async function saveExpenses() {
      expenses = expenses.filter(isValidExpense).map(e => ({
        id: e.id || crypto.randomUUID(), name: limitText(e.name, NAME_LIMIT), amount: Number(e.amount),
        type: e.type || "Expense", category: e.reimbursementId && (e.type || "Expense") === "Expense" ? "" : e.category || "Other", date: e.date,
        note: limitText(e.note, NOTE_LIMIT), sourceSubscriptionId: e.sourceSubscriptionId || "",
        subscriptionChargeKey: e.subscriptionChargeKey || "", reimbursementId: e.reimbursementId || "",
        createdAt: e.createdAt || ""
      }));
      await fetch("/api/expenses", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ expenses }) });
    }

    function buildReimbursementExpenseData(item) {
      const fromText = limitText(item.from, NAME_LIMIT);
      const forText = limitText(item.forText, NAME_LIMIT);
      return {
        name: limitText(forText || fromText || "Reimbursement", NAME_LIMIT),
        amount: Number(Number(item.amount || 0).toFixed(2)),
        type: "Expense",
        category: "",
        date: item.dateRequested,
        note: limitText(fromText ? `Reimbursement from ${fromText}` : "Reimbursement", NOTE_LIMIT),
        sourceSubscriptionId: "",
        subscriptionChargeKey: "",
        reimbursementId: item.id
      };
    }

    function upsertReimbursementExpense(item) {
      if (!isValidReimbursement(item)) return;
      const existing = expenses.find(e => e.reimbursementId === item.id && (e.type || "Expense") === "Expense");
      const data = buildReimbursementExpenseData(item);

      if (existing) {
        expenses = expenses.map(e => e.id === existing.id ? { ...e, ...data } : e);
      } else {
        expenses.push({ id: crypto.randomUUID(), ...data, createdAt: new Date().toISOString() });
      }
    }

    async function saveSubscriptions() {
      subscriptions = subscriptions.filter(isValidSubscription).map(s => ({
        id: s.id || crypto.randomUUID(), name: limitText(s.name, NAME_LIMIT), cost: Number(s.cost),
        billing: s.billing || "Monthly", startDate: s.startDate, note: limitText(s.note, NOTE_LIMIT)
      }));
      await fetch("/api/subscriptions", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ subscriptions }) });
    }

    async function saveDeletedSubscriptionChargeKeys() {
      deletedSubscriptionChargeKeys = [...new Set(deletedSubscriptionChargeKeys.map(k => String(k || "").trim()).filter(Boolean))];
      await fetch("/api/deleted-subscription-charges", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ deletedSubscriptionChargeKeys }) });
    }

    function saveCollapsedMonths() { localStorage.setItem("collapsedMonths", JSON.stringify(collapsedMonths)); }

    async function generateSubscriptionExpenses() {
      const existingKeys = new Set(expenses.map(e => String(e.subscriptionChargeKey || "").trim()).filter(Boolean));
      const deletedKeys = new Set(deletedSubscriptionChargeKeys.map(k => String(k || "").trim()).filter(Boolean));
      let addedAny = false;
      subscriptions.filter(isValidSubscription).forEach(sub => {
        getSubscriptionChargeDates(sub).forEach(dateStr => {
          const chargeKey = buildSubscriptionChargeKey(sub, dateStr);
          const fallbackKey = buildFallbackSubscriptionChargeKey(sub, dateStr);
          if (!existingKeys.has(chargeKey) && !deletedKeys.has(chargeKey) && !deletedKeys.has(fallbackKey)) {
            expenses.push({ id: crypto.randomUUID(), name: limitText(sub.name, NAME_LIMIT), amount: Number(sub.cost), type:"Expense", category:"Subscriptions", date: dateStr, note: limitText(`Auto ${sub.billing.toLowerCase()} subscription`, NOTE_LIMIT), sourceSubscriptionId: sub.id, subscriptionChargeKey: chargeKey, createdAt: new Date().toISOString() });
            existingKeys.add(chargeKey);
            addedAny = true;
          }
        });
      });
      if (addedAny) await saveExpenses();
    }

    // ── FORM ──
    function updateFormForType() {
      const isIncome = transactionType.value === "Income";
      const isEditing = editingExpenseId !== null;
      formTitle.textContent = isEditing ? (isIncome ? "Edit income" : "Edit expense") : (isIncome ? "Add income" : "Add an expense");
      nameLabel.textContent = isIncome ? "Income name" : "Expense name";
      submitBtn.textContent = isEditing ? (isIncome ? "Update income" : "Update expense") : (isIncome ? "+ Add income" : "+ Add expense");
      categoryGroup.style.display = isIncome ? "none" : "block";
      cancelExpenseEditBtn.style.display = isEditing ? "block" : "none";
      if (isIncome) expenseCategory.value = "Income";
    }

    function resetExpenseForm() {
      editingExpenseId = null;
      expenseName.value = ""; expenseAmount.value = ""; expenseNote.value = "";
      setDateInputsFromISO("", expenseMonth, expenseDay, expenseYear);
      transactionType.value = "Expense"; expenseCategory.value = "Food";
      updateFormForType();
    }

    function resetSubscriptionForm() {
      editingSubscriptionId = null;
      subscriptionFormTitle.textContent = "Add a subscription";
      subscriptionSubmitBtn.textContent = "+ Add subscription";
      cancelSubscriptionEditBtn.style.display = "none";
      subscriptionName.value = ""; subscriptionCost.value = ""; subscriptionBilling.value = "Monthly";
      setDateInputsFromISO("", subscriptionMonth, subscriptionDay, subscriptionYear);
      subscriptionNote.value = "";
    }

    // ── FILTERS ──
    function getFilteredExpenses() {
      const all = [...expenses];
      const searchTerm = searchInput.value.toLowerCase();
      const selectedType = typeFilter.value;
      const selectedCategory = categoryFilter.value;
      const selectedYear = yearFilter.value;
      const selectedMonth = monthFilter.value;

      const filtered = all.filter(e => {
        const type = e.type || "Expense";
        const text = `${e.name} ${type} ${e.category} ${e.note}`.toLowerCase();
        return text.includes(searchTerm)
          && (selectedType === "All" || type === selectedType)
          && (selectedCategory === "All" || (type === "Expense" && e.category === selectedCategory))
          && (selectedYear === "All" || getYear(e.date) === selectedYear)
          && (selectedMonth === "All" || getMonth(e.date) === selectedMonth);
      });

      const idxOf = e => expenses.indexOf(e);
      if (sortFilter.value === "dateOldest") return filtered.sort((a,b) => { const d = new Date(a.date) - new Date(b.date); return d !== 0 ? d : idxOf(a) - idxOf(b); });
      if (sortFilter.value === "priceHigh") return filtered.sort((a,b) => Number(b.amount) - Number(a.amount));
      if (sortFilter.value === "priceLow") return filtered.sort((a,b) => Number(a.amount) - Number(b.amount));
      return filtered.sort((a,b) => { const d = new Date(b.date) - new Date(a.date); return d !== 0 ? d : idxOf(b) - idxOf(a); });
    }

    function updateYearFilter() {
      const current = yearFilter.value || "All";
      const years = [...new Set(expenses.map(e => getYear(e.date)))].filter(Boolean).sort((a,b) => Number(b)-Number(a));
      yearFilter.innerHTML = '<option value="All">All years</option>';
      years.forEach(y => { const o = document.createElement("option"); o.value = y; o.textContent = y; yearFilter.appendChild(o); });
      yearFilter.value = (current === "All" || years.includes(current)) ? current : "All";
    }

    function updateMonthFilter() {
      const current = monthFilter.value;
      const selectedYear = yearFilter.value;
      const months = [...new Set(expenses.filter(e => selectedYear === "All" || getYear(e.date) === selectedYear).map(e => getMonth(e.date)))].filter(Boolean).sort().reverse();
      monthFilter.innerHTML = "<option>All</option>";
      months.forEach(m => { const o = document.createElement("option"); o.value = m; o.textContent = m; monthFilter.appendChild(o); });
      monthFilter.value = months.includes(current) ? current : "All";
    }

    // ── RENDER ──
    function renderOverviewFilter() {
      const available = getAvailableOverviewPeriods(overviewFilterMode);

      overviewModeTabs.querySelectorAll(".overview-mode-btn").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.overviewMode === overviewFilterMode);
      });
      overviewThisMonthBtn.classList.toggle("active", overviewFilterMode === "month" && overviewFilterValue === getCurrentMonthKey());

      const showYearSelect = overviewFilterMode === "month" || overviewFilterMode === "quarter";
      overviewYearSelect.classList.toggle("hidden", !showYearSelect);

      if (showYearSelect) {
        const years = getOverviewYears();
        overviewYearSelect.innerHTML = "";
        years.forEach(year => {
          const option = document.createElement("option");
          option.value = year;
          option.textContent = year;
          overviewYearSelect.appendChild(option);
        });
        overviewYearSelect.value = overviewSelectedYear;
      }

      overviewPeriodOptions.innerHTML = "";
      overviewPeriodOptions.classList.toggle("compact", overviewFilterMode !== "month");
      overviewPeriodOptions.classList.toggle("quarter-layout", overviewFilterMode === "quarter");
      overviewPeriodOptions.classList.toggle("year-layout", overviewFilterMode === "year");

      if (available.length === 0) {
        overviewFilterCaption.textContent = "No transaction data yet";
        overviewPeriodOptions.innerHTML = '<div class="empty" style="width:100%; color:#fff; border-color:rgba(62,207,178,0.35); background:rgba(62,207,178,0.08);">Add transactions to start using the overview filter.</div>';
        return;
      }

      overviewFilterCaption.textContent = `Showing ${formatOverviewPeriodLabel(overviewFilterMode, overviewFilterValue)}`;

      if (overviewFilterMode === "all") {
        overviewPeriodOptions.innerHTML = '<div class="empty" style="width:100%; color:#fff; border-color:rgba(62,207,178,0.35); background:rgba(62,207,178,0.08);">Showing every saved transaction.</div>';
        return;
      }

      available.forEach(value => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = `overview-period-chip${value === overviewFilterValue ? " active" : ""}`;
        chip.dataset.overviewValue = value;

        const lines = getOverviewChipLines(overviewFilterMode, value);
        chip.innerHTML = `
          <span class="overview-period-main">${lines.main}</span>
          <span class="overview-period-sub">${lines.sub}</span>
        `;

        overviewPeriodOptions.appendChild(chip);
      });

      if (overviewFilterMode === "year") {
        const activeYearChip = overviewPeriodOptions.querySelector(".overview-period-chip.active");
        if (activeYearChip) {
          activeYearChip.scrollIntoView({ block: "nearest", inline: "center" });
        }
      }
    }

    function renderStats(filteredExpenses) {
      const totalSpent = filteredExpenses.filter(e => (e.type||"Expense")==="Expense").reduce((s,e) => s+Number(e.amount), 0);
      const totalEarned = filteredExpenses.filter(e => (e.type||"Expense")==="Income").reduce((s,e) => s+Number(e.amount), 0);
      document.getElementById("overviewExpenses").textContent = formatCurrency(totalSpent);
      document.getElementById("overviewIncome").textContent = formatCurrency(totalEarned);
      const net = totalEarned - totalSpent;
      const netEl = document.getElementById("overviewNet");
      netEl.textContent = formatCurrency(net);
      netEl.style.color = net >= 0 ? "var(--income-color)" : "var(--expense-color)";
    }

    function renderOverviewBreakdown(filteredExpenses) {
      const expenseOnly = filteredExpenses.filter(e => (e.type || "Expense") === "Expense");
      const grandTotal = expenseOnly.reduce((s, e) => s + Number(e.amount), 0);

      // Determine the month/year context from the current filter for budget matching
      const filterMonth = overviewFilterMode === "month" && overviewFilterValue ? overviewFilterValue : null;

      const totals = categories
        .map(cat => ({
          category: cat,
          amount: expenseOnly
            .filter(e => e.category === cat)
            .reduce((s, e) => s + Number(e.amount), 0)
        }))
        .sort((a, b) => b.amount - a.amount);

      const breakdown = document.getElementById("overviewBreakdown");
      breakdown.innerHTML = "";

      const maxAmount = Math.max(...totals.map(i => i.amount), 1);

      totals.forEach(item => {
        const pct = grandTotal > 0 ? ((item.amount / grandTotal) * 100).toFixed(1) : "0.0";
        const width = item.amount > 0 ? (item.amount / maxAmount) * 100 : 0;

        // Find matching budget for this category — only show when a specific period is selected
        const budget = overviewFilterMode !== "all"
          ? budgets.find(b => b.category.toLowerCase() === item.category.toLowerCase())
          : null;
        let budgetHtml = "";
        if (budget) {
          let limit;
          if (budget.period === "Annual") {
            if (overviewFilterMode === "month") limit = budget.amount / 12;
            else if (overviewFilterMode === "quarter") limit = budget.amount / 4;
            else limit = budget.amount;
          } else {
            // Monthly budget
            if (overviewFilterMode === "quarter") limit = budget.amount * 3;
            else if (overviewFilterMode === "year") limit = budget.amount * 12;
            else limit = budget.amount;
          }
          const isOver = item.amount > limit;
          const isWarn = !isOver && limit > 0 && (item.amount / limit) >= 0.8;
          const color = isOver ? "#dc2626" : isWarn ? "#d97706" : "#059669";
          const label = isOver
            ? `Over by ${formatCurrency(item.amount - limit)}`
            : `${formatCurrency(item.amount)} / ${formatCurrency(limit)} budget`;
          budgetHtml = `<span style="font-size:11px;font-weight:600;color:${color};white-space:nowrap;">${label}</span>`;
        }

        const row = document.createElement("div");
        row.className = "bar-row";
        row.innerHTML = `
          <div class="bar-label">
            <span>${item.category}</span>
            <div style="display:flex;align-items:center;gap:10px;">
              ${budgetHtml}
              <span>${formatCurrency(item.amount)} (${pct}%)</span>
            </div>
          </div>
          <div class="bar-track"><div class="bar-fill ${getCategoryPillClass(item.category)}" style="width:${width}%"></div></div>`;
        breakdown.appendChild(row);
      });
    }

    function renderExpenseChart(filteredExpenses) {
      const svg = document.getElementById("expenseChart");
      const caption = document.getElementById("expenseChartCaption");
      const badge = document.getElementById("expenseChartBadge");

      const width = 720;
      const height = 460;
      const padLeft = 72;
      const padRight = 18;
      const padTop = 18;
      const padBottom = 46;
      const chartWidth = width - padLeft - padRight;
      const chartHeight = height - padTop - padBottom;

      const chartConfigs = {
        expenses: {
          title: "Cumulative Expenses Graph",
          color: "#ef4444",
          fill: "rgba(239, 68, 68, 0.12)",
          badgeBg: "rgba(239, 68, 68, 0.12)",
          badgeColor: "#b91c1c"
        },
        income: {
          title: "Cumulative Income Graph",
          color: "#16a34a",
          fill: "rgba(22, 163, 74, 0.12)",
          badgeBg: "rgba(22, 163, 74, 0.12)",
          badgeColor: "#166534"
        }
      };

      function getMonthName(monthNumber) {
        return new Date(2000, monthNumber - 1, 1).toLocaleDateString("en-US", { month: "short" });
      }

      function getDaysInMonth(year, month) {
        return new Date(Number(year), Number(month), 0).getDate();
      }

      function getBucketTemplate() {
        if (overviewFilterMode === "month") {
          const [year, month] = overviewFilterValue.split("-");
          const days = getDaysInMonth(year, month);

          return Array.from({ length: days }, (_, index) => {
            const day = String(index + 1).padStart(2, "0");
            return { key: `${year}-${month}-${day}`, label: String(index + 1), amount: 0 };
          });
        }

        if (overviewFilterMode === "quarter") {
          const [year, quarterText] = overviewFilterValue.split("-Q");
          const quarter = Number(quarterText);
          const startMonth = (quarter - 1) * 3 + 1;

          return Array.from({ length: 3 }, (_, index) => {
            const monthNumber = startMonth + index;
            const month = String(monthNumber).padStart(2, "0");
            return { key: `${year}-${month}`, label: getMonthName(monthNumber), amount: 0 };
          });
        }

        if (overviewFilterMode === "year") {
          return Array.from({ length: 12 }, (_, index) => {
            const monthNumber = index + 1;
            const month = String(monthNumber).padStart(2, "0");
            return { key: `${overviewFilterValue}-${month}`, label: getMonthName(monthNumber), amount: 0 };
          });
        }

        const years = [...new Set(filteredExpenses.map(e => getYear(e.date)).filter(Boolean))]
          .sort((a, b) => Number(a) - Number(b));

        if (years.length <= 1) {
          const year = years[0] || getDefaultOverviewYear();
          return Array.from({ length: 12 }, (_, index) => {
            const monthNumber = index + 1;
            const month = String(monthNumber).padStart(2, "0");
            return { key: `${year}-${month}`, label: getMonthName(monthNumber), amount: 0 };
          });
        }

        return years.map(year => ({ key: year, label: year, amount: 0 }));
      }

      function getBucketKeyForEntry(entry, buckets) {
        if (overviewFilterMode === "month") return entry.date;
        if (overviewFilterMode === "quarter" || overviewFilterMode === "year") return getMonth(entry.date);
        if (buckets.length && buckets[0].key.includes("-")) return getMonth(entry.date);
        return getYear(entry.date);
      }

      function getValueForEntry(entry) {
        const type = entry.type || "Expense";
        const amount = Number(entry.amount || 0);

        if (overviewChartMode === "expenses") return type === "Expense" ? amount : 0;
        if (overviewChartMode === "income") return type === "Income" ? amount : 0;
        return type === "Income" ? amount : -amount;
      }

      const periodBuckets = getBucketTemplate();
      const bucketMap = new Map(periodBuckets.map(bucket => [bucket.key, bucket]));

      filteredExpenses.forEach(entry => {
        if (!entry.date) return;
        const bucketKey = getBucketKeyForEntry(entry, periodBuckets);
        const bucket = bucketMap.get(bucketKey);
        if (!bucket) return;
        bucket.amount += getValueForEntry(entry);
      });

      const totalValue = periodBuckets.reduce((sum, bucket) => sum + bucket.amount, 0);
      let runningTotal = 0;
      const buckets = periodBuckets.map(bucket => {
        runningTotal += bucket.amount;
        return { ...bucket, amount: runningTotal };
      });

      let config;
      if (overviewChartMode === "total") {
        const positive = totalValue >= 0;
        config = {
          title: "Cumulative Total Graph",
          color: positive ? "#16a34a" : "#ef4444",
          fill: positive ? "rgba(22, 163, 74, 0.12)" : "rgba(239, 68, 68, 0.12)",
          badgeBg: positive ? "rgba(22, 163, 74, 0.12)" : "rgba(239, 68, 68, 0.12)",
          badgeColor: positive ? "#166534" : "#b91c1c",
          positiveColor: "#16a34a",
          negativeColor: "#ef4444",
          positiveFill: "rgba(22, 163, 74, 0.12)",
          negativeFill: "rgba(239, 68, 68, 0.12)"
        };
      } else {
        config = chartConfigs[overviewChartMode];
      }

      expenseChartTitle.textContent = config.title;
      badge.textContent = `${formatCurrency(totalValue)} ${overviewChartMode === "total" ? "net" : "total"}`;
      badge.style.background = config.badgeBg;
      badge.style.color = config.badgeColor;

      chartModeButtons.querySelectorAll(".chart-switch-btn").forEach(button => {
        button.classList.toggle("active", button.dataset.chartMode === overviewChartMode);
      });

      svg.innerHTML = "";

      const hasData = filteredExpenses.some(entry => entry.date && getValueForEntry(entry) !== 0);

      if (overviewFilterMode === "month") {
        caption.textContent = `${overviewChartMode === "total" ? "Cumulative daily net total" : `Cumulative daily ${overviewChartMode}`} in ${formatOverviewPeriodLabel(overviewFilterMode, overviewFilterValue)}`;
      } else if (overviewFilterMode === "quarter") {
        caption.textContent = `${overviewChartMode === "total" ? "Cumulative monthly net total" : `Cumulative monthly ${overviewChartMode}`} in ${formatOverviewPeriodLabel(overviewFilterMode, overviewFilterValue)}`;
      } else if (overviewFilterMode === "year") {
        caption.textContent = `${overviewChartMode === "total" ? "Cumulative monthly net total" : `Cumulative monthly ${overviewChartMode}`} in ${overviewFilterValue}`;
      } else if (buckets.length === 12 && buckets[0].key.includes("-")) {
        const year = buckets[0].key.slice(0, 4);
        caption.textContent = `${overviewChartMode === "total" ? "Cumulative monthly net total" : `Cumulative monthly ${overviewChartMode}`} in ${year}`;
      } else {
        caption.textContent = `${overviewChartMode === "total" ? "Cumulative yearly net total" : `Cumulative yearly ${overviewChartMode}`} across all transactions`;
      }

      if (!hasData) {
        const emptyText = overviewChartMode === "income"
          ? "No income data yet"
          : overviewChartMode === "total"
            ? "No net total data yet"
            : "No expense data yet";

        svg.innerHTML = `
          <rect x="0" y="0" width="${width}" height="${height}" fill="transparent"></rect>
          <text x="${width / 2}" y="${height / 2}" text-anchor="middle" fill="#6b7280" font-size="15" font-weight="600">${emptyText}</text>
        `;
        return;
      }

      const amounts = buckets.map(bucket => bucket.amount);
      let minAmount = Math.min(...amounts);
      let maxAmount = Math.max(...amounts);

      if (overviewChartMode !== "total") {
        minAmount = 0;
      } else {
        minAmount = Math.min(minAmount, 0);
        maxAmount = Math.max(maxAmount, 0);
      }

      if (minAmount === maxAmount) {
        if (maxAmount === 0) {
          maxAmount = 1;
        } else {
          const pad = Math.abs(maxAmount) * 0.15;
          minAmount -= pad;
          maxAmount += pad;
        }
      }

      const rawRange = maxAmount - minAmount || 1;
      const yMin = overviewChartMode === "total" ? minAmount - rawRange * 0.08 : 0;
      const yMax = maxAmount + rawRange * 0.08;
      const finalRange = yMax - yMin || 1;

      const xForIndex = index => {
        if (buckets.length === 1) return padLeft + chartWidth / 2;
        return padLeft + (index / (buckets.length - 1)) * chartWidth;
      };

      const yForValue = value => padTop + chartHeight - ((value - yMin) / finalRange) * chartHeight;
      const baselineY = yForValue(0);

      const points = buckets.map((bucket, index) => ({
        ...bucket,
        x: xForIndex(index),
        y: yForValue(bucket.amount)
      }));

      const linePath = points.map((point, index) => (
        `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`
      )).join(" ");

      const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(2)} ${baselineY.toFixed(2)} L ${points[0].x.toFixed(2)} ${baselineY.toFixed(2)} Z`;

      function splitTotalSegments(points, baselineY, config) {
        const segments = [];

        for (let i = 0; i < points.length - 1; i++) {
          const a = points[i];
          const b = points[i + 1];

          if ((a.amount >= 0 && b.amount >= 0) || (a.amount <= 0 && b.amount <= 0)) {
            const isNegativeSegment = a.amount < 0 || b.amount < 0;

            segments.push({
              points: [a, b],
              color: isNegativeSegment ? config.negativeColor : config.positiveColor,
              fill: isNegativeSegment ? config.negativeFill : config.positiveFill
            });
          } else {
            const ratio = Math.abs(a.amount) / (Math.abs(a.amount) + Math.abs(b.amount));
            const zeroX = a.x + (b.x - a.x) * ratio;
            const zeroPoint = { x: zeroX, y: baselineY, amount: 0, label: "0" };

            segments.push({
              points: [a, zeroPoint],
              color: a.amount < 0 ? config.negativeColor : config.positiveColor,
              fill: a.amount < 0 ? config.negativeFill : config.positiveFill
            });

            segments.push({
              points: [zeroPoint, b],
              color: b.amount < 0 ? config.negativeColor : config.positiveColor,
              fill: b.amount < 0 ? config.negativeFill : config.positiveFill
            });
          }
        }

        return segments;
      }

      function linePathFromPoints(segmentPoints) {
        return segmentPoints.map((point, index) => (
          `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`
        )).join(" ");
      }

      function areaPathFromPoints(segmentPoints, baselineY) {
        const linePart = linePathFromPoints(segmentPoints);
        const first = segmentPoints[0];
        const last = segmentPoints[segmentPoints.length - 1];
        return `${linePart} L ${last.x.toFixed(2)} ${baselineY.toFixed(2)} L ${first.x.toFixed(2)} ${baselineY.toFixed(2)} Z`;
      }

      const gridLines = [0, 0.25, 0.5, 0.75, 1].map(ratio => {
        const value = yMin + finalRange * ratio;
        const y = yForValue(value);
        return `
          <line x1="${padLeft}" y1="${y}" x2="${width - padRight}" y2="${y}" stroke="#e5e7eb" stroke-width="1" stroke-dasharray="4 5"></line>
          <text x="${padLeft - 10}" y="${y + 4}" text-anchor="end" fill="#6b7280" font-size="13">${formatCurrency(value).replace(".00", "")}</text>
        `;
      }).join("");

      let labelEvery = 1;
      if (overviewFilterMode === "month") {
        labelEvery = 5;
      } else if (points.length > 12) {
        labelEvery = Math.ceil(points.length / 8);
      }

      const xLabels = points.map((point, index) => {
        const isFirst = index === 0;
        const isLast = index === points.length - 1;
        const shouldShow = isFirst || isLast || index % labelEvery === 0;
        if (!shouldShow) return "";
        return `<text x="${point.x}" y="${height - 14}" text-anchor="middle" fill="#6b7280" font-size="13">${point.label}</text>`;
      }).join("");

      const circles = points.map(point => {
        const pointColor = overviewChartMode === "total"
          ? (point.amount < 0 ? config.negativeColor : config.positiveColor)
          : config.color;

        const tooltipWidth = 126;
        const tooltipHeight = 42;
        const tooltipX = Math.max(padLeft, Math.min(point.x - tooltipWidth / 2, width - padRight - tooltipWidth));
        const tooltipY = Math.max(4, point.y - tooltipHeight - 12);
        const tooltipLabel = escapeHtml(point.label);
        const tooltipValue = escapeHtml(formatCurrency(point.amount));

        return `
          <g class="chart-point">
            <circle cx="${point.x}" cy="${point.y}" r="8" fill="transparent"></circle>
            <circle cx="${point.x}" cy="${point.y}" r="5" fill="${pointColor}" stroke="#ffffff" stroke-width="2"></circle>
            <g class="chart-tooltip">
              <rect x="${tooltipX}" y="${tooltipY}" width="${tooltipWidth}" height="${tooltipHeight}" rx="10" fill="#111827" opacity="0.95"></rect>
              <text x="${tooltipX + tooltipWidth / 2}" y="${tooltipY + 17}" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="700">${tooltipLabel}</text>
              <text x="${tooltipX + tooltipWidth / 2}" y="${tooltipY + 32}" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="800">${tooltipValue}</text>
            </g>
          </g>
        `;
      }).join("");

      const zeroLine = overviewChartMode === "total" && baselineY >= padTop && baselineY <= padTop + chartHeight
        ? `<line x1="${padLeft}" y1="${baselineY}" x2="${width - padRight}" y2="${baselineY}" stroke="#9ca3af" stroke-width="1.2" opacity="0.55"></line>`
        : "";

      let totalAreaSegments = "";
      let totalLineSegments = "";

      if (overviewChartMode === "total") {
        const segments = splitTotalSegments(points, baselineY, config);

        totalAreaSegments = segments.map(segment => (
          `<path d="${areaPathFromPoints(segment.points, baselineY)}" fill="${segment.fill}"></path>`
        )).join("");

        totalLineSegments = segments.map(segment => (
          `<path d="${linePathFromPoints(segment.points)}" fill="none" stroke="${segment.color}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"></path>`
        )).join("");
      }

      svg.innerHTML = `
        <rect x="0" y="0" width="${width}" height="${height}" fill="transparent"></rect>
        ${gridLines}
        ${zeroLine}
        ${overviewChartMode === "total" ? totalAreaSegments : `<path d="${areaPath}" fill="${config.fill}"></path>`}
        ${overviewChartMode === "total" ? totalLineSegments : `<path d="${linePath}" fill="none" stroke="${config.color}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"></path>`}
        ${circles}
        ${xLabels}
      `;
    }

    function renderOverviewRecent(filteredExpenses) {
      const recent = [...filteredExpenses].sort((a,b) => {
        const createdA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const createdB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        if (createdA || createdB) {
          const createdDiff = createdB - createdA;
          if (createdDiff !== 0) return createdDiff;
        }
        const d = new Date(b.date) - new Date(a.date);
        return d !== 0 ? d : expenses.indexOf(b) - expenses.indexOf(a);
      }).slice(0, 5);
      const list = document.getElementById("overviewRecentList");
      list.innerHTML = "";
      if (recent.length === 0) { list.innerHTML = '<div class="empty">No transactions yet.</div>'; return; }
      recent.forEach(e => {
        const isIncome = (e.type||"Expense") === "Income";
        const item = document.createElement("div");
        item.className = "recent-item";
        item.innerHTML = `
          <div class="recent-item-left">
            <div class="recent-item-name">
              ${escapeHtml(limitText(e.name, NAME_LIMIT))}
              <span class="pill ${isIncome ? "pill-income" : "pill-expense"}">${e.type||"Expense"}</span>
              ${!isIncome && e.category ? `<span class="pill ${getCategoryPillClass(e.category)}">${e.category}</span>` : ""}
            </div>
            ${e.note ? `<div class="recent-item-meta">${escapeHtml(limitText(e.note,NOTE_LIMIT))}</div>` : ""}
          </div>
          <div class="recent-item-right">
            <div class="recent-item-amount ${isIncome?"amount-income":"amount-expense"}">${isIncome?"+":"-"}${formatCurrency(e.amount)}</div>
            <div class="recent-item-date">${formatDateForDisplay(e.date)}</div>
          </div>`;
        list.appendChild(item);
      });
    }

    function getNetForDate(dateStr) {
      return expenses.reduce((sum, entry) => {
        if (entry.date !== dateStr) return sum;
        const amount = Number(entry.amount || 0);
        return sum + ((entry.type || "Expense") === "Income" ? amount : -amount);
      }, 0);
    }

    function getTransactionNamesForDate(dateStr) {
      return expenses
        .filter(entry => entry.date === dateStr)
        .sort((a, b) => {
          const createdA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const createdB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return createdA - createdB;
        })
        .map(entry => limitText(entry.name, NAME_LIMIT))
        .filter(Boolean);
    }

    function getNetForMonth(year, monthIndex) {
      const monthKey = `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
      return expenses.reduce((sum, entry) => {
        if (!entry.date || getMonth(entry.date) !== monthKey) return sum;
        const amount = Number(entry.amount || 0);
        return sum + ((entry.type || "Expense") === "Income" ? amount : -amount);
      }, 0);
    }

    function getSubscriptionOccurrencesForRange(startDate, endDate) {
      const today = new Date();
      today.setHours(0,0,0,0);
      const rangeStart = new Date(startDate);
      rangeStart.setHours(0,0,0,0);
      const rangeEnd = new Date(endDate);
      rangeEnd.setHours(0,0,0,0);
      const visibleStart = rangeStart > today ? rangeStart : today;
      if (visibleStart > rangeEnd) return [];

      const occurrences = [];
      subscriptions.filter(isValidSubscription).forEach(sub => {
        const subStart = parseLocalDate(sub.startDate);
        subStart.setHours(0,0,0,0);
        const addPeriod = sub.billing === "Annually" ? addYearsClamped : addMonthsClamped;
        let index = 0;
        let next = new Date(subStart);

        while (next < visibleStart) {
          index++;
          next = addPeriod(subStart, index);
          next.setHours(0,0,0,0);
        }

        while (next <= rangeEnd) {
          occurrences.push({
            date: formatLocalDate(next),
            name: limitText(sub.name, NAME_LIMIT)
          });
          index++;
          next = addPeriod(subStart, index);
          next.setHours(0,0,0,0);
        }
      });

      return occurrences.sort((a, b) => a.date.localeCompare(b.date) || a.name.localeCompare(b.name));
    }

    function getCalendarNetClass(amount) {
      if (amount > 0) return "positive";
      if (amount < 0) return "negative";
      return "neutral";
    }

    function formatCalendarNet(amount) {
      if (amount > 0) return `+${formatCurrency(amount)}`;
      if (amount < 0) return `-${formatCurrency(Math.abs(amount))}`;
      return "$0.00";
    }

    function renderCalendarSubscriptionNames(names) {
      if (!names.length) return "";
      return `<div class="calendar-sub-list">${names.slice(0, 3).map(name => `<span class="calendar-sub-name">${escapeHtml(name)}</span>`).join("")}${names.length > 3 ? `<span class="calendar-sub-name">+${names.length - 3} more</span>` : ""}</div>`;
    }

    function renderCalendarTransactionTooltip(names) {
      if (!names.length) return "";
      const visibleNames = names.slice(0, 8).map(name => `<span>${escapeHtml(name)}</span>`).join("");
      const more = names.length > 8 ? `<span>+${names.length - 8} more</span>` : "";
      return `<span class="calendar-transaction-tooltip" role="tooltip">${visibleNames}${more}</span>`;
    }

    function getCalendarYears() {
      const currentYear = new Date().getFullYear();
      const years = new Set([currentYear - 1, currentYear, currentYear + 1, currentYear + 2]);
      expenses.forEach(entry => {
        if (entry.date) years.add(Number(entry.date.slice(0, 4)));
      });
      subscriptions.forEach(sub => {
        if (sub.startDate) years.add(Number(sub.startDate.slice(0, 4)));
      });
      years.add(moneyCalendarDate.getFullYear());
      return [...years].filter(Number.isFinite).sort((a, b) => b - a);
    }

    function renderMoneyCalendarPeriodSelect() {
      const year = moneyCalendarDate.getFullYear();
      const monthIndex = moneyCalendarDate.getMonth();

      calendarMonthSelect.innerHTML = "";
      calendarYearSelect.innerHTML = "";

      for (let i = 0; i < 12; i++) {
        const option = document.createElement("option");
        option.value = String(i);
        option.textContent = new Date(year, i, 1).toLocaleDateString("en-US", { month: "long" });
        calendarMonthSelect.appendChild(option);
      }

      getCalendarYears().forEach(optionYear => {
        const option = document.createElement("option");
        option.value = String(optionYear);
        option.textContent = String(optionYear);
        calendarYearSelect.appendChild(option);
      });

      calendarMonthSelect.value = String(monthIndex);
      calendarYearSelect.value = String(year);
    }

    function renderMoneyCalendar() {
      const year = moneyCalendarDate.getFullYear();
      const monthIndex = moneyCalendarDate.getMonth();
      const monthName = moneyCalendarDate.toLocaleDateString("en-US", { month: "long" });

      calendarModeTabs.querySelectorAll(".calendar-mode-btn").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.calendarMode === moneyCalendarMode);
      });

      renderMoneyCalendarPeriodSelect();

      moneyCalendarGrid.innerHTML = "";
      moneyCalendarGrid.classList.toggle("calendar-month-grid", moneyCalendarMode === "year");

      if (moneyCalendarMode === "year") {
        const yearStart = new Date(year, 0, 1);
        const yearEnd = new Date(year, 11, 31);
        const subsByMonth = {};
        getSubscriptionOccurrencesForRange(yearStart, yearEnd).forEach(item => {
          const key = item.date.slice(0, 7);
          if (!subsByMonth[key]) subsByMonth[key] = [];
          subsByMonth[key].push(item.name);
        });

        moneyCalendarTitle.textContent = String(year);
        moneyCalendarCaption.textContent = "Monthly net totals and upcoming subscriptions";

        for (let i = 0; i < 12; i++) {
          const tile = document.createElement("div");
          const key = `${year}-${String(i + 1).padStart(2, "0")}`;
          const net = getNetForMonth(year, i);
          tile.className = "calendar-month-tile";
          tile.innerHTML = `
            <div class="calendar-month-name">${new Date(year, i, 1).toLocaleDateString("en-US", { month: "long" })}</div>
            <div class="calendar-net ${getCalendarNetClass(net)}">${formatCalendarNet(net)}</div>
            ${renderCalendarSubscriptionNames(subsByMonth[key] || [])}
          `;
          moneyCalendarGrid.appendChild(tile);
        }
        return;
      }

      const firstOfMonth = new Date(year, monthIndex, 1);
      const lastOfMonth = new Date(year, monthIndex + 1, 0);
      const gridStart = new Date(firstOfMonth);
      gridStart.setDate(firstOfMonth.getDate() - firstOfMonth.getDay());
      const todayKey = formatLocalDate(new Date());
      const subsByDate = {};

      getSubscriptionOccurrencesForRange(firstOfMonth, lastOfMonth).forEach(item => {
        if (!subsByDate[item.date]) subsByDate[item.date] = [];
        subsByDate[item.date].push(item.name);
      });

      moneyCalendarTitle.textContent = `${monthName} ${year}`;
      moneyCalendarCaption.textContent = "Daily net totals and upcoming subscriptions";

      ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].forEach(day => {
        const label = document.createElement("div");
        label.className = "calendar-weekday";
        label.textContent = day;
        moneyCalendarGrid.appendChild(label);
      });

      for (let i = 0; i < 42; i++) {
        const date = new Date(gridStart);
        date.setDate(gridStart.getDate() + i);
        const dateStr = formatLocalDate(date);
        const net = getNetForDate(dateStr);
        const transactionNames = getTransactionNamesForDate(dateStr);
        const day = document.createElement("div");
        day.className = `calendar-day${date.getMonth() !== monthIndex ? " outside" : ""}${dateStr === todayKey ? " today" : ""}${transactionNames.length ? " has-transactions" : ""}`;
        if (transactionNames.length) day.tabIndex = 0;
        day.innerHTML = `
          <div class="calendar-day-number">${date.getDate()}</div>
          <div class="calendar-net ${getCalendarNetClass(net)}">${formatCalendarNet(net)}</div>
          ${renderCalendarSubscriptionNames(subsByDate[dateStr] || [])}
          ${renderCalendarTransactionTooltip(transactionNames)}
        `;
        moneyCalendarGrid.appendChild(day);
      }
    }

    function renderExpenses(filteredExpenses) {
      expenseList.innerHTML = "";
      if (filteredExpenses.length === 0) { expenseList.innerHTML = '<div class="empty">No transactions found. Add one or change your filters.</div>'; return; }
      const grouped = {};
      filteredExpenses.forEach(e => { const k = getMonth(e.date); if (!grouped[k]) grouped[k]=[]; grouped[k].push(e); });
      Object.keys(grouped).forEach(monthKey => {
        const monthExpenses = grouped[monthKey];
        const isCollapsed = collapsedMonths[monthKey] === true;
        const section = document.createElement("div"); section.className = "month-section";
        const divider = document.createElement("div"); divider.className = "month-divider";
        divider.innerHTML = `<span class="month-arrow">${isCollapsed?"▶":"▼"}</span><span>${formatMonthDivider(monthExpenses[0].date)}</span>`;
        divider.onclick = () => { collapsedMonths[monthKey] = !collapsedMonths[monthKey]; saveCollapsedMonths(); render(); };
        section.appendChild(divider);
        if (!isCollapsed) {
          monthExpenses.forEach(e => {
            const isIncome = (e.type||"Expense")==="Income";
            const item = document.createElement("div"); item.className = "expense-item";
            item.innerHTML = `
              <div>
                <div class="expense-name">
                  ${escapeHtml(limitText(e.name,NAME_LIMIT))}
                  <span class="pill ${isIncome?"pill-income":"pill-expense"}">${e.type||"Expense"}</span>
                  ${!isIncome && e.category ? `<span class="pill ${getCategoryPillClass(e.category)}">${e.category}</span>`:""}
                </div>
                <div class="expense-meta">${formatDateForDisplay(e.date)}${e.note?" • "+escapeHtml(limitText(e.note,NOTE_LIMIT)):""}</div>
              </div>
              <div class="item-actions">
                <div class="amount-block ${isIncome?"amount-income":"amount-expense"}">
                  <div class="amount-block-label">${isIncome?"Income":"Amount"}</div>
                  <div class="amount-block-value">${isIncome?"+":"-"}${formatCurrency(e.amount)}</div>
                </div>
                <button class="edit-btn" onclick="editExpense('${e.id}')">Edit</button>
                <button class="delete-btn" onclick="deleteExpense('${e.id}')">Delete</button>
              </div>`;
            section.appendChild(item);
          });
        }
        expenseList.appendChild(section);
      });
    }

    function getSubscriptionMonthlyCost(s) { return s.billing === "Annually" ? Number(s.cost)/12 : Number(s.cost); }
    function getSubscriptionAnnualCost(s) { return s.billing === "Annually" ? Number(s.cost) : Number(s.cost)*12; }

    function getNextBillingDate(s) {
      const start = parseLocalDate(s.startDate);
      const today = new Date(); today.setHours(0,0,0,0);
      if (start > today) return start; // hasn't started yet
      if (s.billing === "Monthly") {
        // Walk forward month by month until we find the next date >= today
        let next = new Date(start);
        while (next <= today) next = addMonthsClamped(next, 1);
        return next;
      } else {
        let next = new Date(start);
        while (next <= today) next = addYearsClamped(next, 1);
        return next;
      }
    }

    function renderSubscriptions() {
      subscriptions = subscriptions.filter(isValidSubscription);
      monthlySubscriptionTotal.textContent = formatCurrency(subscriptions.reduce((sum,s)=>sum+getSubscriptionMonthlyCost(s),0));
      annualSubscriptionTotal.textContent = formatCurrency(subscriptions.reduce((sum,s)=>sum+getSubscriptionAnnualCost(s),0));
      subscriptionList.innerHTML = "";
      if (subscriptions.length === 0) { subscriptionList.innerHTML = '<div class="empty">No subscriptions added yet.</div>'; return; }
      [...subscriptions].sort((a,b)=>new Date(b.startDate)-new Date(a.startDate)).forEach(s => {
        const today = new Date(); today.setHours(0,0,0,0);
        const nextDate = getNextBillingDate(s);
        const daysLeft = Math.round((nextDate - today) / 86400000);
        const dueSoon = daysLeft <= 7;
        const dueToday = daysLeft === 0;
        const daysBadgeColor = dueToday ? "#fee2e2" : dueSoon ? "#fef9c3" : "#f0fdf4";
        const daysBadgeText = dueToday ? "#991b1b" : dueSoon ? "#854d0e" : "#166534";
        const daysLabel = dueToday ? "Due today" : daysLeft === 1 ? "1 day left" : `${daysLeft} days left`;

        const item = document.createElement("div"); item.className = "subscription-item";
        item.innerHTML = `
          <div>
            <div class="subscription-title-row">
              <span class="subscription-name">${escapeHtml(limitText(s.name,NAME_LIMIT))}</span>
              <span class="subscription-pill">${s.billing}</span>
              <span style="background:${daysBadgeColor};color:${daysBadgeText};border-radius:999px;padding:3px 10px;font-size:12px;font-weight:600;white-space:nowrap;">${daysLabel}</span>
            </div>
            <div class="subscription-meta">Started ${formatDateForDisplay(s.startDate)} • Next: ${formatDateForDisplay(nextDate.toISOString().slice(0,10))}${s.note?" • "+escapeHtml(limitText(s.note,NOTE_LIMIT)):""}</div>
          </div>
          <div class="subscription-actions">
            <div class="amount-block">
              <div class="amount-block-label">Cost</div>
              <div class="amount-block-value">${formatCurrency(s.cost)}</div>
            </div>
            <button class="edit-btn" onclick="editSubscription('${s.id}')">Edit</button>
            <button class="delete-btn" onclick="deleteSubscription('${s.id}')">Delete</button>
          </div>`;
        subscriptionList.appendChild(item);
      });
    }


    function isValidReimbursement(item) {
      return item && item.id && item.from && Number(item.amount) > 0 && item.dateRequested;
    }

    function isValidBuyItem(item) {
      return item && item.id && item.name && Number(item.cost) > 0;
    }

    async function saveReimbursements() {
      reimbursements = reimbursements.filter(isValidReimbursement).map(item => ({
        id: item.id || crypto.randomUUID(),
        from: limitText(item.from, NAME_LIMIT),
        amount: Number(item.amount),
        status: item.status || "Requested",
        dateRequested: item.dateRequested,
        forText: limitText(item.forText, NAME_LIMIT),
        note: limitText(item.note, NOTE_LIMIT),
        paymentHistory: Array.isArray(item.paymentHistory) ? item.paymentHistory : []
      }));
      await fetch("/api/reimbursements", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reimbursements: reimbursements.map(({ paymentHistory, ...rest }) => rest) }) });
    }

    async function savePaymentHistory() {
      await fetch("/api/payment-history", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ paymentHistoryRows }) });
    }

    async function saveBuyListItems() {
      buyListItems = buyListItems.filter(isValidBuyItem).map(item => ({
        id: item.id || crypto.randomUUID(),
        name: limitText(item.name, NAME_LIMIT),
        cost: Number(item.cost),
        link: String(item.link || "").trim(),
        store: limitText(item.store, NAME_LIMIT),
        priority: item.priority || "Medium",
        category: item.category || "Shopping",
        note: limitText(item.note, NOTE_LIMIT)
      }));
      await fetch("/api/buylist", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ buyListItems }) });
    }



    function resetReimbursementForm() {
      editingReimbursementId = null;
      reimbursementFormTitle.textContent = "Add a reimbursement";
      reimbursementSubmitBtn.textContent = "+ Add reimbursement";
      cancelReimbursementEditBtn.style.display = "none";
      reimbursementFrom.value = "";
      reimbursementAmount.value = "";
      reimbursementStatus.value = "Requested";
      reimbursementFor.value = "";
      reimbursementNote.value = "";
      setDateInputsFromISO("", reimbursementMonth, reimbursementDay, reimbursementYear);
    }

    function resetBuyListForm() {
      editingBuyItemId = null;
      buyListFormTitle.textContent = "Add an item";
      buyListSubmitBtn.textContent = "+ Add item";
      cancelBuyListEditBtn.style.display = "none";
      buyItemName.value = "";
      buyItemCost.value = "";
      buyItemLink.value = "";
      buyItemStore.value = "";
      buyItemPriority.value = "Medium";
      buyItemCategory.value = "Shopping";
      buyItemNote.value = "";
    }

    function renderReimbursements() {
      const outstanding = reimbursements.filter(item => item.status !== "Paid").reduce((sum, item) => sum + Number(item.amount), 0);
      const paid = reimbursements.filter(item => item.status === "Paid").reduce((sum, item) => sum + Number(item.amount), 0);
      reimbursementOutstandingTotal.textContent = formatCurrency(outstanding);
      reimbursementPaidTotal.textContent = formatCurrency(paid);
      reimbursementList.innerHTML = "";

      if (reimbursements.length === 0) {
        reimbursementList.innerHTML = '<div class="empty">No reimbursements yet.</div>';
        return;
      }

      [...reimbursements].sort((a, b) => new Date(b.dateRequested) - new Date(a.dateRequested)).forEach(item => {
        const div = document.createElement("div");
        div.className = "subscription-item";
        div.innerHTML = `
          <div>
            <div class="subscription-title-row">
              <span class="subscription-name">${escapeHtml(item.from)}</span>
              <span class="pill pill-status">${escapeHtml(item.status)}</span>
            </div>
            <div class="subscription-meta">Requested ${formatDateForDisplay(item.dateRequested)}${item.forText ? ` • ${escapeHtml(item.forText)}` : ""}</div>
            ${item.note ? `<div class="item-note">${escapeHtml(item.note)}</div>` : ""}
          </div>
          <div class="subscription-actions">
            <div class="amount-block amount-income">
              <div class="amount-block-label">Amount</div>
              <div class="amount-block-value">${formatCurrency(item.amount)}</div>
            </div>
            <button class="partial-btn" onclick="partialPayReimbursement('${item.id}')">Partial Pay</button>
            <button class="bought-btn" onclick="fullPayReimbursement('${item.id}')">Fully Paid</button>
            ${paymentHistoryRows.filter(h => h.reimbursementId === item.id).length > 0 ? `<button class="history-btn" onclick="showPaymentHistory('${item.id}')">History <span class="history-badge">${paymentHistoryRows.filter(h => h.reimbursementId === item.id).length}</span></button>` : ""}
            <button class="edit-btn" onclick="editReimbursement('${item.id}')">Edit</button>
            <button class="delete-btn" onclick="deleteReimbursement('${item.id}')">Delete</button>
          </div>`;
        reimbursementList.appendChild(div);
      });
    }

    function renderBuyList() {
      const total = buyListItems.reduce((sum, item) => sum + Number(item.cost), 0);
      buyListTotal.textContent = formatCurrency(total);
      buyListCount.textContent = String(buyListItems.length);
      buyListItemsEl.innerHTML = "";

      if (buyListItems.length === 0) {
        buyListItemsEl.innerHTML = '<div class="empty">No items in your buy list yet.</div>';
        return;
      }

      const priorityOrder = { High: 0, Medium: 1, Low: 2 };

      [...buyListItems].sort((a, b) => (priorityOrder[a.priority] ?? 1) - (priorityOrder[b.priority] ?? 1) || Number(b.cost) - Number(a.cost)).forEach(item => {
        const div = document.createElement("div");
        div.className = "subscription-item";
        const safeLink = String(item.link || "").trim();
        div.innerHTML = `
          <div>
            <div class="subscription-title-row">
              <span class="subscription-name">${escapeHtml(item.name)}</span>
              <span class="pill pill-priority">${escapeHtml(item.priority)}</span>
            </div>
            <div class="subscription-meta">
              ${item.store ? `${escapeHtml(item.store)} • ` : ""}${safeLink ? `<a class="external-link" href="${escapeHtml(safeLink)}" target="_blank" rel="noopener noreferrer">Open link</a>` : "No link"}
            </div>
            ${item.note ? `<div class="item-note">${escapeHtml(item.note)}</div>` : ""}
          </div>
          <div class="subscription-actions">
            <div class="amount-block amount-expense">
              <div class="amount-block-label">Cost</div>
              <div class="amount-block-value">${formatCurrency(item.cost)}</div>
            </div>
            <button class="edit-btn" onclick="editBuyItem('${item.id}')">Edit</button>
            <button class="bought-btn" onclick="buyItemBought('${item.id}')">✓ Bought</button>
            <button class="delete-btn" onclick="deleteBuyItem('${item.id}')">Delete</button>
          </div>`;
        buyListItemsEl.appendChild(div);
      });
    }


    function render() {
      updateYearFilter();
      updateMonthFilter();
      ensureOverviewFilterSelection();
      renderOverviewFilter();

      const filtered = getFilteredExpenses();
      const overviewFiltered = getOverviewFilteredExpenses();

      renderStats(overviewFiltered);
      renderOverviewBreakdown(overviewFiltered);
      renderExpenseChart(overviewFiltered);
      renderOverviewRecent(overviewFiltered);
      renderMoneyCalendar();
      renderExpenses(filtered);
      renderSubscriptions();
      renderReimbursements();
      renderBuyList();
      renderBuyListArchive();
      renderBudgets();
    }

    // ── EDIT / DELETE ──
    window.editExpense = function(id) {
      const e = expenses.find(x => x.id === id); if (!e) return;
      editingExpenseId = id;
      transactionType.value = e.type || "Expense"; expenseName.value = limitText(e.name,NAME_LIMIT);
      expenseAmount.value = Number(e.amount).toFixed(2);
      setDateInputsFromISO(e.date, expenseMonth, expenseDay, expenseYear);
      expenseNote.value = limitText(e.note,NOTE_LIMIT); expenseCategory.value = e.category||"Food";
      updateFormForType();
      // switch to transactions tab
      showPage("transactions");
      window.scrollTo({ top: 0, behavior: "smooth" });
    };

    window.deleteExpense = async function(id) {
      const expenseToDelete = expenses.find(e => e.id === id);
      if (!expenseToDelete) return;

      const isAutoSubscriptionCharge =
        Boolean(expenseToDelete.subscriptionChargeKey) ||
        Boolean(expenseToDelete.sourceSubscriptionId);

      if (isAutoSubscriptionCharge) {
        const keysToDelete = [];

        if (expenseToDelete.subscriptionChargeKey) {
          keysToDelete.push(String(expenseToDelete.subscriptionChargeKey).trim());
        }

        subscriptions.forEach(s => {
          if (
            normalizeKeyPart(s.name) === normalizeKeyPart(expenseToDelete.name) &&
            normalizeMoney(s.cost) === normalizeMoney(expenseToDelete.amount)
          ) {
            keysToDelete.push(buildSubscriptionChargeKey(s, expenseToDelete.date));
            keysToDelete.push(buildFallbackSubscriptionChargeKey(s, expenseToDelete.date));
          }
        });

        keysToDelete.forEach(k => {
          if (k && !deletedSubscriptionChargeKeys.includes(k)) {
            deletedSubscriptionChargeKeys.push(k);
          }
        });

        await saveDeletedSubscriptionChargeKeys();
      }

      expenses = expenses.filter(e => e.id !== id);
      await saveExpenses();

      if (editingExpenseId === id) {
        resetExpenseForm();
      }

      render();
    };

    window.editSubscription = function(id) {
      const s = subscriptions.find(x => x.id === id); if (!s) return;
      editingSubscriptionId = id;
      subscriptionFormTitle.textContent = "Edit subscription";
      subscriptionSubmitBtn.textContent = "Update subscription";
      cancelSubscriptionEditBtn.style.display = "block";
      subscriptionName.value = limitText(s.name,NAME_LIMIT); subscriptionCost.value = Number(s.cost).toFixed(2);
      subscriptionBilling.value = s.billing;
      setDateInputsFromISO(s.startDate, subscriptionMonth, subscriptionDay, subscriptionYear);
      subscriptionNote.value = limitText(s.note,NOTE_LIMIT);
      // switch to subscriptions tab
      showPage("subscriptions");
      subscriptionName.scrollIntoView({ behavior:"smooth", block:"center" });
    };

    window.deleteSubscription = async function(id) {
      subscriptions = subscriptions.filter(s => s.id && s.id !== id && s.id !== "undefined");
      await saveSubscriptions();
      if (editingSubscriptionId === id) resetSubscriptionForm();
      render();
    };


    window.editReimbursement = function(id) {
      const item = reimbursements.find(x => x.id === id);
      if (!item) return;

      editingReimbursementId = id;
      reimbursementFormTitle.textContent = "Edit reimbursement";
      reimbursementSubmitBtn.textContent = "Update reimbursement";
      cancelReimbursementEditBtn.style.display = "block";
      reimbursementFrom.value = limitText(item.from, NAME_LIMIT);
      reimbursementAmount.value = Number(item.amount).toFixed(2);
      reimbursementStatus.value = item.status || "Requested";
      setDateInputsFromISO(item.dateRequested, reimbursementMonth, reimbursementDay, reimbursementYear);
      reimbursementFor.value = limitText(item.forText, NAME_LIMIT);
      reimbursementNote.value = limitText(item.note, NOTE_LIMIT);
      showPage("reimbursement");
      reimbursementFrom.scrollIntoView({ behavior: "smooth", block: "center" });
    };

    window.deleteReimbursement = async function(id) {
      const hasPayments = paymentHistoryRows.some(h => h.reimbursementId === id);
      reimbursements = reimbursements.filter(item => item.id !== id);
      paymentHistoryRows = paymentHistoryRows.filter(h => h.reimbursementId !== id);
      if (!hasPayments) {
        expenses = expenses.filter(e => e.reimbursementId !== id);
      }
      if (editingReimbursementId === id) resetReimbursementForm();
      if (!hasPayments) {
        await saveExpenses();
      }
      await saveReimbursements();
      await savePaymentHistory();
      render();
    };

    window.editBuyItem = function(id) {
      const item = buyListItems.find(x => x.id === id);
      if (!item) return;

      editingBuyItemId = id;
      buyListFormTitle.textContent = "Edit item";
      buyListSubmitBtn.textContent = "Update item";
      cancelBuyListEditBtn.style.display = "block";
      buyItemName.value = limitText(item.name, NAME_LIMIT);
      buyItemCost.value = Number(item.cost).toFixed(2);
      buyItemLink.value = item.link || "";
      buyItemStore.value = limitText(item.store, NAME_LIMIT);
      buyItemPriority.value = item.priority || "Medium";
      buyItemCategory.value = item.category || "Shopping";
      buyItemNote.value = limitText(item.note, NOTE_LIMIT);
      showPage("buylist");
      buyItemName.scrollIntoView({ behavior: "smooth", block: "center" });
    };

    window.deleteBuyItem = async function(id) {
      try {
        buyListItems = buyListItems.filter(x => x.id !== id);

        if (editingBuyItemId === id) resetBuyListForm();

        await saveBuyListItems();

        render();
      } catch (err) {
        console.error("deleteBuyItem ERROR:", err);
        alert("Could not delete item: " + err.message);
      }
    };

    async function saveArchive(items) {
      const archiveItems = Array.isArray(items) ? items : buylistArchivedItems;
      const payload = { buylistArchivedItems: archiveItems };
      const urls = ["/api/buylist-archive", "/api/buylist-archived", "/api/buylist_archived"];
      let lastError = "Archive save failed.";

      for (const url of urls) {
        try {
          const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
          });

          if (!res.ok) {
            const txt = await res.text();
            lastError = `Archive save failed at ${url} (${res.status}): ${txt}`;
            console.error(lastError);
            continue;
          }

          const json = await res.json();
          if (json && json.success === true) {
            console.log(`Archive saved through ${url}`, json);
            return json;
          }

          lastError = `Archive save failed at ${url}: server did not confirm success.`;
          console.error(lastError);
        } catch (err) {
          lastError = `Archive save failed at ${url}: ${err.message}`;
          console.error(lastError);
        }
      }

      throw new Error(lastError);
    }

    function renderBuyListArchive() {
      archiveCountEl.textContent = `${buylistArchivedItems.length} item${buylistArchivedItems.length !== 1 ? "s" : ""}`;
      buyListArchiveEl.innerHTML = "";
      if (buylistArchivedItems.length === 0) {
        buyListArchiveEl.innerHTML = '<div class="empty">No purchased items yet.</div>';
        return;
      }
      [...buylistArchivedItems].sort((a, b) => new Date(b.boughtDate) - new Date(a.boughtDate)).forEach(item => {
        const div = document.createElement("div");
        div.className = "subscription-item";
        div.innerHTML = `
          <div>
            <div class="subscription-title-row">
              <span class="subscription-name">${escapeHtml(item.name)}</span>
              <span class="pill pill-${(item.category||"shopping").toLowerCase()}">${escapeHtml(item.category || "Shopping")}</span>
            </div>
            <div class="subscription-meta">Bought ${formatDateForDisplay(item.boughtDate)}${item.store ? ` • ${escapeHtml(item.store)}` : ""}</div>
            ${item.note ? `<div class="item-note">${escapeHtml(item.note)}</div>` : ""}
          </div>
          <div class="subscription-actions">
            <div class="amount-block amount-expense">
              <div class="amount-block-label">Cost</div>
              <div class="amount-block-value">${formatCurrency(item.cost)}</div>
            </div>
            <button class="delete-btn" onclick="deleteArchivedItem('${item.id}')">Delete</button>
          </div>`;
        buyListArchiveEl.appendChild(div);
      });
    }

    window.deleteArchivedItem = async function(id) {
      buylistArchivedItems = buylistArchivedItems.filter(x => x.id !== id);
      await saveArchive(buylistArchivedItems);
      renderBuyListArchive();
    };

    window.buyItemBought = async function(id) {
      try {
        const item = buyListItems.find(x => x.id === id);
        if (!item) { console.error("buyItemBought: item not found", id); return; }
        const today = new Date();
        const dateStr = today.toISOString().slice(0, 10);

        const archiveEntry = {
          id: crypto.randomUUID(),
          name: limitText(item.name, NAME_LIMIT),
          cost: Number(item.cost),
          category: item.category || "Shopping",
          store: item.store || "",
          note: item.note || "",
          priority: item.priority || "Medium",
          boughtDate: dateStr
        };
        console.log("buyItemBought: pushing to archive", archiveEntry);
        buylistArchivedItems.push(archiveEntry);
        console.log("buylistArchivedItems now:", buylistArchivedItems.length);

        expenses.push({
          id: crypto.randomUUID(),
          name: limitText(item.name, NAME_LIMIT),
          amount: Number(item.cost),
          type: "Expense",
          category: item.category || "Shopping",
          date: dateStr,
          note: limitText(`Bought from buy list${item.store ? ` • ${item.store}` : ""}`, NOTE_LIMIT),
          sourceSubscriptionId: "",
          subscriptionChargeKey: "",
          createdAt: today.toISOString()
        });

        buyListItems = buyListItems.filter(x => x.id !== id);
        if (editingBuyItemId === id) resetBuyListForm();

        await saveExpenses();
        await saveBuyListItems();
        console.log("buyItemBought: calling saveArchive with", buylistArchivedItems.length, "items");
        await saveArchive(buylistArchivedItems);
        console.log("buyItemBought: saveArchive done");
        render();
      } catch(err) {
        console.error("buyItemBought ERROR:", err);
        alert("Error in buyItemBought: " + err.message);
      }
    };

    window.partialPayReimbursement = function(id) {
      const item = reimbursements.find(x => x.id === id);
      if (!item) return;
      showPartialPayModal(item);
    };

    window.fullPayReimbursement = async function(id) {
      const item = reimbursements.find(x => x.id === id);
      if (!item) return;
      const now = new Date();
      const dateStr = now.toISOString().slice(0, 10);

      // Record into paymentHistoryRows
      paymentHistoryRows.push({
        id: crypto.randomUUID(),
        reimbursementId: id,
        date: dateStr,
        amount: Number(item.amount),
        note: "Fully paid"
      });

      expenses.push({
        id: crypto.randomUUID(),
        name: limitText(item.from, NAME_LIMIT),
        amount: Number(item.amount),
        type: "Income",
        category: "Income",
        date: dateStr,
        note: limitText(item.forText ? `For: ${item.forText}` : "Reimbursement received", NOTE_LIMIT),
        sourceSubscriptionId: "",
        subscriptionChargeKey: "",
        createdAt: now.toISOString()
      });
      reimbursements = reimbursements.filter(x => x.id !== id);
      paymentHistoryRows = paymentHistoryRows.filter(h => h.reimbursementId !== id);
      if (editingReimbursementId === id) resetReimbursementForm();
      await saveExpenses();
      await saveReimbursements();
      await savePaymentHistory();
      render();
    };

    function showPartialPayModal(item) {
      const overlay = document.createElement("div");
      overlay.className = "modal-overlay";
      overlay.innerHTML = `
        <div class="modal-box">
          <div class="modal-title">Partial Payment</div>
          <div class="modal-sub">From <strong>${escapeHtml(item.from)}</strong> — outstanding: <strong>${formatCurrency(item.amount)}</strong><br><span style="font-size:12px;color:var(--text-muted)">You can enter more than the outstanding amount.</span></div>
          <input class="modal-input" id="partialPayInput" type="text" inputmode="decimal" placeholder="Amount received" />
          <div class="modal-actions">
            <button class="modal-cancel-btn" id="partialPayCancel">Cancel</button>
            <button class="modal-confirm-btn" id="partialPayConfirm">Apply</button>
          </div>
        </div>`;
      document.body.appendChild(overlay);
      const input = overlay.querySelector("#partialPayInput");
      input.focus();

      function cleanup() { document.body.removeChild(overlay); }

      overlay.querySelector("#partialPayCancel").addEventListener("click", cleanup);
      overlay.addEventListener("click", e => { if (e.target === overlay) cleanup(); });

      overlay.querySelector("#partialPayConfirm").addEventListener("click", async () => {
        const paid = Number(input.value);
        if (!paid || paid <= 0) { input.style.borderColor = "#dc2626"; return; }

        const now = new Date();
        const dateStr = now.toISOString().slice(0, 10);

        // Record into paymentHistoryRows.
        const historyEntry = {
          id: crypto.randomUUID(),
          reimbursementId: item.id,
          date: dateStr,
          amount: Number(paid.toFixed(2)),
          note: "Partial payment"
        };
        paymentHistoryRows.push(historyEntry);

        // Add the received amount as Income in expenses
        expenses.push({
          id: crypto.randomUUID(),
          name: limitText(item.from, NAME_LIMIT),
          amount: Number(paid.toFixed(2)),
          type: "Income",
          category: "Income",
          date: dateStr,
          note: limitText(item.forText ? `For: ${item.forText}` : "Reimbursement received", NOTE_LIMIT),
          sourceSubscriptionId: "",
          subscriptionChargeKey: "",
          createdAt: now.toISOString()
        });

        const remaining = Number((item.amount - paid).toFixed(2));
        if (remaining <= 0) {
          // Fully paid (or overpaid) — remove the reimbursement and its history
          reimbursements = reimbursements.filter(x => x.id !== item.id);
          paymentHistoryRows = paymentHistoryRows.filter(h => h.reimbursementId !== item.id);
        } else {
          // Partially paid — reduce the outstanding amount, keep paymentHistory in sync for display
          reimbursements = reimbursements.map(x => x.id === item.id ? {
            ...x,
            amount: remaining,
            status: "Requested",
            paymentHistory: [...(x.paymentHistory || []), historyEntry]
          } : x);
        }

        await saveExpenses();
        await saveReimbursements();
        await savePaymentHistory();
        render();
        cleanup();
      });
    }

    window.showPaymentHistory = function(id) {
      const item = reimbursements.find(x => x.id === id);
      if (!item) return;
      const history = paymentHistoryRows.filter(h => h.reimbursementId === id);
      const total = history.reduce((sum, e) => sum + Number(e.amount), 0);

      const overlay = document.createElement("div");
      overlay.className = "modal-overlay";
      overlay.innerHTML = `
        <div class="modal-box" style="width:420px;">
          <div class="modal-title">Payment History</div>
          <div class="modal-sub">From <strong>${escapeHtml(item.from)}</strong>${item.forText ? ` • ${escapeHtml(item.forText)}` : ""}<br>
            <span style="font-size:12px;">Total received so far: <strong style="color:#059669">${formatCurrency(total)}</strong> &nbsp;|&nbsp; Still outstanding: <strong style="color:#dc2626">${formatCurrency(item.amount)}</strong></span>
          </div>
          <div class="history-list">
            ${history.length === 0
              ? '<div style="color:var(--text-muted);font-size:13px;text-align:center;padding:12px 0;">No payments recorded yet.</div>'
              : [...history].reverse().map(e => `
                <div class="history-entry">
                  <div class="history-entry-left">
                    <div class="history-entry-date">${formatDateForDisplay(e.date)}</div>
                    <div class="history-entry-note">${escapeHtml(e.note || "Payment")}</div>
                  </div>
                  <div class="history-entry-amount">+${formatCurrency(e.amount)}</div>
                </div>`).join("")
            }
          </div>
          <div class="modal-actions">
            <button class="modal-cancel-btn" id="historyClose">Close</button>
          </div>
        </div>`;
      document.body.appendChild(overlay);
      overlay.querySelector("#historyClose").addEventListener("click", () => document.body.removeChild(overlay));
      overlay.addEventListener("click", e => { if (e.target === overlay) document.body.removeChild(overlay); });
    };


    // ── BUDGET ──
    const budgetForm = document.getElementById("budgetForm");
    const budgetCategory = document.getElementById("budgetCategory");
    const budgetAmount = document.getElementById("budgetAmount");
    const budgetPeriod = document.getElementById("budgetPeriod");
    const budgetSubmitBtn = document.getElementById("budgetSubmitBtn");
    const budgetFormTitle = document.getElementById("budgetFormTitle");
    const cancelBudgetEditBtn = document.getElementById("cancelBudgetEditBtn");
    const budgetMonthSelect = document.getElementById("budgetMonthSelect");
    const budgetYearSelect = document.getElementById("budgetYearSelect");

    let editingBudgetId = null;

    async function saveBudgets() {
      try {
        const res = await fetch("/api/budgets", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ budgets }) });
        if (!res.ok) { const err = await res.json(); console.error("saveBudgets error:", err); }
      } catch (e) { console.error("saveBudgets fetch failed:", e); }
    }

    function getBudgetYears() {
      const years = new Set();
      const now = new Date();
      for (let i = -2; i <= 2; i++) years.add(now.getFullYear() + i);
      expenses.forEach(e => { if (e.date) years.add(Number(e.date.slice(0,4))); });
      return [...years].sort().reverse();
    }

    function getSelectedBudgetMonth() {
      const m = budgetMonthSelect.value || String(new Date().getMonth() + 1).padStart(2,"0");
      const y = budgetYearSelect.value || String(new Date().getFullYear());
      return `${y}-${m}`;
    }

    function populateBudgetPickers() {
      const now = new Date();
      const curMonth = String(now.getMonth()+1).padStart(2,"0");
      const curYear = String(now.getFullYear());

      const monthNames = ["January","February","March","April","May","June","July","August","September","October","November","December"];
      if (!budgetMonthSelect.innerHTML) {
        budgetMonthSelect.innerHTML = monthNames.map((name, i) => {
          const val = String(i+1).padStart(2,"0");
          return `<option value="${val}"${val===curMonth?" selected":""}>${name}</option>`;
        }).join("");
      }

      const years = getBudgetYears();
      const prevYear = budgetYearSelect.value;
      budgetYearSelect.innerHTML = years.map(y =>
        `<option value="${y}"${String(y)===(prevYear||curYear)?" selected":""}>${y}</option>`
      ).join("");
    }

    function renderBudgets() {
      populateBudgetPickers();
      const selectedMonth = getSelectedBudgetMonth();
      const [selYear, selMonth] = selectedMonth.split("-").map(Number);

      // Filter expenses to selected period per budget
      function getSpent(budget) {
        return expenses
          .filter(e => {
            if (e.type === "Income") return false;
            if ((e.category || "").toLowerCase() !== budget.category.toLowerCase()) return false;
            if (!e.date) return false;
            const [ey, em] = e.date.split("-").map(Number);
            if (budget.period === "Annual") return ey === selYear;
            return ey === selYear && em === selMonth;
          })
          .reduce((sum, e) => sum + Number(e.amount), 0);
      }

      const totalLimit = budgets.reduce((sum, b) => {
        return sum + (b.period === "Annual" ? b.amount / 12 : b.amount);
      }, 0);
      document.getElementById("budgetTotalLimit").textContent = formatCurrency(totalLimit);

      let overCount = 0;
      budgets.forEach(b => { if (getSpent(b) > b.amount) overCount++; });
      document.getElementById("budgetOverCount").textContent = overCount;

      const list = document.getElementById("budgetList");
      list.innerHTML = "";

      if (budgets.length === 0) {
        list.innerHTML = '<div class="empty">No budgets set yet. Add one to get started.</div>';
        return;
      }

      // Sort: over budget first, then by category
      const sorted = [...budgets].sort((a, b) => {
        const aOver = getSpent(a) > a.amount;
        const bOver = getSpent(b) > b.amount;
        if (aOver && !bOver) return -1;
        if (!aOver && bOver) return 1;
        return a.category.localeCompare(b.category);
      });

      sorted.forEach(b => {
        const spent = getSpent(b);
        const pct = b.amount > 0 ? Math.min((spent / b.amount) * 100, 100) : 0;
        const rawPct = b.amount > 0 ? (spent / b.amount) * 100 : 0;
        const isOver = spent > b.amount;
        const isWarn = !isOver && rawPct >= 80;
        const barClass = isOver ? "budget-bar-over" : isWarn ? "budget-bar-warn" : "budget-bar-ok";
        const badge = isOver
          ? `<span class="budget-over-badge">Over by ${formatCurrency(spent - b.amount)}</span>`
          : isWarn
          ? `<span class="budget-warn-badge">${Math.round(rawPct)}% used</span>`
          : `<span class="budget-ok-badge">${Math.round(rawPct)}% used</span>`;
        const periodLabel = b.period === "Annual" ? `Annual · ${selYear}` : `Monthly · ${new Date(selYear, selMonth-1, 1).toLocaleString("default",{month:"long"})} ${selYear}`;

        const div = document.createElement("div");
        div.className = "budget-item";
        div.innerHTML = `
          <div class="budget-item-header">
            <div class="budget-item-left">
              <span class="pill pill-${b.category.toLowerCase()}">${b.category}</span>
              ${badge}
              <span style="font-size:12px;color:var(--text-muted);">${periodLabel}</span>
            </div>
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <span class="budget-item-amounts"><strong>${formatCurrency(spent)}</strong> / ${formatCurrency(b.amount)}</span>
              <div class="budget-actions">
                <button class="edit-btn" onclick="editBudget('${b.id}')">Edit</button>
                <button class="delete-btn" onclick="deleteBudget('${b.id}')">Delete</button>
              </div>
            </div>
          </div>
          <div class="budget-bar-track">
            <div class="budget-bar-fill ${barClass}" style="width:${pct}%"></div>
          </div>
          <div class="budget-pct">${formatCurrency(b.amount - spent >= 0 ? b.amount - spent : 0)} remaining</div>`;
        list.appendChild(div);
      });
    }

    function resetBudgetForm() {
      editingBudgetId = null;
      budgetForm.reset();
      budgetCategory.value = "Food";
      budgetPeriod.value = "Monthly";
      budgetFormTitle.textContent = "Set a budget";
      budgetSubmitBtn.textContent = "+ Set budget";
      cancelBudgetEditBtn.style.display = "none";
    }

    window.editBudget = function(id) {
      const b = budgets.find(x => x.id === id);
      if (!b) return;
      editingBudgetId = id;
      budgetCategory.value = b.category;
      budgetAmount.value = Number(b.amount).toFixed(2);
      budgetPeriod.value = b.period || "Monthly";
      budgetFormTitle.textContent = "Edit budget";
      budgetSubmitBtn.textContent = "Save changes";
      cancelBudgetEditBtn.style.display = "";
      showPage("budget");
      budgetAmount.scrollIntoView({ behavior: "smooth", block: "center" });
    };

    window.deleteBudget = function(id) {
      budgets = budgets.filter(x => x.id !== id);
      saveBudgets();
      render();
    };

    cancelBudgetEditBtn.style.display = "none";
    cancelBudgetEditBtn.addEventListener("click", resetBudgetForm);
    budgetMonthSelect.addEventListener("change", renderBudgets);
    budgetYearSelect.addEventListener("change", renderBudgets);

    budgetForm.addEventListener("submit", async e => {
      e.preventDefault();
      const amount = Number(budgetAmount.value);
      if (!amount || amount <= 0) return;

      // One budget per category — replace if exists for same category (unless editing a different one)
      const existingIdx = budgets.findIndex(b =>
        b.category === budgetCategory.value && b.id !== editingBudgetId
      );

      const data = {
        id: editingBudgetId || crypto.randomUUID(),
        category: budgetCategory.value,
        amount: Number(amount.toFixed(2)),
        period: budgetPeriod.value
      };

      if (editingBudgetId) {
        budgets = budgets.map(b => b.id === editingBudgetId ? data : b);
      } else if (existingIdx >= 0) {
        // Replace existing budget for that category
        budgets[existingIdx] = data;
      } else {
        budgets.push(data);
      }

      await saveBudgets();
      resetBudgetForm();
      render();
    });

    // ── FORM SUBMIT ──
    expenseForm.addEventListener("submit", async event => {
      event.preventDefault();
      const amount = Number(expenseAmount.value);
      const parsedDate = getISOFromDateInputs(expenseMonth, expenseDay, expenseYear);
      if (!expenseName.value.trim() || amount <= 0) return;
      if (!parsedDate) { alert("Please enter a valid date in MM / DD / YYYY format."); return; }
      const isIncome = transactionType.value === "Income";
      const data = { name: limitText(expenseName.value,NAME_LIMIT), amount: Number(amount.toFixed(2)), type: transactionType.value, category: isIncome?"Income":expenseCategory.value, date: parsedDate, note: limitText(expenseNote.value,NOTE_LIMIT), sourceSubscriptionId:"", subscriptionChargeKey:"" };
      if (editingExpenseId) {
        expenses = expenses.map(e => e.id===editingExpenseId ? {...e,...data} : e);
      } else {
        expenses.push({ id: crypto.randomUUID(), ...data, createdAt: new Date().toISOString() });
      }
      await saveExpenses(); resetExpenseForm(); render();
    });

    subscriptionForm.addEventListener("submit", async event => {
      event.preventDefault();
      const cost = Number(subscriptionCost.value);
      const parsedDate = getISOFromDateInputs(subscriptionMonth, subscriptionDay, subscriptionYear);
      if (!subscriptionName.value.trim() || cost <= 0) return;
      if (!parsedDate) { alert("Please enter a valid subscription start date in MM / DD / YYYY format."); return; }
      const data = { name: limitText(subscriptionName.value,NAME_LIMIT), cost: Number(cost.toFixed(2)), billing: subscriptionBilling.value, startDate: parsedDate, note: limitText(subscriptionNote.value,NOTE_LIMIT) };
      if (editingSubscriptionId) {
        subscriptions = subscriptions.map(s => s.id===editingSubscriptionId ? {...s,...data} : s);
      } else {
        subscriptions.push({ id: crypto.randomUUID(), ...data });
      }
      await saveSubscriptions();
      await generateSubscriptionExpenses();
      resetSubscriptionForm();
      render();
    });

    cancelExpenseEditBtn.addEventListener("click", () => { resetExpenseForm(); render(); });
    cancelSubscriptionEditBtn.addEventListener("click", () => { resetSubscriptionForm(); render(); });

    overviewModeTabs.addEventListener("click", event => {
      const button = event.target.closest("[data-overview-mode]");
      if (!button) return;
      const nextMode = button.dataset.overviewMode;
      if (nextMode === overviewFilterMode) return;
      overviewFilterMode = nextMode;

      if (nextMode === "month" || nextMode === "quarter") {
        ensureOverviewSelectedYear();
        overviewFilterValue = "";
      } else {
        overviewFilterValue = nextMode === "all" ? "all" : "";
      }

      render();
    });

    overviewPeriodOptions.addEventListener("click", event => {
      const button = event.target.closest("[data-overview-value]");
      if (!button) return;
      overviewFilterValue = button.dataset.overviewValue;
      render();
    });

    overviewThisMonthBtn.addEventListener("click", () => {
      const currentMonth = getCurrentMonthKey();
      overviewFilterMode = "month";
      overviewSelectedYear = currentMonth.slice(0, 4);
      overviewFilterValue = currentMonth;
      render();
    });

    overviewYearSelect.addEventListener("change", () => {
      overviewSelectedYear = overviewYearSelect.value;
      overviewFilterValue = "";
      render();
    });

    chartModeButtons.addEventListener("click", event => {
      const button = event.target.closest("[data-chart-mode]");
      if (!button) return;
      overviewChartMode = button.dataset.chartMode;
      render();
    });

    calendarModeTabs.addEventListener("click", event => {
      const button = event.target.closest("[data-calendar-mode]");
      if (!button) return;
      moneyCalendarMode = button.dataset.calendarMode;
      moneyCalendarDate = new Date(moneyCalendarDate.getFullYear(), moneyCalendarDate.getMonth(), 1);
      render();
    });

    calendarMonthSelect.addEventListener("change", () => {
      moneyCalendarMode = "month";
      moneyCalendarDate = new Date(moneyCalendarDate.getFullYear(), Number(calendarMonthSelect.value), 1);
      render();
    });

    calendarYearSelect.addEventListener("change", () => {
      moneyCalendarDate = new Date(Number(calendarYearSelect.value), moneyCalendarDate.getMonth(), 1);
      render();
    });

    calendarPrevBtn.addEventListener("click", () => {
      const year = moneyCalendarDate.getFullYear();
      const month = moneyCalendarDate.getMonth();
      moneyCalendarDate = moneyCalendarMode === "year"
        ? new Date(year - 1, 0, 1)
        : new Date(year, month - 1, 1);
      render();
    });

    calendarNextBtn.addEventListener("click", () => {
      const year = moneyCalendarDate.getFullYear();
      const month = moneyCalendarDate.getMonth();
      moneyCalendarDate = moneyCalendarMode === "year"
        ? new Date(year + 1, 0, 1)
        : new Date(year, month + 1, 1);
      render();
    });

    document.getElementById("viewAllBtn").addEventListener("click", () => {
      showPage("transactions");
    });
    useTodayExpenseBtn.addEventListener("click", () => setTodayDateInputs(expenseMonth, expenseDay, expenseYear));
    useTodaySubscriptionBtn.addEventListener("click", () => setTodayDateInputs(subscriptionMonth, subscriptionDay, subscriptionYear));
    searchInput.addEventListener("input", render);
    typeFilter.addEventListener("change", render);
    categoryFilter.addEventListener("change", render);
    yearFilter.addEventListener("change", () => { monthFilter.value = "All"; render(); });
    monthFilter.addEventListener("change", render);
    sortFilter.addEventListener("change", render);
    transactionType.addEventListener("change", updateFormForType);

    resetFiltersBtn.addEventListener("click", () => {
      searchInput.value = "";
      typeFilter.value = "All";
      categoryFilter.value = "All";
      yearFilter.value = "All";
      monthFilter.value = "All";
      sortFilter.value = "dateNewest";
      render();
    });

    collapseAllBtn.addEventListener("click", () => {
      getFilteredExpenses().forEach(e => { collapsedMonths[getMonth(e.date)] = true; });
      saveCollapsedMonths(); render();
    });

    expandAllBtn.addEventListener("click", () => {
      getFilteredExpenses().forEach(e => { collapsedMonths[getMonth(e.date)] = false; });
      saveCollapsedMonths(); render();
    });

    function formatDateForCsvExport(isoDate) {
      const displayDate = formatDateForDisplay(isoDate);
      return displayDate ? `\t${displayDate}` : "";
    }

    function getExportableExpenses(forCsv = false, sourceExpenses = expenses) {
      return [...sourceExpenses]
        .map(e => ({
          name: e.name || "",
          amount: Number(e.amount || 0).toFixed(2),
          type: e.type || "Expense",
          category: e.category || "",
          date: forCsv ? formatDateForCsvExport(e.date) : formatDateForDisplay(e.date),
          note: e.note || ""
        }));
    }

    function getExportableSubscriptions(forCsv = false) {
      return subscriptions.map(s => ({
        name: s.name || "",
        cost: Number(s.cost || 0).toFixed(2),
        billing: s.billing || "Monthly",
        startDate: forCsv ? formatDateForCsvExport(s.startDate) : formatDateForDisplay(s.startDate),
        note: s.note || ""
      }));
    }

    function escapeXml(value) {
      return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&apos;");
    }

    function columnName(index) {
      let name = "";
      let n = index + 1;

      while (n > 0) {
        const remainder = (n - 1) % 26;
        name = String.fromCharCode(65 + remainder) + name;
        n = Math.floor((n - 1) / 26);
      }

      return name;
    }

    function createXlsxBlob(headers, rows, sheetName = "Expenses") {
      const encoder = new TextEncoder();

      const columnWidths = [22, 14, 16, 18, 16, 45];

      const colsXml = columnWidths.map((width, index) => (
        `<col min="${index + 1}" max="${index + 1}" width="${width}" customWidth="1"/>`
      )).join("");

      function cellXml(value, colIndex, rowIndex, isNumber = false) {
        const ref = `${columnName(colIndex)}${rowIndex}`;

        if (isNumber && value !== "" && !Number.isNaN(Number(value))) {
          return `<c r="${ref}"><v>${Number(value)}</v></c>`;
        }

        return `<c r="${ref}" t="inlineStr"><is><t>${escapeXml(value)}</t></is></c>`;
      }

      const headerRow = `<row r="1">${headers.map((header, index) => (
        cellXml(header, index, 1)
      )).join("")}</row>`;

      const dataRows = rows.map((row, rowIndex) => {
        const excelRowIndex = rowIndex + 2;
        return `<row r="${excelRowIndex}">${headers.map((header, colIndex) => (
          cellXml(row[header], colIndex, excelRowIndex, header === "amount" || header === "cost")
        )).join("")}</row>`;
      }).join("");

      const sheetXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
        <worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
          <cols>${colsXml}</cols>
          <sheetData>${headerRow}${dataRows}</sheetData>
        </worksheet>`;

      const files = {
        "[Content_Types].xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
          <Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
            <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
            <Default Extension="xml" ContentType="application/xml"/>
            <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
            <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
            <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
          </Types>`,
        "_rels/.rels": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
          <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
            <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
          </Relationships>`,
        "xl/workbook.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
          <workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"
            xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
            <sheets>
              <sheet name="${escapeXml(sheetName)}" sheetId="1" r:id="rId1"/>
            </sheets>
          </workbook>`,
        "xl/_rels/workbook.xml.rels": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
          <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
            <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
            <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
          </Relationships>`,
        "xl/styles.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
          <styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
            <fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts>
            <fills count="1"><fill><patternFill patternType="none"/></fill></fills>
            <borders count="1"><border/></borders>
            <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
            <cellXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/></cellXfs>
            <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
          </styleSheet>`,
        "xl/worksheets/sheet1.xml": sheetXml
      };

      const crcTable = (() => {
        const table = new Uint32Array(256);
        for (let i = 0; i < 256; i++) {
          let c = i;
          for (let j = 0; j < 8; j++) {
            c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
          }
          table[i] = c >>> 0;
        }
        return table;
      })();

      function crc32(data) {
        let crc = 0xffffffff;
        for (let i = 0; i < data.length; i++) {
          crc = crcTable[(crc ^ data[i]) & 0xff] ^ (crc >>> 8);
        }
        return (crc ^ 0xffffffff) >>> 0;
      }

      function u16(value) {
        const arr = new Uint8Array(2);
        new DataView(arr.buffer).setUint16(0, value, true);
        return arr;
      }

      function u32(value) {
        const arr = new Uint8Array(4);
        new DataView(arr.buffer).setUint32(0, value, true);
        return arr;
      }

      function strBytes(value) {
        return encoder.encode(value);
      }

      function concatBytes(parts) {
        const totalLength = parts.reduce((sum, part) => sum + part.length, 0);
        const output = new Uint8Array(totalLength);
        let offset = 0;

        parts.forEach(part => {
          output.set(part, offset);
          offset += part.length;
        });

        return output;
      }

      const localParts = [];
      const centralParts = [];
      let offset = 0;

      Object.entries(files).forEach(([filename, content]) => {
        const nameBytes = strBytes(filename);
        const dataBytes = strBytes(content);
        const crc = crc32(dataBytes);

        const localHeader = concatBytes([
          u32(0x04034b50),
          u16(20),
          u16(0),
          u16(0),
          u16(0),
          u16(0),
          u32(crc),
          u32(dataBytes.length),
          u32(dataBytes.length),
          u16(nameBytes.length),
          u16(0),
          nameBytes
        ]);

        localParts.push(localHeader, dataBytes);

        const centralHeader = concatBytes([
          u32(0x02014b50),
          u16(20),
          u16(20),
          u16(0),
          u16(0),
          u16(0),
          u16(0),
          u32(crc),
          u32(dataBytes.length),
          u32(dataBytes.length),
          u16(nameBytes.length),
          u16(0),
          u16(0),
          u16(0),
          u16(0),
          u32(0),
          u32(offset),
          nameBytes
        ]);

        centralParts.push(centralHeader);
        offset += localHeader.length + dataBytes.length;
      });

      const centralDirectory = concatBytes(centralParts);
      const localFiles = concatBytes(localParts);

      const endOfCentralDirectory = concatBytes([
        u32(0x06054b50),
        u16(0),
        u16(0),
        u16(Object.keys(files).length),
        u16(Object.keys(files).length),
        u32(centralDirectory.length),
        u32(localFiles.length),
        u16(0)
      ]);

      const zipBytes = concatBytes([localFiles, centralDirectory, endOfCentralDirectory]);

      return new Blob([zipBytes], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      });
    }

    function parseCsvText(csvText) {
      const rows = [];
      let row = [];
      let field = "";
      let insideQuotes = false;

      for (let i = 0; i < csvText.length; i++) {
        const char = csvText[i];
        const nextChar = csvText[i + 1];

        if (char === '"' && insideQuotes && nextChar === '"') {
          field += '"';
          i++;
          continue;
        }

        if (char === '"') {
          insideQuotes = !insideQuotes;
          continue;
        }

        if (char === "," && !insideQuotes) {
          row.push(field);
          field = "";
          continue;
        }

        if ((char === "\n" || char === "\r") && !insideQuotes) {
          if (char === "\r" && nextChar === "\n") i++;
          row.push(field);

          if (row.some(cell => String(cell).trim() !== "")) {
            rows.push(row);
          }

          row = [];
          field = "";
          continue;
        }

        field += char;
      }

      row.push(field);
      if (row.some(cell => String(cell).trim() !== "")) {
        rows.push(row);
      }

      return rows;
    }

    function parseImportDate(value) {
      const cleaned = String(value || "").replace(/^\t/, "").trim();
      if (!cleaned) return null;

      const isoMatch = cleaned.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
      if (isoMatch) {
        const year = Number(isoMatch[1]);
        const month = Number(isoMatch[2]);
        const day = Number(isoMatch[3]);
        const testDate = new Date(year, month - 1, day);

        if (testDate.getFullYear() === year && testDate.getMonth() === month - 1 && testDate.getDate() === day) {
          return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
        }

        return null;
      }

      const slashMatch = cleaned.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
      if (slashMatch) {
        const month = Number(slashMatch[1]);
        const day = Number(slashMatch[2]);
        const year = Number(slashMatch[3]);
        const testDate = new Date(year, month - 1, day);

        if (testDate.getFullYear() === year && testDate.getMonth() === month - 1 && testDate.getDate() === day) {
          return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
        }

        return null;
      }

      return null;
    }

    function parseTransactionsFromRows(rows) {
      if (rows.length < 2) return [];

      const headers = rows[0].map(header => String(header || "").trim().toLowerCase());
      const indexOf = name => headers.indexOf(name);

      const nameIndex = indexOf("name");
      const amountIndex = indexOf("amount");
      const typeIndex = indexOf("type");
      const categoryIndex = indexOf("category");
      const dateIndex = indexOf("date");
      const noteIndex = indexOf("note");

      if (nameIndex === -1 || amountIndex === -1 || dateIndex === -1) {
        alert("Import needs at least these columns: name, amount, date.");
        return [];
      }

      return rows.slice(1).map(row => {
        const name = limitText(row[nameIndex], NAME_LIMIT);
        const amount = Number(String(row[amountIndex] || "").replace(/[$,]/g, "").trim());
        const rawType = typeIndex >= 0 ? String(row[typeIndex] || "").trim() : "Expense";
        const type = rawType.toLowerCase() === "income" ? "Income" : "Expense";
        const date = parseImportDate(row[dateIndex]);

        let category = categoryIndex >= 0 ? String(row[categoryIndex] || "").trim() : "Other";
        if (type === "Income") {
          category = "Income";
        } else if (!categories.includes(category)) {
          category = "Other";
        }

        const note = noteIndex >= 0 ? limitText(row[noteIndex], NOTE_LIMIT) : "";

        if (!name || !date || !Number.isFinite(amount) || amount <= 0) {
          return null;
        }

        return {
          id: crypto.randomUUID(),
          name,
          amount: Number(amount.toFixed(2)),
          type,
          category,
          date,
          note,
          sourceSubscriptionId: "",
          subscriptionChargeKey: "",
          createdAt: new Date().toISOString()
        };
      }).filter(Boolean);
    }

    function parseTransactionsFromCsv(csvText) {
      return parseTransactionsFromRows(parseCsvText(csvText));
    }

    function parseSubscriptionsFromRows(rows) {
      if (rows.length < 2) return [];

      const headers = rows[0].map(header => String(header || "").trim().toLowerCase());
      const indexOf = name => headers.indexOf(name);

      const nameIndex = indexOf("name");
      const costIndex = indexOf("cost");
      const billingIndex = indexOf("billing");
      const startDateIndex = indexOf("startdate");
      const noteIndex = indexOf("note");

      if (nameIndex === -1 || costIndex === -1 || startDateIndex === -1) {
        alert("Import needs at least these columns: name, cost, startDate.");
        return [];
      }

      return rows.slice(1).map(row => {
        const name = limitText(row[nameIndex], NAME_LIMIT);
        const cost = Number(String(row[costIndex] || "").replace(/[$,]/g, "").trim());
        const rawBilling = billingIndex >= 0 ? String(row[billingIndex] || "").trim() : "Monthly";
        const billing = rawBilling.toLowerCase() === "annually" || rawBilling.toLowerCase() === "annual" ? "Annually" : "Monthly";
        const startDate = parseImportDate(row[startDateIndex]);
        const note = noteIndex >= 0 ? limitText(row[noteIndex], NOTE_LIMIT) : "";

        if (!name || !startDate || !Number.isFinite(cost) || cost <= 0) {
          return null;
        }

        return {
          id: crypto.randomUUID(),
          name,
          cost: Number(cost.toFixed(2)),
          billing,
          startDate,
          note
        };
      }).filter(Boolean);
    }

    function parseSubscriptionsFromCsv(csvText) {
      return parseSubscriptionsFromRows(parseCsvText(csvText));
    }

    function getZipFileTextFromStoredXlsx(arrayBuffer, targetFilename) {
      const view = new DataView(arrayBuffer);
      const decoder = new TextDecoder("utf-8");
      let offset = 0;

      while (offset < view.byteLength - 30) {
        const signature = view.getUint32(offset, true);

        if (signature !== 0x04034b50) {
          offset++;
          continue;
        }

        const compressionMethod = view.getUint16(offset + 8, true);
        const compressedSize = view.getUint32(offset + 18, true);
        const uncompressedSize = view.getUint32(offset + 22, true);
        const fileNameLength = view.getUint16(offset + 26, true);
        const extraLength = view.getUint16(offset + 28, true);
        const fileNameStart = offset + 30;
        const fileNameEnd = fileNameStart + fileNameLength;
        const fileName = decoder.decode(new Uint8Array(arrayBuffer, fileNameStart, fileNameLength));
        const dataStart = fileNameEnd + extraLength;
        const dataEnd = dataStart + compressedSize;

        if (fileName === targetFilename) {
          if (compressionMethod !== 0) {
            throw new Error("This XLSX uses compression. Please import the original file exported from this app, or save it as CSV first.");
          }

          return decoder.decode(new Uint8Array(arrayBuffer, dataStart, uncompressedSize));
        }

        offset = dataEnd;
      }

      return "";
    }

    function columnIndexFromCellRef(cellRef) {
      const letters = String(cellRef || "").match(/[A-Z]+/i);
      if (!letters) return 0;

      return letters[0].toUpperCase().split("").reduce((sum, char) => (
        sum * 26 + (char.charCodeAt(0) - 64)
      ), 0) - 1;
    }

    function parseRowsFromSheetXml(sheetXml) {
      const doc = new DOMParser().parseFromString(sheetXml, "application/xml");
      const parserError = doc.querySelector("parsererror");

      if (parserError) {
        throw new Error("Could not read the exported Excel file.");
      }

      return Array.from(doc.querySelectorAll("sheetData row")).map(rowNode => {
        const cells = [];

        rowNode.querySelectorAll("c").forEach(cellNode => {
          const ref = cellNode.getAttribute("r") || "";
          const columnIndex = columnIndexFromCellRef(ref);
          const inlineText = cellNode.querySelector("is t");
          const valueNode = cellNode.querySelector("v");
          cells[columnIndex] = inlineText
            ? inlineText.textContent
            : valueNode
              ? valueNode.textContent
              : "";
        });

        return cells.map(value => value ?? "");
      }).filter(row => row.some(cell => String(cell).trim() !== ""));
    }

    async function parseRowsFromXlsxFile(file) {
      const arrayBuffer = await file.arrayBuffer();
      const sheetXml = getZipFileTextFromStoredXlsx(arrayBuffer, "xl/worksheets/sheet1.xml");

      if (!sheetXml) {
        throw new Error("Could not find the worksheet in this XLSX file.");
      }

      return parseRowsFromSheetXml(sheetXml);
    }

    async function parseTransactionsFromXlsxFile(file) {
      return parseTransactionsFromRows(await parseRowsFromXlsxFile(file));
    }

    async function parseSubscriptionsFromXlsxFile(file) {
      return parseSubscriptionsFromRows(await parseRowsFromXlsxFile(file));
    }

    exportCsvBtn.addEventListener("click", () => {
      const header = ["name","amount","type","category","date","note"];
      const filteredForExport = getFilteredExpenses();
      const exportRows = getExportableExpenses(false, filteredForExport);
      const blob = createXlsxBlob(header, exportRows, "Expenses");
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a"); link.href=url; link.download="expenses.xlsx";
      document.body.appendChild(link); link.click(); document.body.removeChild(link); URL.revokeObjectURL(url);
    });

    exportSubscriptionsCsvBtn.addEventListener("click", () => {
      const header = ["name","cost","billing","startDate","note"];
      const exportRows = getExportableSubscriptions(false);
      const blob = createXlsxBlob(header, exportRows, "Subscriptions");
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a"); link.href=url; link.download="subscriptions.xlsx";
      document.body.appendChild(link); link.click(); document.body.removeChild(link); URL.revokeObjectURL(url);
    });

    importCsvBtn.addEventListener("click", () => {
      importCsvInput.click();
    });

    importSubscriptionsCsvBtn.addEventListener("click", () => {
      importSubscriptionsCsvInput.click();
    });

    importCsvInput.addEventListener("change", async () => {
      const file = importCsvInput.files && importCsvInput.files[0];
      if (!file) return;

      try {
        const fileName = String(file.name || "").toLowerCase();
        const importedTransactions = fileName.endsWith(".xlsx")
          ? await parseTransactionsFromXlsxFile(file)
          : parseTransactionsFromCsv(await file.text());
        const importMode = importModeSelect.value;

        if (importedTransactions.length === 0) {
          alert("No valid transactions were found in that CSV.");
          importCsvInput.value = "";
          return;
        }

        const actionText = importMode === "replace"
          ? `Replace all existing transactions with ${importedTransactions.length} imported transaction${importedTransactions.length === 1 ? "" : "s"}? This cannot be undone.`
          : `Add ${importedTransactions.length} imported transaction${importedTransactions.length === 1 ? "" : "s"} onto your existing transactions?`;

        const confirmed = confirm(`Are you sure?\n\n${actionText}`);

        if (!confirmed) {
          importCsvInput.value = "";
          return;
        }

        if (importMode === "replace") {
          expenses = importedTransactions;
        } else {
          expenses.push(...importedTransactions);
        }

        await saveExpenses();
        importCsvInput.value = "";
        render();

        alert(`${importMode === "replace" ? "Replaced with" : "Imported"} ${importedTransactions.length} transaction${importedTransactions.length === 1 ? "" : "s"}.`);
      } catch (error) {
        console.error(error);
        alert(error.message || "Could not import that file.");
        importCsvInput.value = "";
      }
    });

    importSubscriptionsCsvInput.addEventListener("change", async () => {
      const file = importSubscriptionsCsvInput.files && importSubscriptionsCsvInput.files[0];
      if (!file) return;

      try {
        const fileName = String(file.name || "").toLowerCase();
        const importedSubscriptions = fileName.endsWith(".xlsx")
          ? await parseSubscriptionsFromXlsxFile(file)
          : parseSubscriptionsFromCsv(await file.text());
        const importMode = subscriptionImportModeSelect.value;

        if (importedSubscriptions.length === 0) {
          alert("No valid subscriptions were found in that CSV.");
          importSubscriptionsCsvInput.value = "";
          return;
        }

        const actionText = importMode === "replace"
          ? `Replace all existing subscriptions with ${importedSubscriptions.length} imported subscription${importedSubscriptions.length === 1 ? "" : "s"}? This cannot be undone.`
          : `Add ${importedSubscriptions.length} imported subscription${importedSubscriptions.length === 1 ? "" : "s"} onto your existing subscriptions?`;

        const confirmed = confirm(`Are you sure?\n\n${actionText}`);

        if (!confirmed) {
          importSubscriptionsCsvInput.value = "";
          return;
        }

        if (importMode === "replace") {
          subscriptions = importedSubscriptions;
        } else {
          subscriptions.push(...importedSubscriptions);
        }

        await saveSubscriptions();
        importSubscriptionsCsvInput.value = "";
        render();

        alert(`${importMode === "replace" ? "Replaced with" : "Imported"} ${importedSubscriptions.length} subscription${importedSubscriptions.length === 1 ? "" : "s"}.`);
      } catch (error) {
        console.error(error);
        alert(error.message || "Could not import that file.");
        importSubscriptionsCsvInput.value = "";
      }
    });

    exportJsonBtn.addEventListener("click", () => {
      const filteredForExport = getFilteredExpenses();
      const exportData = {
        expenses: getExportableExpenses(false, filteredForExport),
        subscriptions: getExportableSubscriptions(false)
      };
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type:"application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a"); link.href=url; link.download="spending-data.json";
      document.body.appendChild(link); link.click(); document.body.removeChild(link); URL.revokeObjectURL(url);
    });

    exportSubscriptionsJsonBtn.addEventListener("click", () => {
      const exportData = {
        subscriptions: getExportableSubscriptions(false)
      };
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type:"application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a"); link.href=url; link.download="subscriptions.json";
      document.body.appendChild(link); link.click(); document.body.removeChild(link); URL.revokeObjectURL(url);
    });
    reimbursementForm.addEventListener("submit", async event => {
      event.preventDefault();
      const amount = Number(reimbursementAmount.value);
      const parsedDate = getISOFromDateInputs(reimbursementMonth, reimbursementDay, reimbursementYear);

      if (!reimbursementFrom.value.trim() || amount <= 0) return;
      if (!parsedDate) {
        alert("Please enter a valid reimbursement date in MM / DD / YYYY format.");
        return;
      }

      const reimbursementId = editingReimbursementId || crypto.randomUUID();
      const data = {
        id: reimbursementId,
        from: limitText(reimbursementFrom.value, NAME_LIMIT),
        amount: Number(amount.toFixed(2)),
        status: reimbursementStatus.value,
        dateRequested: parsedDate,
        forText: limitText(reimbursementFor.value, NAME_LIMIT),
        note: limitText(reimbursementNote.value, NOTE_LIMIT)
      };

      if (editingReimbursementId) {
        reimbursements = reimbursements.map(item => item.id === editingReimbursementId ? { ...item, ...data } : item);
      } else {
        reimbursements.push(data);
      }

      if (!paymentHistoryRows.some(h => h.reimbursementId === reimbursementId)) {
        upsertReimbursementExpense(data);
        await saveExpenses();
      }

      await saveReimbursements();
      resetReimbursementForm();
      render();
    });

    buyListForm.addEventListener("submit", event => {
      event.preventDefault();
      const cost = Number(buyItemCost.value);

      if (!buyItemName.value.trim() || cost <= 0) return;

      const data = {
        name: limitText(buyItemName.value, NAME_LIMIT),
        cost: Number(cost.toFixed(2)),
        link: String(buyItemLink.value || "").trim(),
        store: limitText(buyItemStore.value, NAME_LIMIT),
        priority: buyItemPriority.value,
        category: buyItemCategory.value || "Shopping",
        note: limitText(buyItemNote.value, NOTE_LIMIT)
      };

      if (editingBuyItemId) {
        buyListItems = buyListItems.map(item => item.id === editingBuyItemId ? { ...item, ...data } : item);
      } else {
        buyListItems.push({ id: crypto.randomUUID(), ...data });
      }

      saveBuyListItems();
      resetBuyListForm();
      render();
    });

    cancelReimbursementEditBtn.addEventListener("click", () => {
      resetReimbursementForm();
      render();
    });

    cancelBuyListEditBtn.addEventListener("click", () => {
      resetBuyListForm();
      render();
    });

    useTodayReimbursementBtn.addEventListener("click", () => {
      setTodayDateInputs(reimbursementMonth, reimbursementDay, reimbursementYear);
    });


    async function startApp() {
      // Check server connectivity
      const statusDot = document.getElementById("serverStatus");
      try {
        const ping = await fetch("/api/data", { method: "HEAD" }).catch(() => null);
        if (ping && ping.ok || ping && ping.status < 500) {
          statusDot.style.background = "#34d399";
          statusDot.title = "Connected to server";
        } else {
          throw new Error("no server");
        }
      } catch {
        statusDot.style.background = "#f87171";
        statusDot.title = "Not connected to server — changes won't save";
        alert("Warning: Cannot reach the server at /api/data.\n\nMake sure:\n1. You ran 'node server.js'\n2. You opened http://localhost:3000 (not the file directly)");
      }
      setupDateInputs(expenseMonth, expenseDay, expenseYear);
      setupDateInputs(subscriptionMonth, subscriptionDay, subscriptionYear);
      setupDateInputs(reimbursementMonth, reimbursementDay, reimbursementYear);

      limitToTwoDecimals(expenseAmount);
      limitToTwoDecimals(subscriptionCost);
      limitToTwoDecimals(reimbursementAmount);
      limitToTwoDecimals(buyItemCost);

      await loadData();
      await generateSubscriptionExpenses();

      updateFormForType();
      resetExpenseForm();
      resetSubscriptionForm();
      resetReimbursementForm();
      resetBuyListForm();

      render();
    }

    startApp();
