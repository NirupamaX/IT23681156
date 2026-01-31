const { test, expect } = require('@playwright/test');

/**
 * UI Tests for Singlish to Sinhala Translator
 * Testing real-time translation behavior
 */

// Helper function to wait for real-time translation to complete
async function waitForTranslation(page, timeout = 4000) {
  await page.waitForTimeout(timeout);
}

// Helper function to convert and read output
async function convertAndRead(page, input) {
  const textarea = page.locator('textarea[placeholder*="Singlish"]');
  
  // Clear existing text first to ensure fresh translation
  await textarea.clear();
  await page.waitForTimeout(500);
  
  await textarea.fill(input);
  await waitForTranslation(page);

  //Get the text content specifically from the output area using a more precise selector
  let output = '';
  let retries = 8; // Increased retries for reliability
  
  while (retries > 0 && output.length === 0) {
    try {
      // Wait for output to appear - look for element containing Sinhala text after the label
      await page.waitForTimeout(3000); // Increased wait time
      
      // Get all text content from the page
      const pageText = await page.textContent('body');
      
      // Find "Sinhala" label and extract text after it until the translate button emoji
      const sinhalaIndex = pageText.lastIndexOf('Sinhala');
      const emojiIndex = pageText.indexOf('🔁', sinhalaIndex);
      
      if (sinhalaIndex !== -1 && emojiIndex !== -1) {
        // Extract the section between "Sinhala" and the emoji
        let section = pageText.substring(sinhalaIndex + 7, emojiIndex);
        
        // Find where the actual Sinhala text starts (first Sinhala Unicode character)
        const sinhalaMatch = section.match(/[\u0D80-\u0DFF]/);
        if (sinhalaMatch) {
          const startPos = section.indexOf(sinhalaMatch[0]);
          output = section.substring(startPos).trim();
        } else {
          // If no Sinhala characters found, try to extract after any visible content markers
          // Remove common UI elements and get the remaining text
          section = section.replace(/[\s\n]+/g, ' ').trim();
          if (section.length > 0) {
            output = section;
          }
        }
      }
    } catch (error) {
      console.error('Failed to get output:', error);
    }
    
    if (output.length === 0) {
      retries--;
      if (retries > 0) {
        console.log('Output not found, retrying...');
        await page.waitForTimeout(3000); // Increased wait before retry
      }
    }
  }
  
  // Log the translation
  console.log(`\n📝 Input: ${input}`);
  console.log(`✅ Output: ${output}`);
  
  return output;
}

// Helper function to check for Sinhala characters
function hasSinhalaChars(text) {
  return /[\u0D80-\u0DF8]/.test(text);
}

test.describe('UI Tests - Real-time Translation', () => {
  
  test.beforeEach(async ({ page }) => {
    // Add delay between tests to avoid rate limiting
    await page.waitForTimeout(2000);
    
    // Navigate to the translator website
    await page.goto('https://www.swifttranslator.com/');
    await page.waitForLoadState('networkidle');
  });

  // Neg_UI_001 - Verify Sinhala output updates correctly for medium-length input (Real-time UI test)
  // Length Type: M (31–60 characters)
  test('Neg_UI_001 - Real-time Sinhala output updates while typing (Medium input)', async ({ page }) => {

  const input = 'mama adha gaallee yanavaa';
  const expectedSinhala = 'මම අද ගාල්ලේ යනවා';

  const textarea = page.locator('textarea[placeholder*="Singlish"]');

  // Type slowly to simulate real user typing
  await textarea.focus();
  for (const char of input) {
    await textarea.type(char, { delay: 80 });

    // Capture output while typing
    const output =
      await page.locator('div:has-text("ස"), div[class*="output"], [data-testid*="output"]')
        .first()
        .textContent()
        .catch(() => '');

    // Output should start appearing before typing finishes
    if (output) {
      expect(hasSinhalaChars(output)).toBe(true);
    }
  }

  // Final output validation
  const finalOutput = await convertAndRead(page, input);

  expect(finalOutput.length).toBeGreaterThan(0);
  expect(hasSinhalaChars(finalOutput)).toBe(true);
  });

});
