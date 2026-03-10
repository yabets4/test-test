import { AutomationModel } from "./automation.model.js";

export const AutomationService = {
    async list(companyId) {
        return await AutomationModel.findAll(companyId);
    },

    async get(companyId, ruleId) {
        return await AutomationModel.findById(companyId, ruleId);
    },

    async create(companyId, data) {
        if (!data.name || !data.trigger_type) {
            throw new Error("Rule name and trigger type are required");
        }
        return await AutomationModel.insert(companyId, data);
    },

    async update(companyId, ruleId, data) {
        return await AutomationModel.update(companyId, ruleId, data);
    },

    async delete(companyId, ruleId) {
        return await AutomationModel.remove(companyId, ruleId);
    },

    // This would be called by event listeners in the system
    async processEvent(companyId, eventType, context) {
        const rules = await AutomationModel.findAll(companyId);
        const triggerRules = rules.filter(r => r.is_active && r.trigger_type === eventType);

        for (const rule of triggerRules) {
            // Logic to execute actions (SendSMS, SendEmail, etc.)
            console.log(`[Automation] Triggered rule: ${rule.name} for event: ${eventType}`);
            for (const action of rule.actions) {
                this.executeAction(companyId, action, context);
            }
        }
    },

    async executeAction(companyId, action, context) {
        const { type, template_id } = action;

        try {
            let message = '';

            // 1. Fetch Template
            if (type === 'SendSMS') {
                const { default: SMS_Service } = await import('../../notifications/sms/sms.service.js');
                const template = await SMS_Service.getTemplateById(template_id, companyId);
                if (template) {
                    message = this.renderContent(template.content, context);
                    const recipient = context.primary_phone || context.phone || context.customer_id;
                    await SMS_Service.queueMessage(companyId, [recipient], message, 'AUTOMATION');
                }
            }
            else if (type === 'SendTelegram') {
                const { TelegramService } = await import('../../notifications/telegram/telegram.service.js');
                const template = await TelegramService.getTemplateById(template_id, companyId);
                if (template) {
                    message = this.renderContent(template.content, context);
                    const subscriberType = context.lead_id ? 'Lead' : 'Customer';
                    const externalId = context.lead_id || context.customer_id;
                    await TelegramService.sendToSubscriber(companyId, subscriberType, externalId, message);
                }
            }

            console.log(`[Automation] Action executed: ${type} for company: ${companyId}`);
        } catch (err) {
            console.error(`[Automation] Failed to execute action ${type}:`, err);
        }
    },

    renderContent(content, context) {
        let rendered = content;
        // Simple variable replacement: {name}, {order_id}, etc.
        for (const key in context) {
            const regex = new RegExp(`{${key}}`, 'g');
            rendered = rendered.replace(regex, context[key]);
        }
        return rendered;
    }
};
