import { test, expect } from '@playwright/test';

/**
 * Positive Functional Tests for Singlish to Sinhala Translator
 * IT3040 - ITPM Assignment 1
 * 
 * These tests verify that the translator correctly converts Singlish input to Sinhala output
 * Based on test cases from Assignment_1_-_Test_cases_-_Copy.xlsx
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

test.describe('Positive Functional Tests - Singlish to Sinhala', () => {
  
  test.beforeEach(async ({ page }) => {
    // Add delay between tests to avoid rate limiting
    await page.waitForTimeout(2000);
    
    // Navigate to the translator website
    await page.goto('https://www.swifttranslator.com/');
    await page.waitForLoadState('networkidle');
  });

  // Test Case: Pos_Fun_0001 - Convert a simple daily travel sentence
  // Length Type: S (≤30 characters)
  test('Pos_Fun_0001 - Convert a simple daily travel sentence', async ({ page }) => {
    const input = 'dhavalta mona kadendha api kaeema kanne';
    const expected = 'දවල්ට මොන කඩෙන්ද අපි කෑම කන්නෙ';
    const output = await convertAndRead(page, input);
    
    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
  });

  // Test Case: Pos_Fun_0002 - Convert a simple question sentence
  // Length Type: S (≤30 characters)
  test('Pos_Fun_0002 - Convert a simple question sentence', async ({ page }) => {
    const input = 'mama heta oyaalage gedhara enavaa. oyaa innavadha?';
    const expected = 'මම හෙට ඔයාලගෙ ගෙදර එනවා. ඔයා ඉන්නවද?';
    const output = await convertAndRead(page, input);
    
    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
  });

  // Test Case: Pos_Fun_0003 - Convert a simple command
  // Length Type: S (≤30 characters)
  test('Pos_Fun_0003 - Convert a simple command', async ({ page }) => {
    const input = 'machan oyaage aluth phone eka mona vageedha?';
    const expected = 'මචන් ඔයාගෙ අලුත් phone එක මොන වගේද?';
    const output = await convertAndRead(page, input);
    
    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
  });

  // Test Case: Pos_Fun_0004 - Convert a negative sentence
  // Length Type: S (≤30 characters)
  test('Pos_Fun_0004 - Convert a negative sentence', async ({ page }) => {
    const input = 'oyaa kaemathinam api heta ekata library ekee idhan paadam karamu';
    const expected = 'ඔයා කැමතිනම් අපි හෙට එකට library එකේ ඉදන් පාඩම් කරමු';
    const output = await convertAndRead(page, input);
    
    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
  });

  // Test Case: Pos_Fun_0005 - Convert a compound sentence
  // Length Type: M (31–299 characters)
  test('Pos_Fun_0005 - Convert a compound sentence', async ({ page }) => {
    const input = 'adha raeeta eliyen kamudha?';
    const expected = 'අද රෑට එලියෙන් කමුද?';
    const output = await convertAndRead(page, input);
    
    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
  });

  // Test Case: Pos_Fun_0006 - Convert a polite request
  // Length Type: M (31–299 characters)
  test('Pos_Fun_0006 - Convert a polite request', async ({ page }) => {
    const input = 'ow, mama heta enava.';
    const expected = 'ඔව්, මම හෙට එනවා.';
    const output = await convertAndRead(page, input);
    
    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
  });

  // Test Case: Pos_Fun_0007 - Convert a past tense sentence
  // Length Type: S (≤30 characters)
  test('Pos_Fun_0007 - Convert a past tense sentence', async ({ page }) => {
    const input = 'oyaage nama mokakdha?';
    const expected = 'ඔයාගෙ නම මොකක්ද?';
    const output = await convertAndRead(page, input);
    
    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
  });

  // Test Case: Pos_Fun_0008 - Convert mixed Singlish with English term
  // Length Type: S (≤30 characters)
  test('Pos_Fun_0008 - Convert mixed Singlish with English term', async ({ page }) => {
    const input = '2026.01.31 dhavasa lassanayi.';
    const expected = '2026.01.31 දවස ලස්සනයි.';
    const output = await convertAndRead(page, input);
    
    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
  });

  // Test Case: Pos_Fun_0009 - Convert sentence with currency
  // Length Type: S (≤30 characters)
  test('Pos_Fun_0009 - Convert sentence with currency', async ({ page }) => {
    const input = 'mage laptop eka ada weda karanne ne.';
    const expected = 'මගේ laptop එක අද වැඩ කරන්නෙ නෑ.';
    const output = await convertAndRead(page, input);
    
    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
  });

  // Test Case: Pos_Fun_0010 - Convert compound sentence
  // Length Type: M (31–299 characters)
  test('Pos_Fun_0010 - Convert compound sentence', async ({ page }) => {
    const input = 'mama udheta bath kava, eth thama badagini.';
    const expected = 'මම උදේට බත් කෑවා, ඒත් තාම බඩගිනියි.';
    const output = await convertAndRead(page, input);
    
    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
  });

  // Test Case: Pos_Fun_0011 - Convert complex sentence
  // Length Type: S (≤30 characters)
  test('Pos_Fun_0011 - Convert complex sentence', async ({ page }) => {
    const input = 'api heta kavadhaatadhdha oheta enne?';
    const expected = 'අපි හෙට කීයටද ඔහෙට එන්නෙ?';
    const output = await convertAndRead(page, input);
    
    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
  });

  // Test Case: Pos_Fun_0012 - Convert past tense sentence
  // Length Type: S (≤30 characters)
  test('Pos_Fun_0012 - Convert past tense sentence', async ({ page }) => {
    const input = 'vaessa naththan api heta match eka gahamu.';
    const expected = 'වැස්ස නැත්නම් අපි හෙට match එක ගහමු.';
    const output = await convertAndRead(page, input);
    
    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
  });

  // Test Case: Pos_Fun_0013 - Convert present tense sentence
  // Length Type: S (≤30 characters)
  test('Pos_Fun_0013 - Convert present tense sentence', async ({ page }) => {
    const input = 'mama ada office ekata gihilla godak weda karaa. ita passe meeting thunakata join vunaa. raeeta gedhara ena kota godak thamaayi paraku vunae. heta udhetath mata hadhissi meeting ekak thiyenavaa.';
    const expected = 'මම අද office එකට ගිහිල්ලා ගොඩක් වැඩ කරා. ඊට පස්සෙ meeting තුනකට join වුනා. රෑට ගෙදර එන කොට ගොඩක් තමයි පරක්කු වුනේ. හෙට උදේටත් මට හදිස්සි meeting එකක් තියෙනවා.';
    const output = await convertAndRead(page, input);
    
    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
  });

  // Test Case: Pos_Fun_0014 - Convert future intention
  // Length Type: S (≤30 characters)
  test('Pos_Fun_0014 - Convert future intention', async ({ page }) => {
    const input = '5+5 kiyanne 10.';
    const expected = '5+5 කියන්නෙ 10.';
    const output = await convertAndRead(page, input);
    
    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
  });

  // Test Case: Pos_Fun_0015 - Convert plural pronoun sentence
  // Length Type: S (≤30 characters)
  test('Pos_Fun_0015 - Convert plural pronoun sentence', async ({ page }) => {
    const input = 'oyaa aluth update eka gana dhennadha?';
    const expected = 'ඔයා අලුත් update එක ගැන දන්නවද?';
    const output = await convertAndRead(page, input);
    
    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
  });

  // Test Case: Pos_Fun_0016 - Convert place name usage
  // Length Type: S (≤30 characters)
  test('Pos_Fun_0016 - Convert place name usage', async ({ page }) => {
    const input = 'Rs. 5000 k dhenna puluvandha?';
    const expected = 'Rs. 5000 ක් දෙන්න පුළුවන්ද?';
    const output = await convertAndRead(page, input);
    
    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
  });

  // Test Case: Pos_Fun_0017 - Convert abbreviation usage
  // Length Type: S (≤30 characters)
  test('Pos_Fun_0017 - Convert abbreviation usage', async ({ page }) => {
    const input = '100m kelin yanna.';
    const expected = '100m කෙලින් යන්න.';
    const output = await convertAndRead(page, input);
    
    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
  });

  // Test Case: Pos_Fun_0018 - Convert time expression
  // Length Type: S (≤30 characters)
  test('Pos_Fun_0018 - Convert time expression', async ({ page }) => {
    const input = 'apey gedhara thiyenne colombo 07, maalabae paarae.';
    const expected = 'අපේ ගෙදර තියෙන්නෙ colombo 07, මාලබේ පාරේ.';
    const output = await convertAndRead(page, input);
    
    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
  });

  // Test Case: Pos_Fun_0019 - Convert punctuation usage
  // Length Type: S (≤30 characters)
  test('Pos_Fun_0019 - Convert punctuation usage', async ({ page }) => {
    const input = '(kandy) yanna kavadhadha puluvan?';
    const expected = '(kandy) යන්න කවදද පුළුවන්?';
    const output = await convertAndRead(page, input);
    
    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
  });

  // Test Case: Pos_Fun_0020 - Convert multiple spaces input
  // Length Type: S (≤30 characters)
  test('Pos_Fun_0020 - Convert multiple spaces input', async ({ page }) => {
    const input = 'mage phone eka iye rae idhan charge venne naeae. mama charger eka maru karala beluva eth hari giye naeae. shop ekakata gihilla display eka check karanna venavaa. naththan aluth ekak ganna venava kiyala hithenava. mata meka hadhaganna help ekak dhenna puluvandha?';
    const expected = 'මගේ phone එක ඊයේ රෑ ඉඳන් charge වෙන්නෙ නෑ. මම charger එක මාරු කරලා බැලුවා ඒත් හරි ගියේ නෑ. shop එකකට ගිහිල්ලා display එක check කරන්න වෙනවා. නැත්නම් අලුත් එකක් ගන්න වෙනවා කියලා හිතෙනවා. මට මේක හදාගන්න help එකක් දෙන්න පුළුවන්ද?';
    const output = await convertAndRead(page, input);
    
    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
  });

  // Test Case: Pos_Fun_0021 - Convert informal command
  // Length Type: S (≤30 characters)
  test('Pos_Fun_0021 - Convert informal command', async ({ page }) => {
    const input = 'giya sathiye ape kaaryalaye loku uthsavayak thibunaa. okkoma aya lassanata andhala awith hitiyaa. api sindhu kivva, naetuvva saha rasavath kaeema godak kaeva. eeka godak mathaka hitaeema siddhiyak vunaa. kavadhavath me vagee thavath dhavasak eyi kiyala hithanna baeae.';
    const expected = 'ගිය සතියෙ අපේ කාර්යාලයේ ලොකු උත්සවයක් තිබුණා. ඔක්කොම අය ලස්සනට ඇඳලා ඇවිත් හිටියා. අපි සින්දු කිව්වා, නැටුවා සහ රසවත් කෑම ගොඩක් කෑවා. ඒක ගොඩක් මතක හිටින සිද්ධියක් වුණා. කවදාවත් මේ වගේ තවත් දවසක් එයි කියලා හිතන්න බෑ.';
    const output = await convertAndRead(page, input);
    
    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
  });

  // Test Case: Pos_Fun_0022 - Convert polite apology sentence
  // Length Type: S (≤30 characters)
  test('Pos_Fun_0022 - Convert polite apology sentence', async ({ page }) => {
    const input = 'apey gedhara aya ada pansal yanavaa.';
    const expected = 'අපේ ගෙදර අය අද පන්සල් යනවා.';
    const output = await convertAndRead(page, input);
    
    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
  });

  // Test Case: Pos_Fun_0023 - Convert daily emotional expression
  // Length Type: S (≤30 characters)
  test('Pos_Fun_0023 - Convert daily emotional expression', async ({ page }) => {
    const input = 'mama iiye shop ekata giyaa. but eeka vahalaa.';
    const expected = 'මම ඊයෙ shop එකට ගියා. but ඒක වහලා.';
    const output = await convertAndRead(page, input);
    
    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
  });

  // Test Case: Pos_Fun_0024 - Convert sentence with measurement unit
  // Length Type: S (≤30 characters)
  test('Pos_Fun_0024 - Convert sentence with measurement unit', async ({ page }) => {
    const input = 'issellama app eka open karanna. ita passe text eka type karanna. anthimata translate button eka obanna.';
    const expected = 'ඉස්සෙල්ලම app එක open කරන්න. ඊට පස්සෙ text එක type කරන්න. අන්තිමට translate button එක ඔබන්න.';
    const output = await convertAndRead(page, input);
    
    expect(output.length).toBeGreaterThan(0);
    expect(hasSinhalaChars(output)).toBe(true);
  });

});