import { Client, Account, Databases, ID, Query } from 'appwrite';

// Configuration Appwrite
const client = new Client()
    .setEndpoint('https://cloud.appwrite.io/v1') // Votre endpoint Appwrite
    .setProject('6959978e001053c1050f'); // Votre Project ID fourni

export const account = new Account(client);
export const databases = new Databases(client);

// IDs de la base de données et collections
export const DATABASE_ID = '69599803000282747c9a'; // Votre Database ID fourni

export const COLLECTIONS = {
    TEACHERS: 'teachers',
    CLASSES: 'classes',
    STUDENTS: 'students',
    SUBJECTS: 'subjects',
    EXAMS: 'exams',
    GRADES: 'grades',
    SYNC_MAPPING: 'sync_mapping'
};

// Helper pour générer des IDs
export { ID, Query };

export default client;
