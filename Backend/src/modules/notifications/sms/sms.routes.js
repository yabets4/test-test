import { Router } from 'express';
import smsController from './sms.controller.js';
import { authenticateJWT } from '../../../middleware/jwt.middleware.js';
import { CheckCompanyStatus, CheckModuleAccess } from '../../../middleware/checkTierLimit.middleware.js';
import { requestCounter } from '../../../middleware/requestCounter.middleware.js';

const router = Router();
router.use(CheckCompanyStatus, requestCounter);

// Send SMS
// Get message history
router.post('/send', CheckModuleAccess('notifications', 'sms'), authenticateJWT, smsController.sendSMS);
router.get('/messages', CheckModuleAccess('notifications', 'sms'), authenticateJWT, smsController.getMessages);
router.get('/stats', CheckModuleAccess('notifications', 'sms'), authenticateJWT, smsController.getStats);

// Settings
router.get('/settings', CheckModuleAccess('notifications', 'sms'), authenticateJWT, smsController.getSettings);
router.put('/settings', CheckModuleAccess('notifications', 'sms'), authenticateJWT, smsController.updateSettings);

// Templates
router.get('/templates', CheckModuleAccess('notifications', 'sms'), authenticateJWT, smsController.getTemplates);
router.post('/templates', CheckModuleAccess('notifications', 'sms'), authenticateJWT, smsController.createTemplate);
router.put('/templates/:id', CheckModuleAccess('notifications', 'sms'), authenticateJWT, smsController.updateTemplate);
router.delete('/templates/:id', CheckModuleAccess('notifications', 'sms'), authenticateJWT, smsController.deleteTemplate);

// Custom App Public Listener (Polling & Status)
// Note: These will also be available on /api/public/sms for true public access
router.get('/queue', CheckModuleAccess('notifications', 'sms'), authenticateJWT, smsController.getQueue);
router.post('/status', CheckModuleAccess('notifications', 'sms'), authenticateJWT, smsController.updateStatus);

export default router;
