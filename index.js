#!/usr/bin/env node
import fs from 'fs/promises';
import path from 'path';
import clipboardy from 'clipboardy';
import stripComments from 'strip-comments';

const cleanBash = (code) => {
    return code.replace(/(^#!.*)|(["'`])(?:(?!\2)[^\\]|\\.)*\2|#.*$/gm, (match, shebang, quote) => {
        if (shebang || quote) {
            return match;
        }
        return '';
    });
};

const cleanCode = (code, extension) => {
    if (['.js', '.ts', '.vue', '.json', '.css', '.html'].includes(extension)) {
        return stripComments(code);
    }
    if (['.sh', '.py', '.yaml', '.yml', '.env'].includes(extension)) {
        return cleanBash(code);
    }
    return code;
};

const run = async () => {
    const args = process.argv.slice(2);

    if (args.length === 0) {
        console.error('Specify a filename.');
        console.log('Usage:');
        console.log('cofi filname.txt');
        process.exit(1);
    }

    if (args[0] === '-h' || args[0] === '--help') {
        console.log('Usage:');
        console.log('cofi filname.txt');
        console.log('OR');
        console.log('cofi path/to/filname.txt');
        process.exit(1);
    }

    const filePath = path.resolve(process.cwd(), args[0]);
    const dirPath = path.dirname(filePath);
    const extension = path.extname(filePath).toLowerCase();

    try {
        const clipboardContent = await clipboardy.read();
        const cleanContent = cleanCode(clipboardContent, extension);

        await fs.mkdir(dirPath, { recursive: true });
        await fs.writeFile(filePath, cleanContent, 'utf-8');
        console.log(`OK, your file is here ${filePath}`);
    } catch (error) {
        console.error('ERROR:', error.message);
        process.exit(1);
    }
};

run();