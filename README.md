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
# The report's settings: theme, canvas, view mode and value colors.
pnpm dev build dashboard.yaml -o dashboard.js --only settings
# One page, added after the report's last. A report that already has a page
# of that name is left as it is.
pnpm dev build dashboard.yaml -o dashboard.js --only page:Sales
```

## Definition

A definition is one YAML file. `fixtures/` holds one for each kind of thing a
definition can say, with every option set, and is the reference for what is
supported.

```yaml
theme: simple # one of the editor's ready-made themes
canvas: { width: 1200, height: 900 }
filters: # the report's filters, which components take by name
  - name: Online only
    all:
      - { field: Channel, condition: equals, value: Online }
valueColors: # the color of each value of a dimension, across the report
  Online: "#1a73e8"
pages:
  - name: Sales
    components:
      - id: sales_by_category
        type: column
        rect: { x: 50, y: 50, width: 500, height: 300 }
        dataSource: lsa_orders
        dimension: Category
        metrics: [Sales]
        filters: [Online only]
        dateRange: { preset: last_28_days }
        style:
          referenceLines:
            - { label: Target, type: constant, value: 1000000 }
```

A component's `type` is a chart (49 kinds, `fixtures/table.yaml` to
`fixtures/google-map.yaml`), a control (`fixtures/controls.yaml`), a text
(`fixtures/text.yaml`), a shape (`fixtures/shapes.yaml`) or an image
(`fixtures/image.yaml`). Rects lie on a grid of 50 pixels.

A component marked `reportLevel: true` is shown on every page
(`fixtures/report-level.yaml`), and a page's `groups` name the components the
editor moves as one (`fixtures/groups.yaml`). A chart's `calculatedFields` are
fields worked out by a formula, which its lists of fields name like any other
(`fixtures/field-edits.yaml`). `viewMode` sets what a viewer sees around the
pages (`fixtures/view-mode.yaml`).

The data sources a definition names must already be added to the report. The
script changes the report it is run in and nothing else.

## Dataset

`dataset/` holds the data the definitions under `fixtures/` are written
against. `python3 dataset/generate.py` writes it as CSV files and as one
workbook to import into Google Sheets.

## Guidelines

See [.claude/rules](.claude/rules).
