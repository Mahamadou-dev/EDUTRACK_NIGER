import { db } from '@/db/client';
import { syncMappings } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

/**
 * Service de Mapping entre IDs locaux (SQLite) et IDs cloud (Appwrite)
 * Persisté en SQLite + Cache en mémoire
 */

const mappingCache = new Map<string, string>();

const getMappingKey = (localId: number, entityType: string) => `${entityType}_${localId}`;

export const SyncMappingService = {
    /**
     * Charger tous les mappings au démarrage (Optionnel mais recommandé)
     */
    init: async () => {
        try {
            const all = await db.select().from(syncMappings);
            all.forEach(m => {
                mappingCache.set(getMappingKey(m.localId, m.entityType), m.appwriteId);
            });
            console.log(`📂 SyncMapping: ${all.length} mappings loaded.`);
        } catch (e) {
            console.error('Error loading mappings:', e);
        }
    },

    /**
     * Sauvegarder un mapping local ↔ cloud
     */
    saveMapping: async (localId: number, entityType: string, appwriteId: string): Promise<void> => {
        const key = getMappingKey(localId, entityType);

        // 1. Update Cache
        mappingCache.set(key, appwriteId);

        // 2. Persist in DB
        try {
            const existing = await db.select().from(syncMappings).where(
                and(eq(syncMappings.localId, localId), eq(syncMappings.entityType, entityType))
            );

            if (existing.length > 0) {
                await db.update(syncMappings)
                    .set({ appwriteId, syncedAt: new Date().toISOString() })
                    .where(eq(syncMappings.id, existing[0].id));
            } else {
                await db.insert(syncMappings).values({
                    localId,
                    entityType,
                    appwriteId,
                    syncedAt: new Date().toISOString()
                });
            }
        } catch (e) {
            console.error('Error persisting mapping:', e);
        }
    },

    /**
     * Récupérer l'ID Appwrite à partir de l'ID local
     */
    getAppwriteId: async (localId: number, entityType: string): Promise<string | null> => {
        const key = getMappingKey(localId, entityType);

        // Check cache first
        if (mappingCache.has(key)) return mappingCache.get(key)!;

        // Fallback to DB
        const result = await db.select().from(syncMappings).where(
            and(eq(syncMappings.localId, localId), eq(syncMappings.entityType, entityType))
        );

        if (result.length > 0) {
            mappingCache.set(key, result[0].appwriteId);
            return result[0].appwriteId;
        }

        return null;
    },

    /**
     * Récupérer l'ID local à partir de l'ID Appwrite
     */
    getLocalId: async (appwriteId: string, entityType: string): Promise<number | null> => {
        // Search in DB
        const result = await db.select().from(syncMappings).where(
            and(eq(syncMappings.appwriteId, appwriteId), eq(syncMappings.entityType, entityType))
        );

        return result.length > 0 ? result[0].localId : null;
    },

    /**
     * Nettoyer les mappings (pour debug ou reset)
     */
    clearMappings: async (): Promise<void> => {
        mappingCache.clear();
        await db.delete(syncMappings);
    }
};

export default SyncMappingService;
