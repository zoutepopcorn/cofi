![cofi](https://raw.githubusercontent.com/zoutepopcorn/cofi/main/cofi.png)

# cofi

CLI tool to write clipboard contents directly to a file, featuring recursive `.gitignore`-aware file search, fuzzy matching, and automatic comment stripping.

## Features

* **Direct path first:** If the specified file or path already exists, `cofi` writes to it immediately without scanning directories.
* **Recursive `.gitignore`-aware search:** Traverses the project structure from the current directory while respecting both root and nested `.gitignore` files (`.git` is always skipped).
* **Exact first, then fuzzy:** Searches by exact filename or path segment first. If no exact match is found, `cofi` falls back to fuzzy matching with subsequence and typo tolerance.
* **Interactive selection menu:** When multiple exact matches or fuzzy results are found, pick the target file from a menu, including an option to create a new file.
* **Automatic comment stripping:** Strips comments by default based on file extension without breaking strings or shebangs (`#!`).
* **Automatic directory creation:** Missing parent directories are created automatically when writing a new file.

## Requirements

* Node.js 18 or higher

## Installation

Globally via npm:

```bash
npm install -g @popcorn/cofi
```

Or locally from this repository:

```bash
git clone [https://github.com/zoutepopcorn/cofi.git](https://github.com/zoutepopcorn/cofi.git)
cd cofi
npm install
chmod +x bin/cofi.js
npm link
```

## Usage

```bash
cofi <filename> [options]
```

### Examples

| Command | Result |
| --- | --- |
| `cofi test.txt` | Writes immediately if `test.txt` exists in the current directory, or searches recursively across the project. |
| `cofi utils/helper.js` | Writes immediately if the path exists, or matches path segments ending in `utils/helper.js`. |
| `cofi hlp` | Finds no exact match and opens the menu with fuzzy matches such as `src/utils/helper.js`. |
| `cofi src/new.js -c` | Skips searching and creates `src/new.js` directly (including any missing parent directories). |
| `cofi app.js -k` | Writes the clipboard contents while preserving all comments. |

### Options

| Option | Short | Description |
| --- | --- | --- |
| `--keep-comments` | `-k` | Keep comments from the clipboard contents. |
| `--new` | `-c` | Skip searching and create a new file directly at the given path. |

## How Searching Works

1. **Direct check:** If the given path already exists as a file, `cofi` writes to it immediately without scanning.
2. **Exact match:** `cofi` scans the current directory recursively (respecting `.gitignore`) and checks for case-sensitive, then case-insensitive exact matches on filename or path segment. A single match is written directly; multiple matches open the selection menu.
3. **Fuzzy fallback:** If no exact match exists, the selection menu displays up to 15 top fuzzy matches scored by filename, path, and typo tolerance.
4. **New file:** If nothing matches, or if you select the create-new option in the menu, the file is created at the specified path.

## Supported Extensions for Comment Stripping

| Style | Extensions |
| --- | --- |
| **C-style** (`//`, `/* */`) | `.js`, `.mjs`, `.cjs`, `.ts`, `.tsx`, `.jsx`, `.java`, `.kt`, `.kts`, `.c`, `.cpp`, `.h`, `.hpp`, `.cs`, `.go`, `.rs`, `.swift`, `.css`, `.scss`, `.less`, `.php`, `.dart`, `.jsonc` |
| **Hash-style** (`#`) | `.py`, `.sh`, `.bash`, `.zsh`, `.yml`, `.yaml`, `.toml`, `.rb`, `.r`, `.env`, `.ini`, `.conf` |
| **HTML-style** (`<!-- -->`) | `.html`, `.htm`, `.xml`, `.svg` |
| **HTML + C-style** | `.vue`, `.svelte` |
| **SQL-style** (`--`, `/* */`) | `.sql` |

All other file types are written as-is.

## Project Structure

```text
cofi/
├── bin/
│   └── cofi.js
├── src/
│   ├── cli.js
│   ├── matcher.js
│   ├── prompt.js
│   ├── scanner.js
│   └── stripComments.js
├── cofi.png
└── package.json
```

## License

Beerware