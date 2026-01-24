import * as Crypto from 'expo-crypto';

/**
 * Hash a password using SHA-256
 */
export const hashPassword = async (password: string): Promise<string> => {
    return await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        password
    );
};

/**
 * Verify a password against a hash
 */
export const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
    const inputHash = await hashPassword(password);
    return inputHash === hash;
};

/**
 * Validate password strength
 */
export const validatePassword = (password: string): { valid: boolean; message?: string } => {
    if (password.length < 6) {
        return { valid: false, message: 'Le mot de passe doit contenir au moins 6 caractères' };
    }

    // Optional: Add more rules (uppercase, numbers, special chars)
    // if (!/[A-Z]/.test(password)) {
    //   return { valid: false, message: 'Le mot de passe doit contenir au moins une majuscule' };
    // }

    return { valid: true };
};

/**
 * Validate phone number format
 */
export const validatePhone = (countryCode: string, phone: string): boolean => {
    // Remove spaces and special characters
    const cleaned = phone.replace(/[\s\-\(\)]/g, '');

    // Niger: 8 digits after +227
    if (countryCode === '+227') {
        return /^\d{8}$/.test(cleaned);
    }

    // Generic validation: at least 8 digits
    return /^\d{8,15}$/.test(cleaned);
};

/**
 * Format phone number for display
 */
export const formatPhoneNumber = (countryCode: string, phone: string): string => {
    const cleaned = phone.replace(/[\s\-\(\)]/g, '');

    if (countryCode === '+227' && cleaned.length === 8) {
        // Format: +227 XX XX XX XX
        return `${countryCode} ${cleaned.slice(0, 2)} ${cleaned.slice(2, 4)} ${cleaned.slice(4, 6)} ${cleaned.slice(6, 8)}`;
    }

    return `${countryCode} ${cleaned}`;
};
