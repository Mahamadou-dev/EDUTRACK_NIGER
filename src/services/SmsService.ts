/**
 * Generate a random 6-digit OTP code
 */
export const generateOTP = (): string => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * SMS Service using Twilio
 * 
 * IMPORTANT: For production, move credentials to environment variables
 * and use a backend server to make Twilio API calls (never expose credentials in client)
 */

// Twilio configuration
const TWILIO_CONFIG = {
    accountSid: 'US56735790661addfe69e4178484611701', // Replace with your Account SID
    authToken: 'AU57MBN5XVC6LL2RTMYS9AE2',   // Replace with your Auth Token
    phoneNumber: '+21655299368' // Replace with your Twilio phone number
};

export const SmsService = {
    /**
     * Send OTP via SMS using Twilio
     * 
     * NOTE: This is a simplified client-side implementation for development.
     * For production, implement a backend API endpoint that handles Twilio calls.
     */
    sendOTP: async (phoneNumber: string, code: string): Promise<{ success: boolean; error?: string }> => {
        try {
            console.log(`📱 Sending SMS via REST API to ${phoneNumber}: ${code}`);

            // Direct fetch to Twilio REST API (avoiding Node standard library issues)
            const auth = `${TWILIO_CONFIG.accountSid}:${TWILIO_CONFIG.authToken}`;

            // Simple Base64 implementation for React Native/Expo
            const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
            let str = auth;
            let output = '';
            for (let block = 0, charCode, i = 0, map = chars;
                str.charAt(i | 0) || (map = '=', i % 1);
                output += map.charAt(63 & block >> 8 - i % 1 * 8)) {
                charCode = str.charCodeAt(i += 3 / 4);
                if (charCode > 0xFF) {
                    throw new Error("'btoa' failed: The string to be encoded contains characters outside of the Latin1 range.");
                }
                block = block << 8 | charCode;
            }
            const base64Auth = output;

            const body = new URLSearchParams();
            body.append('To', phoneNumber);
            body.append('From', TWILIO_CONFIG.phoneNumber);
            body.append('Body', `Votre code de vérification EduTrack Niger est: ${code}`);

            const response = await fetch(
                `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_CONFIG.accountSid}/Messages.json`,
                {
                    method: 'POST',
                    headers: {
                        'Authorization': `Basic ${base64Auth}`,
                        'Content-Type': 'application/x-www-form-urlencoded',
                    },
                    body: body.toString(),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                console.error('Twilio Error Response:', data);
                throw new Error(data.message || 'Twilio API Error');
            }

            return { success: true };

        } catch (error: any) {
            console.error('SMS Error:', error);
            return {
                success: false,
                error: error.message || 'Erreur lors de l\'envoi du SMS'
            };
        }
    },

    /**
     * Verify OTP code
     */
    verifyOTP: (inputCode: string, sentCode: string): boolean => {
        return inputCode === sentCode;
    }
};
