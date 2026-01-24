/**
 * SCRIPT D'AUTOMATISATION APPWRITE
 * Ce script crée toutes les collections et attributs nécessaires sur votre projet Appwrite Cloud.
 * 
 * INSTRUCTIONS:
 * 1. Allez dans votre Console Appwrite -> Overview -> API Keys
 * 2. Créez une nouvelle clé nommée "SetupKey" avec les scopes: databases.write, collections.write, attributes.write, indexes.write
 * 3. Copiez la clé secrète.
 * 4. Exécutez ce script via Node.js.
 */

const { Client, Databases, ID } = require('node-appwrite');

const PROJECT_ID = '6959978e001053c1050f';
const DATABASE_ID = '69599803000282747c9a';
const API_KEY = 'standard_6766d4aafba5e039459253ff694c0be325ab6b6cbfc92d7dbd5ee426cac850aba622e4c93285a0dd3d7226c292e30e23b9cc3d50cb3b9b20dcbf283f2f1538458edcdf6283e14eed871c16d64d5eb88647b0f12ec2dc08870fa18fe9ae1de939d006c79084a903bcbeedd2c1d10450800a2d9e2c96ca354b2ee85415f593c838'; // <-- REMPLACEZ PAR VOTRE CLÉ API

const client = new Client()
    .setEndpoint('https://cloud.appwrite.io/v1')
    .setProject(PROJECT_ID)
    .setKey(API_KEY);

const databases = new Databases(client);

