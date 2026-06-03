const express = require("express");
const fs = require("fs");
const path = require("path");
require("dotenv").config();
const { MongoClient } = require("mongodb");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;
const MONGODB_DB = process.env.MONGODB_DB || "spending_tracker";

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.static("public"));

const dataDir = path.join(__dirname, "data");

const collections = {
  expenses: "expenses",
  subscriptions: "subscriptions",
  reimbursements: "reimbursements",
  buyListItems: "buy_list_items",
  deletedCharges: "deleted_subscription_charges",
  paymentHistoryRows: "payment_history",
  budgets: "budgets",
  buylistArchivedItems: "buylist_archived"
};

const legacyCsvFiles = {
  expenses: {
    file: path.join(dataDir, "expenses.csv"),
    normalize: normalizeExpense
  },
  subscriptions: {
    file: path.join(dataDir, "subscriptions.csv"),
    normalize: normalizeSubscription
  },
  reimbursements: {
    file: path.join(dataDir, "reimbursement.csv"),
    normalize: normalizeReimbursement
  },
  buyListItems: {
    file: path.join(dataDir, "buylist.csv"),
    normalize: normalizeBuyListItem
  },
  deletedCharges: {
    file: path.join(dataDir, "deleted_subscription_charges.csv"),
    normalize: row => ({ subscriptionChargeKey: row.subscriptionChargeKey || "" })
  },
  paymentHistoryRows: {
    file: path.join(dataDir, "payment_history.csv"),
    normalize: normalizePaymentHistoryRow
  },
  budgets: {
    file: path.join(dataDir, "budgets.csv"),
    normalize: normalizeBudget
  },
  buylistArchivedItems: {
    file: path.join(dataDir, "buylist_archived.csv"),
    normalize: normalizeBuylistArchivedItem
  }
};

let db;
let mongoClient;

function toNumber(value) {
  const n = Number(value || 0);
  return Number.isFinite(n) ? n : 0;
}

function withoutMongoFields(item) {
  const { _id, _order, ...rest } = item;
  return rest;
}

function normalizeExpense(expense = {}) {
  return {
    id: expense.id || "",
    name: expense.name || "",
    amount: toNumber(expense.amount),
    type: expense.type || "Expense",
    category: expense.category || "",
    date: expense.date || "",
    note: expense.note || "",
    sourceSubscriptionId: expense.sourceSubscriptionId || "",
    subscriptionChargeKey: expense.subscriptionChargeKey || "",
    reimbursementId: expense.reimbursementId || ""
  };
}

function normalizeSubscription(subscription = {}) {
  return {
    id: subscription.id || "",
    name: subscription.name || "",
    cost: toNumber(subscription.cost),
    billing: subscription.billing || "Monthly",
    startDate: subscription.startDate || "",
    note: subscription.note || ""
  };
}

function normalizeReimbursement(item = {}) {
  return {
    id: item.id || "",
    from: item.from || "",
    amount: toNumber(item.amount),
    status: item.status || "Requested",
    dateRequested: item.dateRequested || "",
    forText: item.forText || "",
    note: item.note || ""
  };
}

function normalizePaymentHistoryRow(row = {}) {
  return {
    id: row.id || "",
    reimbursementId: row.reimbursementId || "",
    date: row.date || "",
    amount: toNumber(row.amount),
    note: row.note || ""
  };
}

function normalizeBuyListItem(item = {}) {
  return {
    id: item.id || "",
    name: item.name || "",
    cost: toNumber(item.cost),
    link: item.link || "",
    store: item.store || "",
    priority: item.priority || "Medium",
    category: item.category || "Shopping",
    note: item.note || ""
  };
}

function normalizeBudget(budget = {}) {
  return {
    id: budget.id || "",
    category: budget.category || "",
    amount: toNumber(budget.amount),
    period: budget.period || "Monthly"
  };
}

function normalizeBuylistArchivedItem(item = {}) {
  return {
    id: item.id || "",
    name: item.name || "",
    cost: toNumber(item.cost),
    link: item.link || "",
    category: item.category || "Shopping",
    store: item.store || "",
    note: item.note || "",
    priority: item.priority || "Medium",
    boughtDate: item.boughtDate || item.date || ""
  };
}

function mongoIdFor(item, index) {
  if (item.id) return item.id;
  if (item.subscriptionChargeKey) return item.subscriptionChargeKey;
  return `row-${index}`;
}

