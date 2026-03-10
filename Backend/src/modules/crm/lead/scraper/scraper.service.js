import cheerio from "cheerio";
import puppeteer from "puppeteer";
import { query } from "../../../../utils/ai.utils.js";
import { createScrape, getScrapes, getScrapeById, updateScrape, deleteScrape } from "./scraper.model.js";

// Scrape static pages
async function scrapeStatic(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000); // 10 second timeout

  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);
    const html = await res.text();
    const $ = cheerio.load(html);
    return $("body").text();
  } catch (err) {
    clearTimeout(timeout);
    if (err.name === 'AbortError') {
      throw new Error('Request timeout - website took too long to respond');
    }
    throw err;
  }
}

// Scrape dynamic pages (optional - fallback to static if Puppeteer fails)
async function scrapeDynamic(url) {
  let browser;
  try {
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: "networkidle2", timeout: 15000 });
    const content = await page.evaluate(() => document.body.innerText);
    await browser.close();
    return content;
  } catch (err) {
    if (browser) await browser.close();
    console.warn('[Scraper] Puppeteer failed, falling back to static scraping:', err.message);
    // Fallback to static scraping
    return await scrapeStatic(url);
  }
}

// AI analyze scraped content
async function analyzeContent(content, url) {
  const data = {
    messages: [
      {
        role: "user",
        content: `
          Analyze the following content scraped from ${url} and extract useful information:
          ${content.substring(0, 5000)}

          Return JSON like:
          {
            "summary": "Brief summary of the content",
            "emails_found": ["email1@example.com"],
            "phone_numbers_found": ["+1234567890"],
            "company_info": "Any company information found"
          }
        `,
      },
    ],
    model: "openai/gpt-oss-120b",
  };

  try {
    const result = await query(data);
    return JSON.parse(result.choices[0].message.content);
  } catch (err) {
    console.error('[Scraper] AI analysis failed:', err.message);
    // Return basic extraction if AI fails
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    const phoneRegex = /[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}/g;

    return {
      summary: content.substring(0, 200) + "...",
      emails_found: content.match(emailRegex) || [],
      phone_numbers_found: content.match(phoneRegex) || [],
      company_info: ""
    };
  }
}

// Full scrape + AI analysis
export async function createScrapeData(companyId, url, dynamic = false) {
  if (!companyId) throw new Error('companyId is required');
  if (!url) throw new Error('URL is required');

  // Validate URL
  try {
    new URL(url);
  } catch (err) {
    throw new Error('Invalid URL format');
  }

  try {
    const content = dynamic ? await scrapeDynamic(url) : await scrapeStatic(url);
    const aiResult = await analyzeContent(content, url);

    return await createScrape(companyId, {
      url,
      content: content.substring(0, 50000), // Limit content size
      ai_summary: aiResult.summary,
      emails: aiResult.emails_found.join(", "),
      phones: aiResult.phone_numbers_found.join(", "),
    });
  } catch (err) {
    console.error('[Scraper] Error in createScrapeData:', err);
    throw new Error(`Failed to scrape URL: ${err.message}`);
  }
}

export { getScrapes, getScrapeById, updateScrape, deleteScrape };
