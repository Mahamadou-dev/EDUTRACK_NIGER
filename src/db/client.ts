import { drizzle } from "drizzle-orm/expo-sqlite";
import * as SQLite from "expo-sqlite";
import * as schema from "./schema";

// Ouvre la base SQLite (créée automatiquement si absente)
const expoDb = SQLite.openDatabaseSync("school_manager.db");

// Initialise Drizzle ORM avec notre schema
export const db = drizzle(expoDb, { schema });

// Fonction pour initialiser les tables si elles n'existent pas
export const initDb = async () => {
    try {
        await expoDb.execAsync(`
            CREATE TABLE IF NOT EXISTS teachers (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                full_name TEXT NOT NULL,
                phone TEXT NOT NULL UNIQUE,
                password TEXT NOT NULL,
                city TEXT NOT NULL,
                commune TEXT,
                establishment_type TEXT NOT NULL,
                establishment_name TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT (datetime('now'))
            );

            CREATE TABLE IF NOT EXISTS classes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                teacher_id INTEGER NOT NULL,
                name TEXT NOT NULL,
                level TEXT,
                year TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT (datetime('now')),
                FOREIGN KEY (teacher_id) REFERENCES teachers(id)
            );

            CREATE TABLE IF NOT EXISTS students (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                class_id INTEGER NOT NULL,
                name TEXT NOT NULL,
                gender TEXT NOT NULL,
                dob TEXT,
                parent_contact TEXT,
                created_at TEXT NOT NULL DEFAULT (datetime('now')),
                FOREIGN KEY (class_id) REFERENCES classes(id)
            );

            CREATE TABLE IF NOT EXISTS subjects (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                class_id INTEGER NOT NULL,
                name TEXT NOT NULL,
                coefficient INTEGER NOT NULL DEFAULT 1,
                FOREIGN KEY (class_id) REFERENCES classes(id)
            );

            CREATE TABLE IF NOT EXISTS exams (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                subject_id INTEGER NOT NULL,
                name TEXT NOT NULL,
                date TEXT NOT NULL,
                max_score INTEGER NOT NULL DEFAULT 20,
                coefficient INTEGER NOT NULL DEFAULT 1,
                type TEXT NOT NULL DEFAULT 'DEVOIR',
                created_at TEXT NOT NULL DEFAULT (datetime('now')),
                FOREIGN KEY (subject_id) REFERENCES subjects(id)
            );

            CREATE TABLE IF NOT EXISTS grades (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                exam_id INTEGER NOT NULL,
                student_id INTEGER NOT NULL,
                value INTEGER NOT NULL,
                comment TEXT,
                created_at TEXT NOT NULL DEFAULT (datetime('now')),
                updated_at TEXT NOT NULL DEFAULT (datetime('now')),
                FOREIGN KEY (exam_id) REFERENCES exams(id),
                FOREIGN KEY (student_id) REFERENCES students(id)
            );

            CREATE TABLE IF NOT EXISTS sync_mappings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                local_id INTEGER NOT NULL,
                entity_type TEXT NOT NULL,
                appwrite_id TEXT NOT NULL,
                synced_at TEXT NOT NULL DEFAULT (datetime('now'))
            );
        `);

        // Improved helper to check if a column exists
        const checkColumnExists = async (tableName: string, columnName: string) => {
            try {
                const info: any = await expoDb.getAllAsync(`PRAGMA table_info(${tableName});`);
                const exists = info.some((col: any) => col.name === columnName);
                console.log(`🔍 Checking column: ${tableName}.${columnName} -> ${exists ? 'EXISTS' : 'MISSING'}`);
                return exists;
            } catch (e) {
                console.error(`❌ Error checking column ${tableName}.${columnName}:`, e);
                return false;
            }
        };

        // Migration for teachers.password
        if (!(await checkColumnExists('teachers', 'password'))) {
            console.log("🛠️ Migration: Adding 'password' column to 'teachers' table...");
            try {
                await expoDb.execAsync(`ALTER TABLE teachers ADD COLUMN password TEXT NOT NULL DEFAULT 'temporary_password';`);
                console.log("✅ Migration: 'password' column added successfully.");
            } catch (e) {
                console.error("❌ Migration failed for 'password' column:", e);
            }
        }

        // Migration for exams.created_at
        if (!(await checkColumnExists('exams', 'created_at'))) {
            console.log("🛠️ Migration: Adding 'created_at' column to 'exams' table...");
            try {
                await expoDb.execAsync(`ALTER TABLE exams ADD COLUMN created_at TEXT NOT NULL DEFAULT (datetime('now'));`);
                console.log("✅ Migration: 'created_at' column added to 'exams'.");
            } catch (e: any) {
                console.error("❌ Migration failed for 'exams.created_at':", e?.message || e);
            }
        }

        // Migration for grades.created_at/updated_at
        if (!(await checkColumnExists('grades', 'created_at'))) {
            console.log("🛠️ Migration: Adding 'created_at' column to 'grades' table...");
            try {
                await expoDb.execAsync(`ALTER TABLE grades ADD COLUMN created_at TEXT NOT NULL DEFAULT (datetime('now'));`);
                console.log("✅ Migration: 'created_at' column added to 'grades'.");
            } catch (e: any) {
                console.error("❌ Migration failed for 'grades.created_at':", e?.message || e);
            }
        }
        if (!(await checkColumnExists('grades', 'updated_at'))) {
            console.log("🛠️ Migration: Adding 'updated_at' column to 'grades' table...");
            try {
                await expoDb.execAsync(`ALTER TABLE grades ADD COLUMN updated_at TEXT NOT NULL DEFAULT (datetime('now'));`);
                console.log("✅ Migration: 'updated_at' column added to 'grades'.");
            } catch (e: any) {
                console.error("❌ Migration failed for 'grades.updated_at':", e?.message || e);
            }
        }

        console.log("Tables initialisées avec succès !");

        // Initialize Mappings cache
        try {
            const { SyncMappingService } = require('../services/SyncMappingService');
            await SyncMappingService.init();
        } catch (e) {
            console.error("Erreur lors de l'initialisation du mapping de sync:", e);
        }

    } catch (error) {
        console.error("Erreur lors de l'initialisation des tables :", error);
        throw error;
    }
};

console.log("SQLite + Drizzle initialisé avec succès !");
