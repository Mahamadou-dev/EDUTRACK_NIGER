const { Client, Databases } = require('node-appwrite');

const PROJECT_ID = '6959978e001053c1050f';
const DATABASE_ID = '69599803000282747c9a';
const API_KEY = 'standard_6766d4aafba5e039459253ff694c0be325ab6b6cbfc92d7dbd5ee426cac850aba622e4c93285a0dd3d7226c292e30e23b9cc3d50cb3b9b20dcbf283f2f1538458edcdf6283e14eed871c16d64d5eb88647b0f12ec2dc08870fa18fe9ae1de939d006c79084a903bcbeedd2c1d10450800a2d9e2c96ca354b2ee85415f593c838';

const client = new Client()
    .setEndpoint('https://cloud.appwrite.io/v1')
    .setProject(PROJECT_ID)
    .setKey(API_KEY);

const databases = new Databases(client);

async function test() {
    try {
        console.log('--- TEST DES PERMISSIONS APPWRITE ---');
        console.log('Project ID:', PROJECT_ID);
        console.log('Database ID:', DATABASE_ID);

        console.log('\n🔍 Tentative de lecture des collections...');
        const list = await databases.listCollections(DATABASE_ID);
        console.log(`✅ Succès ! ${list.total} collections trouvées.`);
        list.collections.forEach(c => console.log(` - ${c.name} (${c.$id})`));

        console.log('\n🛠️ Tentative de test de création (temporaire)...');
        // On n'en crée pas vraiment une complexe ici pour éviter de polluer
        // Mais si listCollections a marché, read est OK.

    } catch (error) {
        console.error('\n❌ ERREUR DE PERMISSION détectée:');
        console.error('Message:', error.message);
        console.error('Code:', error.code);
        console.error('Scopes suggérés manquants:', error.type === 'general_argument_invalid' ? 'Vérifiez les IDs' : 'Vérifiez les Scopes');
    }
}

test();
