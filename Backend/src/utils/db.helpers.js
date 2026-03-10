export const dbHelpers = {
    /**
     * Checks if a user exists within a company.
     * @param {object} client - The PostgreSQL client.
     * @param {string} companyId - The company ID.
     * @param {string} userId - The user ID to check.
     * @returns {Promise<boolean>}
     */
    userExists: async (client, companyId, userId) => {
        if (!userId) return false;
        const { rows } = await client.query(
            'SELECT 1 FROM users WHERE company_id = $1 AND user_id = $2 LIMIT 1',
            [companyId, userId]
        );
        return rows.length > 0;
    },

    /**
     * Checks if an employee exists within a company.
     * @param {object} client - The PostgreSQL client.
     * @param {string} companyId - The company ID.
     * @param {string} employeeId - The employee ID to check.
     * @returns {Promise<boolean>}
     */
    employeeExists: async (client, companyId, employeeId) => {
        if (!employeeId) return false;
        const { rows } = await client.query(
            'SELECT 1 FROM employees WHERE company_id = $1 AND employee_id = $2 LIMIT 1',
            [companyId, employeeId]
        );
        return rows.length > 0;
    }
};

export default dbHelpers;
