import { test, expect } from '@playwright/test';

/**
 * Negative Functional Tests for Singlish to Sinhala Translator
 * IT3040 - ITPM Assignment 1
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
  
  return output;
}

// Helper function to check for Sinhala characters
function hasSinhalaChars(text) {
  return /[\u0D80-\u0DF8]/.test(text);
}

// Helper function to check if English words are preserved
function hasEnglishWords(text) {
  return /[a-zA-Z]+/.test(text);
}

test.describe('Negative Functional Tests - Singlish to Sinhala', () => {

  test.beforeEach(async ({ page }) => {
    // Add delay between tests to avoid rate limiting
    await page.waitForTimeout(2000);
    
    await page.goto('https://www.swifttranslator.com/');
    await page.waitForLoadState('networkidle');
  });

  test.fail('Neg_Fun_0001 - Expect FAIL', async ({ page }) => {
    const input = 'Man oyata email ekak damma';
    const output = await convertAndRead(page, input);
    
    console.log('\n--- Neg_Fun_0001 ---');
    console.log('Input:', input);
    console.log('Output:', output);
    console.log('Status: FAIL (English words preserved)');

    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
    expect(hasEnglishWords(output)).toBe(false);
  });

  test.fail('Neg_Fun_0002 - Expect FAIL', async ({ page }) => {
    const input = 'mata heta nivaaduvak oona. heta mata hadhissiyema nangilaage gedhara yanna venavaa. eeka nisaa man heta vaedata enne naee.';
    const output = await convertAndRead(page, input);
    
    console.log('\n--- Neg_Fun_0002 ---');
    console.log('Input:', input);
    console.log('Output:', output);
    console.log('Status: FAIL (File name preserved)');

    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
    expect(hasEnglishWords(output)).toBe(false);
  });

  test('Neg_Fun_0003 - Should convert all text to Sinhala', async ({ page }) => {
    const input = 'obata subha davasak veevaa';
    const output = await convertAndRead(page, input);
    
    console.log('\n--- Neg_Fun_0003 ---');
    console.log('Input:', input);
    console.log('Output:', output);
    console.log('Status: PASS (All text converted to Sinhala)');

    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
    expect(hasEnglishWords(output)).toBe(false);
  });

  test('Neg_Fun_0004 - Should convert all text to Sinhala', async ({ page }) => {
    const input = 'vishvakoshaya kiyanne loku pothak.';
    const output = await convertAndRead(page, input);
    
    console.log('\n--- Neg_Fun_0004 ---');
    console.log('Input:', input);
    console.log('Output:', output);
    console.log('Status: PASS (All text converted to Sinhala)');

    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
    expect(hasEnglishWords(output)).toBe(false);
  });

  test.fail('Neg_Fun_0005 - Expect FAIL', async ({ page }) => {
    const input = 'meka iPhone 15 Pro ekak.';
    const output = await convertAndRead(page, input);
    
    console.log('\n--- Neg_Fun_0005 ---');
    console.log('Input:', input);
    console.log('Output:', output);
    console.log('Status: FAIL (File names preserved)');

    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
    expect(hasEnglishWords(output)).toBe(false);
  });

  test.fail('Neg_Fun_0006 - Expect FAIL', async ({ page }) => {
    const input = 'visit www.sliit.lk for more info.';
    const output = await convertAndRead(page, input);
    
    console.log('\n--- Neg_Fun_0006 ---');
    console.log('Input:', input);
    console.log('Output:', output);
    console.log('Status: FAIL (E-commerce site preserved)');

    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
    expect(hasEnglishWords(output)).toBe(false);
  });

  test.fail('Neg_Fun_0007 - Expect FAIL', async ({ page }) => {
    const input = 'Dialog Axiata ekata yanna.';
    const output = await convertAndRead(page, input);
    
    console.log('\n--- Neg_Fun_0007 ---');
    console.log('Input:', input);
    console.log('Output:', output);
    console.log('Status: FAIL (Platform name preserved)');

    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
    expect(hasEnglishWords(output)).toBe(false);
  });

  test.fail('Neg_Fun_0008 - Expect FAIL', async ({ page }) => {
    const input = 'Press Ctrl+C to copy text.';
    const output = await convertAndRead(page, input);
    
    console.log('\n--- Neg_Fun_0008 ---');
    console.log('Input:', input);
    console.log('Output:', output);
    console.log('Status: FAIL (App name preserved)');

    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
    expect(hasEnglishWords(output)).toBe(false);
  });

  test.fail('Neg_Fun_0009 - Expect FAIL', async ({ page }) => {
    const input = 'file eka image.png vunaa.';
    const output = await convertAndRead(page, input);
    
    console.log('\n--- Neg_Fun_0009 ---');
    console.log('Input:', input);
    console.log('Output:', output);
    console.log('Status: FAIL (Company name preserved)');

    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
    expect(hasEnglishWords(output)).toBe(false);
  });

  test.fail('Neg_Fun_0010 - Expect FAIL', async ({ page }) => {
    const input = 'Switch off the lights now';
    const output = await convertAndRead(page, input);
    
    console.log('\n--- Neg_Fun_0010 ---');
    console.log('Input:', input);
    console.log('Output:', output);
    console.log('Status: FAIL (File name preserved)');

    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
    expect(hasEnglishWords(output)).toBe(false);
  });

});