async function setup() {
    console.log('🚀 Démarrage de la configuration Appwrite...');

    const collections = [
        {
            id: 'teachers',
            name: 'Teachers',
            attributes: [
                { key: 'localId', type: 'integer', required: true },
                { key: 'fullName', type: 'string', size: 255, required: true },
                { key: 'phone', type: 'string', size: 50, required: true },
                { key: 'passwordHash', type: 'string', size: 255, required: true },
                { key: 'city', type: 'string', size: 100, required: true },
                { key: 'commune', type: 'string', size: 100, required: false },
                { key: 'establishmentType', type: 'string', size: 50, required: true },
                { key: 'establishmentName', type: 'string', size: 255, required: true },
                { key: 'createdAt', type: 'string', size: 50, required: true },
                { key: 'lastSyncAt', type: 'string', size: 50, required: true },
                { key: 'isActive', type: 'boolean', required: true, default: true }
            ],
            indexes: [
                { key: 'phone_unique', attributes: ['phone'], type: 'unique' }
            ]
        },
        {
            id: 'classes',
            name: 'Classes',
            attributes: [
                { key: 'localId', type: 'integer', required: true },
                { key: 'teacherId', type: 'string', size: 50, required: true },
                { key: 'name', type: 'string', size: 255, required: true },
                { key: 'level', type: 'string', size: 100, required: false },
                { key: 'year', type: 'string', size: 20, required: true },
                { key: 'studentCount', type: 'integer', required: true, default: 0 },
                { key: 'createdAt', type: 'string', size: 50, required: true },
                { key: 'updatedAt', type: 'string', size: 50, required: true },
                { key: 'syncStatus', type: 'string', size: 20, required: true, default: 'synced' }
            ]
        },
        {
            id: 'students',
            name: 'Students',
            attributes: [
                { key: 'localId', type: 'integer', required: true },
                { key: 'classId', type: 'string', size: 50, required: true },
                { key: 'teacherId', type: 'string', size: 50, required: true },
                { key: 'name', type: 'string', size: 255, required: true },
                { key: 'gender', type: 'string', size: 1, required: true },
                { key: 'dob', type: 'string', size: 50, required: false },
                { key: 'parentContact', type: 'string', size: 50, required: false },
                { key: 'createdAt', type: 'string', size: 50, required: true },
                { key: 'updatedAt', type: 'string', size: 50, required: true }
            ]
        },
        {
            id: 'subjects',
            name: 'Subjects',
            attributes: [
                { key: 'localId', type: 'integer', required: true },
                { key: 'classId', type: 'string', size: 50, required: true },
                { key: 'teacherId', type: 'string', size: 50, required: true },
                { key: 'name', type: 'string', size: 255, required: true },
                { key: 'coefficient', type: 'integer', required: true, default: 1 },
                { key: 'createdAt', type: 'string', size: 50, required: true }
            ]
        },
        {
            id: 'exams',
            name: 'Exams',
            attributes: [
                { key: 'localId', type: 'integer', required: true },
                { key: 'subjectId', type: 'string', size: 50, required: true },
                { key: 'classId', type: 'string', size: 50, required: true },
                { key: 'teacherId', type: 'string', size: 50, required: true },
                { key: 'name', type: 'string', size: 255, required: true },
                { key: 'date', type: 'string', size: 50, required: true },
                { key: 'maxScore', type: 'integer', required: true, default: 20 },
                { key: 'coefficient', type: 'integer', required: true, default: 1 },
                { key: 'type', type: 'string', size: 50, required: true },
                { key: 'createdAt', type: 'string', size: 50, required: true }
            ]
        },
        {
            id: 'grades',
            name: 'Grades',
            attributes: [
                { key: 'localId', type: 'integer', required: true },
                { key: 'examId', type: 'string', size: 50, required: true },
                { key: 'studentId', type: 'string', size: 50, required: true },
                { key: 'classId', type: 'string', size: 50, required: true },
                { key: 'teacherId', type: 'string', size: 50, required: true },
                { key: 'value', type: 'integer', required: true },
                { key: 'comment', type: 'string', size: 500, required: false },
                { key: 'createdAt', type: 'string', size: 50, required: true },
                { key: 'updatedAt', type: 'string', size: 50, required: true }
            ]
        }
    ];

    for (const coll of collections) {
        try {
            console.log(`📦 Vérification/Création de la collection: ${coll.name}...`);
            try {
                await databases.createCollection(DATABASE_ID, coll.id, coll.name);
                console.log(`  ✅ Collection créée.`);
            } catch (err) {
                if (err.code === 409) {
                    console.log(`  ℹ️ La collection existe déjà.`);
                } else {
                    throw err;
                }
            }

            // Attendre un peu pour que la collection soit prête
            await new Promise(r => setTimeout(r, 1000));

            for (const attr of coll.attributes) {
                try {
                    console.log(`  🔹 Ajout de l'attribut: ${attr.key}...`);
                    // Appwrite rule: Required attributes cannot have a default value
                    const defaultValue = attr.required ? null : attr.default;

                    if (attr.type === 'string') {
                        await databases.createStringAttribute(DATABASE_ID, coll.id, attr.key, attr.size, attr.required, defaultValue);
                    } else if (attr.type === 'integer') {
                        await databases.createIntegerAttribute(DATABASE_ID, coll.id, attr.key, attr.required, 0, 1000000, defaultValue);
                    } else if (attr.type === 'boolean') {
                        await databases.createBooleanAttribute(DATABASE_ID, coll.id, attr.key, attr.required, defaultValue);
                    }
                    console.log(`    ✅ Prêt.`);
                } catch (err) {
                    if (err.code === 409) {
                        console.log(`    ⚠️ Existe déjà.`);
                    } else {
                        console.error(`    ❌ Erreur:`, err.message);
                    }
                }
                await new Promise(r => setTimeout(r, 500));
            }

            if (coll.indexes) {
                for (const idx of coll.indexes) {
                    try {
                        console.log(`  🔸 Création de l'index: ${idx.key}...`);
                        await databases.createIndex(DATABASE_ID, coll.id, idx.key, idx.type, idx.attributes);
                        console.log(`    ✅ Prêt.`);
                    } catch (err) {
                        if (err.code === 409) {
                            console.log(`    ⚠️ Existe déjà.`);
                        } else {
                            console.error(`    ❌ Erreur:`, err.message);
                        }
                    }
                }
            }

            // Permissions par défaut (Lecture/Écriture pour tous les utilisateurs authentifiés)
            console.log(`  🔒 Configuration des permissions...`);
            await databases.updateCollection(DATABASE_ID, coll.id, coll.name, ['role:all'], true);

            console.log(`✅ Collection ${coll.name} synchronisée.`);
        } catch (error) {
            console.error(`❌ Erreur critique sur ${coll.id}:`, error.message);
        }
    }

    console.log('\n✨ Configuration Appwrite Cloud terminée avec succès !');
}

setup();
