/**
 * Action Ranker
 * Computes Expected Revenue Value (ERV) to prioritize actions.
 */
export const ActionRanker = {
    /**
     * Compute ERV score
     * ERV = deal_value * close_probability * urgency_multiplier * time_decay
     */
    calculateERV(data) {
        const {
            deal_value = 0,
            close_probability = 0, // 0-100
            urgency_level = 'normal',
            days_overdue = 0
        } = data;

        // 1. Base Probability
        const prob = close_probability / 100;

        // 2. Urgency Multiplier
        let urgencyMult = 1.0;
        switch (urgency_level) {
            case 'critical': urgencyMult = 3.0; break;
            case 'high': urgencyMult = 2.0; break;
            case 'normal': urgencyMult = 1.0; break;
            case 'low': urgencyMult = 0.5; break;
        }

        // 3. Time Decay (Actions lose value as they age)
        const timeDecay = 1 / (1 + (days_overdue * 0.1));

        // Final Calculation
        const erv = deal_value * prob * urgencyMult * timeDecay;

        return Math.round(erv * 100) / 100;
    }
};

export default ActionRanker;
