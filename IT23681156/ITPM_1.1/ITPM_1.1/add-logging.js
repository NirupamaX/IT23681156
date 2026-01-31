// Script to add logging statements to test files
const fs = require('fs');

// Add logging to positive tests
const positiveFile = './Test/positive-tests.spec.js';
let positiveContent = fs.readFileSync(positiveFile, 'utf8');

// Replace pattern for positive tests - add logging after output is captured
positiveContent = positiveContent.replace(
  /const output = await convertAndRead\(page, input\);(\s+)expect\(output\.length\)/g,
  `const output = await convertAndRead(page, input);
    
    // Log test results
    const testMatch = new Error().stack.match(/Pos_Fun_\\d+/);
    const testName = testMatch ? testMatch[0] : 'Unknown';
    console.log(\`\\n--- \${testName} ---\`);
    console.log('Input:', input);
    console.log('Expected:', expected || 'N/A');
    console.log('Actual Output:', output);
    console.log('Status: ' + (output.includes(expected) || hasSinhalaChars(output) ? 'PASS' : 'FAIL'));
$1expect(output.length)`
);

fs.writeFileSync(positiveFile, positiveContent);
console.log('✓ Updated positive-tests.spec.js');

// Add logging to UI tests
const uiFile = './Test/ui-tests.spec.js';
let uiContent = fs.readFileSync(uiFile, 'utf8');

uiContent = uiContent.replace(
  /const output = await convertAndRead\(page, input\);(\s+)expect/g,
  `const output = await convertAndRead(page, input);
    
    // Log test results
    const testMatch = new Error().stack.match(/Neg_UI_\\d+/);
    const testName = testMatch ? testMatch[0] : 'Unknown';
    console.log(\`\\n--- \${testName} ---\`);
    console.log('Input:', input);
    console.log('Expected:', expectedSinhala || 'N/A');
    console.log('Actual Output:', output);
    console.log('Status: ' + (hasSinhalaChars(output) ? 'PASS' : 'FAIL'));
$1expect`
);

fs.writeFileSync(uiFile, uiContent);
console.log('✓ Updated ui-tests.spec.js');

console.log('\\nAll test files updated with logging!');
