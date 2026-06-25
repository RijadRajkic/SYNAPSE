#!/usr/bin/env node
/**
 * SYNAPSE CLI
 * 커맨드라인에서 Bootstrap 실행
 */

import * as path from 'path';
import { BootstrapEngine } from './bootstrap/BootstrapEngine';

async function main() {
    const args = process.argv.slice(2);

    if (args.length === 0) {
        console.log('Usage: synapse-bootstrap <GEMINI.md path> [project root]');
        console.log('Example: synapse-bootstrap ./GEMINI.md ./my-project');
        process.exit(1);
    }

    const geminiMdPath = path.resolve(args[0]);
    const projectRoot = args[1] ? path.resolve(args[1]) : process.cwd();

    const engine = new BootstrapEngine();
    const result = await engine.bootstrap(geminiMdPath, projectRoot, true);

    if (result.success) {
        console.log('\n🎉 Project initialization complete!');
        console.log('\nNext steps:');
        console.log('  1. Open the project in VS Code');
        console.log('  2. Run the SYNAPSE extension');
        console.log('  3. Review and approve nodes on the canvas');
        process.exit(0);
    } else {
        console.error('\n❌ Initialization failed:', result.error);
        process.exit(1);
    }
}

main().catch(console.error);
