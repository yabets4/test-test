import pool from '../../../loaders/db.loader.js';

export const AuditService = {
    /**
     * Records an immutable audit trail for a financial event.
     */
    async log(companyId, { eventType, userId, sourceModule, sourceRefId, description, payload, status = 'Success' }, externalClient = null) {
        const client = externalClient || pool;
        try {
            await client.query(
                `INSERT INTO financial_audit_logs (
          company_id, event_type, user_id, source_module, source_ref_id, description, payload, status, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())`,
                [
                    companyId,
                    eventType,
                    userId || 'system',
                    sourceModule,
                    sourceRefId,
                    description,
                    payload ? JSON.stringify(payload) : null,
                    status
                ]
            );
        } catch (err) {
            // We don't want audit logging failure to crash the main transaction, but we should log it.
            console.error('[AuditService] Failed to record audit log:', err);
        }
    }
};

export default AuditService;
