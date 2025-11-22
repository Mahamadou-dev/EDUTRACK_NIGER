import { drizzle } from "drizzle-orm/expo-sqlite";
import * as SQLite from "expo-sqlite";
import * as schema from "./schema";

// Ouvre la base SQLite (créée automatiquement si absente)
const expoDb = SQLite.openDatabaseSync("school_manager.db");

// Initialise Drizzle ORM avec notre schema
export const db = drizzle(expoDb, { schema });

// (Optionnel) Vérification console
console.log("SQLite + Drizzle initialisé avec succès !");
