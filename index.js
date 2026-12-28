#!/usr/bin/env node
import fs from 'fs/promises';
import path from 'path';
import clipboardy from 'clipboardy';
import stripComments from 'strip-comments';
import select from '@inquirer/select';

const IGNORED_DIRS = new Set([
    'node_modules',
    '.git',
    '.idea',
    '.vscode',
    'dist',
    'build',
    '.next',
    '.nuxt',
    'coverage'
]);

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

const getVersion = async () => {
    const pkgUrl = new URL('./package.json', import.meta.url);
    const pkgContent = await fs.readFile(pkgUrl, 'utf-8');
    return JSON.parse(pkgContent).version;
};

const fileExists = async (targetPath) => {
    try {
        const stat = await fs.stat(targetPath);
        return stat.isFile();
    } catch {
        return false;
    }
};

const findFiles = async (rootDir, currentDir, normalizedTarget) => {
    let entries;
    try {
        entries = await fs.readdir(currentDir, { withFileTypes: true });
    } catch {
        return [];
    }

    const matches = [];

    for (const entry of entries) {
        if (entry.isDirectory()) {
            if (IGNORED_DIRS.has(entry.name)) {
                continue;
            }
            const nestedMatches = await findFiles(
                rootDir,
                path.join(currentDir, entry.name),
                normalizedTarget
            );
            matches.push(...nestedMatches);
        } else if (entry.isFile()) {
            const fullPath = path.join(currentDir, entry.name);
            const relativePath = path.relative(rootDir, fullPath);
            if (
                relativePath === normalizedTarget ||
                relativePath.endsWith(`${path.sep}${normalizedTarget}`)
            ) {
                matches.push(fullPath);
            }
        }
    }

    return matches;
};

const resolveTargetPath = async (inputArg) => {
    const cwd = process.cwd();
    const directPath = path.resolve(cwd, inputArg);

    if (path.isAbsolute(inputArg) || await fileExists(directPath)) {
        return directPath;
    }

    const normalizedTarget = path.normalize(inputArg).replace(/^(\.\/|\.\\)/, '');
    if (normalizedTarget.startsWith('..')) {
        return directPath;
    }

    const matches = await findFiles(cwd, cwd, normalizedTarget);

    if (matches.length === 0) {
        return directPath;
    }

    if (matches.length === 1) {
        return matches[0];
    }

    matches.sort();

    return select({
        message: `Multiple files found for "${inputArg}". Select one:`,
        choices: [
            ...matches.map((match) => ({
                name: path.relative(cwd, match),
                value: match
            })),
            {
                name: `Create new file: ${inputArg}`,
                value: directPath
            }
        ]
    });
};

const run = async () => {
    const args = process.argv.slice(2);

    if (args.length === 0) {
        console.error('Specify a filename.');
        console.log('Usage:');
        console.log('cofi filname.txt');
        process.exit(1);
    }

    if (args[0] === '-v' || args[0] === '--version') {
        const version = await getVersion();
        console.log(version);
        process.exit(0);
    }

    if (args[0] === '-h' || args[0] === '--help') {
        console.log('Usage:');
        console.log('cofi filname.txt');
        console.log('OR');
        console.log('cofi path/to/filname.txt');
        console.log('Options:');
        console.log('-v, --version  Show version');
        console.log('-h, --help     Show help');
        process.exit(0);
    }

    try {
        const filePath = await resolveTargetPath(args[0]);
        const dirPath = path.dirname(filePath);
        const extension = path.extname(filePath).toLowerCase();

        const clipboardContent = await clipboardy.read();
        const cleanContent = cleanCode(clipboardContent, extension);

        await fs.mkdir(dirPath, { recursive: true });
        await fs.writeFile(filePath, cleanContent, 'utf-8');
        console.log(`OK, your file is here ${filePath}`);
    } catch (error) {
        if (error.name === 'ExitPromptError') {
            process.exit(0);
        }
        console.error('ERROR:', error.message);
        process.exit(1);
    }
};

run();