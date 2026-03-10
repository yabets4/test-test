export default class BOMRulesEngine {
    /**
     * @param {Array} rules - Array of active dynamic_bom_rules
     * @param {Array} baseComponents - Array of components from the BOM
     * @param {Object} contextData - Context for condition evaluation
     * @returns {Array} - Modified clone of the components array
     */
    static apply(rules, baseComponents, contextData = {}) {
        let components = JSON.parse(JSON.stringify(baseComponents)); // Deep clone

        // Ensure rules are sorted by priority (lowest number = highest priority)
        const sortedRules = [...rules].sort((a, b) => (a.priority || 100) - (b.priority || 100));

        for (const rule of sortedRules) {
            if (this.evaluateConditions(rule.conditions, contextData)) {
                components = this.executeActions(components, rule.actions);
            }
        }

        return components;
    }

    static evaluateConditions(conditions, contextData) {
        if (!conditions || conditions.length === 0) return true; // Empty conditions = always true

        for (const cond of conditions) {
            const { field, operator, value } = cond;
            const contextValue = contextData[field];

            if (contextValue === undefined) return false;

            switch (operator) {
                case '==':
                case '===':
                case '=':
                    if (String(contextValue) !== String(value)) return false;
                    break;
                case '!=':
                case '!==':
                    if (String(contextValue) === String(value)) return false;
                    break;
                case '>':
                    if (Number(contextValue) <= Number(value)) return false;
                    break;
                case '>=':
                    if (Number(contextValue) < Number(value)) return false;
                    break;
                case '<':
                    if (Number(contextValue) >= Number(value)) return false;
                    break;
                case '<=':
                    if (Number(contextValue) > Number(value)) return false;
                    break;
                case 'contains':
                    if (!String(contextValue).includes(String(value))) return false;
                    break;
                default:
                    console.warn(`[BOMRulesEngine] Unknown operator: ${operator}`);
                    return false;
            }
        }
        return true;
    }

    static executeActions(components, actions) {
        if (!actions || actions.length === 0) return components;

        let result = [...components];

        for (const action of actions) {
            const { type, target_component_id, new_component, quantity_modifier } = action;

            switch (type) {
                case 'add_component':
                    if (new_component) {
                        result.push({ ...new_component, quantity: new_component.quantity || 1 });
                    }
                    break;

                case 'remove_component':
                    result = result.filter(c => c.component_id !== target_component_id && c.id !== target_component_id);
                    break;

                case 'replace_component':
                    result = result.map(c => {
                        if (c.component_id === target_component_id || c.id === target_component_id) {
                            return { ...c, ...new_component };
                        }
                        return c;
                    });
                    break;

                case 'modify_quantity':
                    result = result.map(c => {
                        if (c.component_id === target_component_id || c.id === target_component_id) {
                            const currentQty = Number(c.quantity || 1);
                            const mod = Number(quantity_modifier || 0);
                            return { ...c, quantity: Math.max(0, currentQty + mod) };
                        }
                        return c;
                    });
                    break;

                default:
                    console.warn(`[BOMRulesEngine] Unknown action type: ${type}`);
            }
        }

        return result.filter(c => Number(c.quantity) > 0);
    }
}