function parseCsvText(csvText) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const char = csvText[i];
    const nextChar = csvText[i + 1];

    if (char === '"' && inQuotes && nextChar === '"') {
      field += '"';
      i++;
    } else if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      row.push(field);
      field = "";
    } else if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && nextChar === "\n") i++;
      row.push(field);
      if (row.some(value => value.trim() !== "")) rows.push(row);
      row = [];
      field = "";
    } else {
      field += char;
    }
  }

  row.push(field);
  if (row.some(value => value.trim() !== "")) rows.push(row);
  return rows;
}

function readLegacyCsv(filePath) {
  if (!fs.existsSync(filePath)) return [];

  const rows = parseCsvText(fs.readFileSync(filePath, "utf8"));
  if (rows.length < 2) return [];

  const headers = rows[0].map(header => header.trim());
  return rows.slice(1).map(row => {
    const item = {};
    headers.forEach((header, index) => {
      item[header] = row[index] || "";
    });
    return item;
  });
}

async function connectMongo() {
  if (!MONGODB_URI) {
    throw new Error("Missing MONGODB_URI. Set it to your MongoDB Atlas free cluster connection string.");
  }

  mongoClient = new MongoClient(MONGODB_URI, {
    serverSelectionTimeoutMS: 10000
  });
  await mongoClient.connect();
  db = mongoClient.db(MONGODB_DB);
  await Promise.all(
    Object.values(collections).map(name => db.collection(name).createIndex({ _order: 1 }))
  );
  await migrateLegacyCsvIfNeeded();
}

async function migrateLegacyCsvIfNeeded() {
  if (!fs.existsSync(dataDir)) return;

  const counts = await Promise.all(
    Object.values(collections).map(name => db.collection(name).estimatedDocumentCount())
  );
  if (counts.some(count => count > 0)) return;

  let imported = 0;
  for (const [key, config] of Object.entries(legacyCsvFiles)) {
    const rows = readLegacyCsv(config.file)
      .map(config.normalize)
      .filter(item => item.id || item.subscriptionChargeKey);

    if (rows.length > 0) {
      await replaceCollection(key, rows);
      imported += rows.length;
    }
  }

  if (imported > 0) {
    console.log(`Imported ${imported} rows from legacy CSV files into MongoDB.`);
  }
}

async function readCollection(key) {
  return db
    .collection(collections[key])
    .find({})
    .sort({ _order: 1, _id: 1 })
    .toArray();
}

async function replaceCollection(key, items) {
  const collection = db.collection(collections[key]);
  const docs = items.map((item, index) => ({
    ...item,
    _id: mongoIdFor(item, index),
    _order: index
  }));

  await collection.deleteMany({});
  if (docs.length > 0) {
    await collection.insertMany(docs, { ordered: false });
  }
}

/* -------------------- LOAD ALL DATA -------------------- */

app.get("/api/data", async (req, res) => {
  try {
    const [
      expenses,
      subscriptions,
      reimbursements,
      buyListItems,
      deletedCharges,
      paymentHistoryRows,
      budgets,
      buylistArchived
    ] = await Promise.all([
      readCollection("expenses"),
      readCollection("subscriptions"),
      readCollection("reimbursements"),
      readCollection("buyListItems"),
      readCollection("deletedCharges"),
      readCollection("paymentHistoryRows"),
      readCollection("budgets"),
      readCollection("buylistArchivedItems")
    ]);

    res.json({
      expenses: expenses.map(withoutMongoFields).filter(row => row.id).map(normalizeExpense),
      subscriptions: subscriptions.map(withoutMongoFields).filter(row => row.id).map(normalizeSubscription),
      reimbursements: reimbursements.map(withoutMongoFields).filter(row => row.id).map(normalizeReimbursement),
      buyListItems: buyListItems.map(withoutMongoFields).filter(row => row.id).map(normalizeBuyListItem),
      deletedSubscriptionChargeKeys: deletedCharges
        .map(row => row.subscriptionChargeKey)
        .filter(Boolean),
      paymentHistoryRows: paymentHistoryRows
        .map(withoutMongoFields)
        .filter(row => row.id && row.reimbursementId)
        .map(normalizePaymentHistoryRow),
      budgets: budgets
        .map(withoutMongoFields)
        .filter(row => row.id && row.category)
        .map(normalizeBudget),
      buylistArchivedItems: buylistArchived
        .map(withoutMongoFields)
        .filter(row => row.id && row.name)
        .map(normalizeBuylistArchivedItem)
    });
  } catch (error) {
    console.error("Failed to read MongoDB data:", error);
    res.status(500).json({ error: "Failed to read MongoDB data." });
  }
});

/* -------------------- EXPENSES -------------------- */

