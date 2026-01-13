import { chromium } from 'playwright';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function testWebsite() {
    console.log('Starting Playwright test...');
    
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();
    
    // Collect console messages
    const consoleMessages = [];
    const consoleErrors = [];
    
    page.on('console', msg => {
        if (msg.type() === 'error') {
            consoleErrors.push(msg.text());
        } else {
            consoleMessages.push(`[${msg.type()}] ${msg.text()}`);
        }
    });
    
    page.on('pageerror', error => {
        consoleErrors.push(`Page Error: ${error.message}`);
    });
    
    try {
        // Load the local HTML file
        const filePath = path.join(__dirname, 'index.html');
        await page.goto(`file://${filePath}`, { waitUntil: 'networkidle' });
        
        console.log('Page loaded successfully!');
        
        // Check page title
        const title = await page.title();
        console.log(`Page title: ${title}`);
        
        // Check if key elements exist
        const checks = [
            { selector: 'nav', name: 'Navigation' },
            { selector: '.hero', name: 'Hero Section' },
            { selector: '#about', name: 'About Section' },
            { selector: '#experience', name: 'Experience Section' },
            { selector: '#skills', name: 'Skills Section' },
            { selector: '#contact', name: 'Contact Section' },
            { selector: 'footer', name: 'Footer' }
        ];
        
        console.log('\n--- Element Check ---');
        for (const check of checks) {
            const element = await page.$(check.selector);
            console.log(`${element ? '✓' : '✗'} ${check.name} found`);
        }
        
        // Test navigation links
        console.log('\n--- Navigation Test ---');
        const navLinks = await page.$$('.nav-links a');
        console.log(`Found ${navLinks.length} navigation links`);
        
        // Test responsive (mobile viewport)
        console.log('\n--- Responsive Test ---');
        await page.setViewportSize({ width: 375, height: 667 });
        await page.waitForTimeout(500);
        const mobileHero = await page.$('.hero');
        console.log(`Mobile view hero visible: ${mobileHero ? 'Yes' : 'No'}`);
        
        // Report console errors
        console.log('\n--- Console Output ---');
        if (consoleErrors.length > 0) {
            console.log('ERRORS found:');
            consoleErrors.forEach(err => console.log(`  ✗ ${err}`));
        } else {
            console.log('No console errors detected!');
        }
        
        if (consoleMessages.length > 0) {
            console.log('Console messages:');
            consoleMessages.forEach(msg => console.log(`  ${msg}`));
        }
        
        console.log('\n✓ All tests completed successfully!');
        
    } catch (error) {
        console.error('Test failed:', error.message);
        process.exit(1);
    } finally {
        await browser.close();
    }
}

testWebsite();