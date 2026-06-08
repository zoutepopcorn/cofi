# cofi

![](https://raw.githubusercontent.com/zoutepopcorn/cofi/main/cofi.png)

A simple command-line interface (CLI) tool that reads the content of your clipboard and writes it directly to a specified file.

## Installation

You can install this package globally using npm:

```bash
npm install -g cofi
```

## Usage
Simply run the cofi command followed by the desired filename or path.

```bash
cofi filename.txt
```

Or specify a nested path (directories will be created automatically):

```bash
cofi path/to/filename.txt
```

## Help
To view the usage instructions, run:
```bash
cofi -h
```