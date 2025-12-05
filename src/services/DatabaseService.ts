import { CapacitorSQLite, SQLiteConnection } from "@capacitor-community/sqlite";
import { Capacitor } from "@capacitor/core";

const sqlite = new SQLiteConnection(CapacitorSQLite);
let db: any = null;

// ⭐ INIT DB — Singleton connection with platform checks and error handling
export const initDB = async () => {
    if (db) return db; // keep singleton

    try {
        const platform = Capacitor.getPlatform();

        if (platform === "web") {
            // prepare the web store (IndexedDB under the hood)
            await sqlite.initWebStore();
        } else {
            // for native platforms ensure connections are consistent
            if (sqlite && typeof sqlite.checkConnectionsConsistency === 'function') {
                await sqlite.checkConnectionsConsistency();
            }
        }

        db = await sqlite.createConnection(
            "transactions_db",
            false,
            "no-encryption",
            1,
            false
        );

        await db.open();
        console.log('Database opened on platform:', platform);

        // create the table if not exists
        await db.execute(`
            CREATE TABLE IF NOT EXISTS transactions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                type TEXT NOT NULL,
                amount REAL NOT NULL
            );
        `);

        // seed one test row only if table is empty (optional)
        try {
            const res = await db.query('SELECT COUNT(*) as c FROM transactions');
            const count = (res.values && res.values[0] && res.values[0].c) || 0;
            if (count === 0) {
                await db.run(
                    `INSERT INTO transactions (name, type, amount) VALUES (?, ?, ?)`,
                    ['Test', 'credit', 100]
                );
            }
        } catch (e) {
            // ignore count errors (older plugin versions might differ), but keep table usable
        }

        return db;
    } catch (err) {
        // reset db to allow retries
        db = null;
        throw err;
    }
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
