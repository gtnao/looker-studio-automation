# looker-studio-automation

Build a Looker Studio dashboard from a YAML definition. The CLI compiles the
definition into one script; running that script in the console of the report's
editor draws the dashboard.

## Setup

```sh
pnpm install --frozen-lockfile
aqua install
aqua exec -- lefthook install
```

## Usage

```sh
pnpm dev build fixtures/table.yaml -o dashboard.js
```

Open the report in the editor, paste the contents of `dashboard.js` into the
DevTools console, and read the outcome from `lookerStudioAutomationReport`.

## Dataset

`dataset/` holds the data the definitions under `fixtures/` are written
against. `python3 dataset/generate.py` writes it as CSV files and as one
workbook to import into Google Sheets.

## Guidelines

See [.claude/rules](.claude/rules).
