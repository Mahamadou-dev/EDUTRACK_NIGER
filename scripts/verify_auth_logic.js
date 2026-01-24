
// Simple verification script for auth utils logic
// Note: We mock expo-crypto since we are in Node environment

console.log('--- DEBUT DU TEST DE LOGIQUE AUTH ---');

// Mock function for hash (normally uses expo-crypto)
const mockHash = (password) => `hashed_${password}`;

const validatePassword = (password) => {
    if (password.length < 6) {
        return { valid: false, message: 'Le mot de passe doit contenir au moins 6 caractères' };
    }
    return { valid: true };
};

const validatePhone = (countryCode, phone) => {
    const cleaned = phone.replace(/[\s\-\(\)]/g, '');
    if (countryCode === '+227') {
        return /^\d{8}$/.test(cleaned);
    }
    return /^\d{8,15}$/.test(cleaned);
};

// Test Cases
console.log('\n1. Test Validation Mot de passe:');
console.log(' - "12345":', validatePassword('12345').valid ? '✅' : '❌ (Attendu: Invalide)');
console.log(' - "123456":', validatePassword('123456').valid ? '✅' : '❌ (Attendu: Valide)');

console.log('\n2. Test Validation Téléphone (Niger +227):');
console.log(' - "99000000":', validatePhone('+227', '99000000') ? '✅' : '❌ (Attendu: Valide)');
console.log(' - "9900000":', validatePhone('+227', '9900000') ? '✅' : '❌ (Attendu: Invalide)');
console.log(' - "990000000":', validatePhone('+227', '990000000') ? '✅' : '❌ (Attendu: Invalide)');

console.log('\n3. Test Simulation Inscription (Logique de redirection):');
const simulateSignup = (phoneExists) => {
    if (phoneExists) {
        console.log(' [SIM] Alerte: Compte existant ! Redirection vers Connexion.');
        return 'GOTO_LOGIN';
    } else {
        console.log(' [SIM] Succès: Envoi vers vérification OTP.');
        return 'GOTO_VERIFY';
    }
};

console.log(' - Si numéro existe:', simulateSignup(true));
console.log(' - Si numéro est nouveau:', simulateSignup(false));

console.log('\n--- FIN DES TESTS ---');