app.post("/api/expenses", async (req, res) => {
  try {
    const expenses = (req.body.expenses || []).map(normalizeExpense);
    await replaceCollection("expenses", expenses);
    res.json({ success: true, saved: expenses.length });
  } catch (error) {
    console.error("Failed to save expenses:", error);
    res.status(500).json({ error: "Failed to save expenses." });
  }
});

/* -------------------- SUBSCRIPTIONS -------------------- */

app.post("/api/subscriptions", async (req, res) => {
  try {
    const subscriptions = (req.body.subscriptions || []).map(normalizeSubscription);
    await replaceCollection("subscriptions", subscriptions);
    res.json({ success: true, saved: subscriptions.length });
  } catch (error) {
    console.error("Failed to save subscriptions:", error);
    res.status(500).json({ error: "Failed to save subscriptions." });
  }
});

/* -------------------- REIMBURSEMENTS -------------------- */

app.post("/api/reimbursements", async (req, res) => {
  try {
    const reimbursements = (req.body.reimbursements || []).map(normalizeReimbursement);
    await replaceCollection("reimbursements", reimbursements);
    res.json({ success: true, saved: reimbursements.length });
  } catch (error) {
    console.error("Failed to save reimbursements:", error);
    res.status(500).json({ error: "Failed to save reimbursements." });
  }
});

/* -------------------- PAYMENT HISTORY -------------------- */

app.post("/api/payment-history", async (req, res) => {
  try {
    const rows = (req.body.paymentHistoryRows || []).map(normalizePaymentHistoryRow);
    await replaceCollection("paymentHistoryRows", rows);
    res.json({ success: true, saved: rows.length });
  } catch (error) {
    console.error("Failed to save payment history:", error);
    res.status(500).json({ error: "Failed to save payment history." });
  }
});

/* -------------------- BUY LIST -------------------- */

app.post("/api/buylist", async (req, res) => {
  try {
    const buyListItems = (req.body.buyListItems || []).map(normalizeBuyListItem);
    await replaceCollection("buyListItems", buyListItems);
    res.json({ success: true, saved: buyListItems.length });
  } catch (error) {
    console.error("Failed to save buy list:", error);
    res.status(500).json({ error: "Failed to save buy list." });
  }
});

/* -------------------- BUY LIST ARCHIVE -------------------- */

async function saveBuylistArchiveHandler(req, res) {
  try {
    const items = Array.isArray(req.body.buylistArchivedItems)
      ? req.body.buylistArchivedItems
      : Array.isArray(req.body.buylistArchived)
        ? req.body.buylistArchived
        : Array.isArray(req.body.items)
          ? req.body.items
          : [];

    const archiveItems = items.map(normalizeBuylistArchivedItem);
    await replaceCollection("buylistArchivedItems", archiveItems);

    res.json({
      success: true,
      saved: archiveItems.length,
      storage: "mongodb",
      collection: collections.buylistArchivedItems
    });
  } catch (error) {
    console.error("Failed to save buy list archive:", error);
    res.status(500).json({ error: "Failed to save buy list archive." });
  }
}

app.post("/api/buylist-archive", saveBuylistArchiveHandler);
app.post("/api/buylist-archived", saveBuylistArchiveHandler);
app.post("/api/buylist_archived", saveBuylistArchiveHandler);

app.post("/api/deleted-subscription-charges", async (req, res) => {
  try {
    const deletedSubscriptionChargeKeys = req.body.deletedSubscriptionChargeKeys || [];
    const rows = deletedSubscriptionChargeKeys.map(key => ({
      subscriptionChargeKey: key
    }));

    await replaceCollection("deletedCharges", rows);

    res.json({
      success: true,
      saved: deletedSubscriptionChargeKeys.length
    });
  } catch (error) {
    console.error("Failed to save deleted subscription charges:", error);
    res.status(500).json({
      error: "Failed to save deleted subscription charges."
    });
  }
});

/* -------------------- BUDGETS -------------------- */

app.post("/api/budgets", async (req, res) => {
  try {
    const budgets = (req.body.budgets || []).map(normalizeBudget);
    await replaceCollection("budgets", budgets);
    res.json({ success: true, saved: budgets.length });
  } catch (error) {
    console.error("Failed to save budgets:", error);
    res.status(500).json({ error: "Failed to save budgets." });
  }
});

/* -------------------- SERVER START -------------------- */

connectMongo()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Spending tracker running at http://localhost:${PORT}`);
      console.log(`Using MongoDB database "${MONGODB_DB}".`);
    });
  })
  .catch(error => {
    console.error("Failed to start spending tracker:", error.message);
    process.exit(1);
  });
