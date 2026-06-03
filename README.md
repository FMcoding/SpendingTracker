# Spending Tracker

## MongoDB Setup

This app now stores data in MongoDB instead of CSV files.

1. Create a free MongoDB Atlas cluster.
2. Create a database user and allow your IP address in Atlas Network Access.
3. Copy `.env.example` to `.env`.
4. Put your Atlas connection string in `MONGODB_URI`.
5. Run:

```powershell
npm install
npm start
```

The first time the app connects to an empty MongoDB database, it imports any existing files in `data/*.csv`. After that, MongoDB is the source of truth.
