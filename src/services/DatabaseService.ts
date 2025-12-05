import { Capacitor } from "@capacitor/core";
import { CapacitorSQLite, SQLiteConnection } from "@capacitor-community/sqlite";

const sqlite = new SQLiteConnection(CapacitorSQLite);
let db: any = null;

// ⭐ INIT DB — Singleton connection
export const initDB = async () => {
    if (db) return db; // <-- Prevent re-opening

    // Enable Web mode
    if (Capacitor.getPlatform() === "web") {
        await sqlite.initWebStore();
    }

    db = await sqlite.createConnection(
        "transactions_db",
        false,
        "no-encryption",
        1,
        false
    );

    await db.open();

    await db.execute(`
        CREATE TABLE IF NOT EXISTS transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            type TEXT NOT NULL,
            amount REAL NOT NULL
        );
    `);

     await db.run(
        `INSERT INTO transactions (name, type, amount) VALUES (?, ?, ?)`,
        ['Test', 'credit', 100]
    );

    return db;
};

// ⭐ CREATE
export const addTransaction = async (data: any) => {
    const db = await initDB();

    const query = `
        INSERT INTO transactions (name, type, amount)
        VALUES (?, ?, ?)
    `;

    await db.run(query, [
        data.name,
        data.type,
        data.amount,
    ]);

    return true;
};

// ⭐ READ ALL
export const getTransactions = async () => {
    const db = await initDB();
    const res = await db.query("SELECT * FROM transactions ORDER BY id DESC");
    return res.values || [];
};

// ⭐ READ ONE
export const getTransactionById = async (id: number) => {
    const db = await initDB();
    const res = await db.query("SELECT * FROM transactions WHERE id = ?", [id]);
    return res.values?.[0] || null;
};

// ⭐ UPDATE
export const updateTransaction = async (id: number, data: any) => {
    const db = await initDB();

    const query = `
        UPDATE transactions
        SET name = ?, type = ?, amount = ?
        WHERE id = ?
    `;

    await db.run(query, [
        data.name,
        data.type,
        data.amount,
        id
    ]);

    return true;
};

// ⭐ DELETE
export const deleteTransaction = async (id: number) => {
    const db = await initDB();
    await db.run("DELETE FROM transactions WHERE id = ?", [id]);
    return true;
};
