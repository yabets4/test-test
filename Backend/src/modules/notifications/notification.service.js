import NotificationModel from './notification.model.js';
import SMS_Service from './sms/sms.service.js';
import { TelegramService } from './telegram/telegram.service.js';

export const NotificationService = {
    /**
     * Unified send method
     * @param {string} companyId 
     * @param {object} data 
     * @param {string[]} channels - ['Internal', 'SMS', 'Telegram']
     */
    async send(companyId, data, channels = ['Internal']) {
        const { user_id, title, message, type, reference_id, metadata = {} } = data;
        const results = {};

        // 1. Internal Notification (Dashboard)
        if (channels.includes('Internal') && user_id) {
            try {
                results.internal = await NotificationModel.create(companyId, {
                    user_id,
                    title,
                    message,
                    type,
                    reference_id
                });
            } catch (err) {
                console.error('Failed to send internal notification:', err);
                results.internal_error = err.message;
            }
        }

        // 2. SMS Notification
        if (channels.includes('SMS')) {
            try {
                // SMS_Service expects an array of recipients (IDs or phone numbers)
                const recipients = metadata.phone ? [metadata.phone] : (user_id ? [user_id] : []);
                if (recipients.length > 0) {
                    results.sms = await SMS_Service.queueMessage(companyId, recipients, message, 'SYSTEM');
                }
            } catch (err) {
                console.error('Failed to send SMS notification:', err);
                results.sms_error = err.message;
            }
        }

        // 3. Telegram Notification
        if (channels.includes('Telegram')) {
            try {
                if (metadata.chat_id) {
                    results.telegram = await TelegramService.sendMessage(companyId, metadata.chat_id, message);
                } else if (user_id) {
                    // Try to send to subscriber by external_id
                    results.telegram = await TelegramService.sendToSubscriber(companyId, 'Employee', user_id, message);
                }
            } catch (err) {
                console.error('Failed to send Telegram notification:', err);
                results.telegram_error = err.message;
            }
        }

        return results;
    }
};

export default NotificationService;
