import aiConfigService from '../modules/system/aiConfig/aiConfig.service.js';

/**
 * AIEngine Orchestrator
 * Fetches tenant-specific API keys and provides a unified interface for LLM calls.
 */
export class AIEngine {
    constructor(companyId) {
        this.companyId = companyId;
        this.config = null;
    }

    async init() {
        if (this.config) return;
        this.config = await aiConfigService.getAiConfig(this.companyId);
        if (!this.config) {
            throw new Error(`AI not configured for company: ${this.companyId}`);
        }
    }

    /**
     * Unified completion method
     * @param {string} systemPrompt 
     * @param {string} userPrompt 
     * @param {object} options 
     */
    async complete(systemPrompt, userPrompt, options = {}) {
        await this.init();

        // Priority: Gemini -> OpenAI -> Anthropic
        if (this.config.gemini_api_key) {
            return this._callGemini(systemPrompt, userPrompt, options);
        } else if (this.config.openai_api_key) {
            return this._callOpenAI(systemPrompt, userPrompt, options);
        } else if (this.config.anthropic_api_key) {
            return this._callAnthropic(systemPrompt, userPrompt, options);
        } else {
            throw new Error(`No active API key found for company: ${this.companyId}`);
        }
    }

    /**
     * Helper to call Gemini (Google)
     */
    async _callGemini(systemPrompt, userPrompt, options) {
        console.log(`[AI Engine] Calling Gemini for company ${this.companyId}`);
        const axios = (await import('axios')).default;

        const apiKey = this.config.gemini_api_key;
        const model = options.model || 'gemini-flash-latest';
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

        const combinedPrompt = `${systemPrompt}\n\nUser Request: ${userPrompt}`;

        try {
            const response = await axios.post(url, {
                contents: [{
                    parts: [{ text: combinedPrompt }]
                }]
            });

            if (response.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
                return response.data.candidates[0].content.parts[0].text;
            }

            throw new Error('Unexpected Gemini API response structure');
        } catch (err) {
            console.error('[AI Engine] Gemini Error:', err.response?.data || err.message);
            throw new Error(`Gemini API Failed: ${err.response?.data?.error?.message || err.message}`);
        }
    }

    /**
     * Helper to call OpenAI
     */
    async _callOpenAI(systemPrompt, userPrompt, options) {
        console.log(`[AI Engine] Calling OpenAI for company ${this.companyId}`);
        return "OPENAI_RESPONSE_PLACEHOLDER";
    }

    /**
     * Helper to call Anthropic
     */
    async _callAnthropic(systemPrompt, userPrompt, options) {
        console.log(`[AI Engine] Calling Anthropic for company ${this.companyId}`);
        return "ANTHROPIC_RESPONSE_PLACEHOLDER";
    }
}

export default AIEngine;
