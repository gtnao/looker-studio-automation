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

Without `--only`, the script builds the whole definition in an empty report.
With it, the script applies a part of the definition to a report that already
has pages; the option repeats, and the parts are applied in the definition's
order.

```sh
# The data sources the definition lists: each is added to the report, named
# and given its fields' types. One the report already holds is not added again.
pnpm dev build dashboard.yaml -o dashboard.js --only sources
# The report's settings: theme, canvas, view mode and value colors.
pnpm dev build dashboard.yaml -o dashboard.js --only settings
# One page, added after the report's last. A report that already has a page
# of that name is left as it is. A component of the page marked reportLevel
# is put on every page, so it should come with one page only.
pnpm dev build dashboard.yaml -o dashboard.js --only page:Sales
```

While it runs, the script shows in a corner of the page the step it is on,
how many steps are left, and what the step waits for. Every step is kept in
`lookerStudioAutomationSteps` with how long it took and what it waited for.
With `--log`, the script also writes each step to the console as it ends; a
step that fails, or takes more than three seconds, is written either way.

```sh
pnpm dev build dashboard.yaml -o dashboard.js --log
```

## Definition

A definition is one YAML file: the report's data sources and settings, and
the components on each of its pages.
[docs/definition.md](docs/definition.md) is the reference for writing one,
with every key, every kind of component and the fields each takes.

```yaml
title: Sales report
dataSources: # added to the report before anything is placed
  - name: orders # what the report calls it, and the components name
    bigquery: { project: my-project, dataset: mart, table: orders }
    fields: # the fields the report names or types otherwise than the connector
      - { name: order_month, label: Month, type: year_month }
      - { name: sales, label: Sales, type: JPY }
pages:
  - name: Sales
    components:
      - id: sales_by_month
        type: column
        rect: { x: 20, y: 20, width: 560, height: 300 }
        dataSource: orders
        dimension: Month
        metrics: [Sales]
```

`pnpm dev build` checks the definition and names the path of what is wrong.
`fixtures/` holds one definition for each family of charts with every option
set, and `examples/` two whole dashboards.

## Running a build

- The script changes the report it is run in and nothing else. Run a whole
  definition in a new, empty report.
- The BigQuery connector asks the account for its leave the first time it is
  used, in a window a script cannot answer: add one table by hand before the
  first build.
- Looker Studio reads no BigQuery column whose name holds other than plain
  letters, digits and underscores. Such a table keeps plain column names,
  and the data source's `fields` give each the `label` its readers know it
  by.
- Each field a data source renames is saved with a request of its own, and
  the script waits for them all: a data source with twenty labels takes half
  a minute.
- Looker Studio can answer `claimDatasourceForReport` with 403 and a "system
  error" dialog while data sources are added. The data source is added all
  the same: the script writes a warning, closes the dialog and goes on.
- To add the data sources first and the rest later, build once with
  `--only sources`, then with `--only settings` and one `--only page:<name>`
  for each page. Pages built this way come after the report's own first
  page, which is left empty to delete by hand.

## Dataset

`dataset/` holds the data the definitions under `fixtures/` are written
against. `python3 dataset/generate.py` writes it as CSV files and as one
workbook to import into Google Sheets.

## Guidelines

See [.claude/rules](.claude/rules).
