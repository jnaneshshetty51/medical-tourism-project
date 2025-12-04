const fs = require('fs');
const path = require('path');
const { glob } = require('glob');

async function fixRouteParams() {
  // Find all route.ts files in the API directory
  const files = await glob('src/app/api/**/route.ts', { absolute: true });
  
  let fixed = 0;
  let skipped = 0;

  for (const file of files) {
    let content = fs.readFileSync(file, 'utf8');
    let modified = false;

    // Pattern 1: { params }: { params: { id: string } }
    // Replace with: { params }: { params: Promise<{ id: string }> }
    const pattern1 = /(\{ params \}: \{ params: )(\{ [^}]+ \})/g;
    if (pattern1.test(content)) {
      content = content.replace(pattern1, '$1Promise<$2>');
      modified = true;
    }

    // Pattern 2: Function body needs to await params
    // Add: const { id } = await params; at the start of function
    const pattern2 = /(export async function (?:GET|POST|PUT|DELETE|PATCH)\([^)]*\{ params \}[^)]*\)[^{]*\{)/g;
    const matches = [...content.matchAll(pattern2)];
    
    if (matches.length > 0) {
      // Check if params is already being awaited
      if (!/const.*=\s*await params/.test(content)) {
        // Find what properties are being destructured from params
        const paramsPattern = /\{ params \}: \{ params: Promise<(\{ [^}]+ \})>/;
        const paramsMatch = content.match(paramsPattern);
        
        if (paramsMatch) {
          const paramsType = paramsMatch[1];
          // Extract property names
          const propsMatch = paramsType.match(/\w+(?=:)/g);
          
          if (propsMatch && propsMatch.length > 0) {
            const props = propsMatch.join(', ');
            
            // Find each function and add await params
            content = content.replace(
              /(export async function (?:GET|POST|PUT|DELETE|PATCH)\([^)]*\{ params \}[^)]*\)[^{]*\{\s*)/g,
              `$1\n  const { ${props} } = await params;\n`
            );
            modified = true;
          }
        }
      }
    }

    if (modified) {
      fs.writeFileSync(file, content, 'utf8');
      console.log(`✓ Fixed: ${path.relative(process.cwd(), file)}`);
      fixed++;
    } else {
      skipped++;
    }
  }

  console.log(`\n✓ Fixed ${fixed} files, skipped ${skipped} files`);
}

fixRouteParams().catch(console.error);

