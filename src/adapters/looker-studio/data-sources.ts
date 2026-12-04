import type { DataSource } from "@/domain/data-source";
import { publicProject } from "@/domain/data-source";
import {
  addDataSourceLabel,
  bigQueryWays,
  connectorTitles,
  currencyGroup,
  resourceMenu,
  sheetsByUrl,
  typeLabels,
  untitledDataSource,
} from "./catalog/data-source";
import { elements, isVisible, textOf, typeInto, writeLabel } from "./dom";
import { sleep, waitFor } from "./wait";

// Makes the report hold the data source under its name, with its fields of
// the types given. A report that holds one of the name keeps it: only its
// fields are looked at again.
export async function ensureDataSource(
  source: DataSource,
  // Called when an adding that came to nothing is left for another: what the
  // editor refused of it says nothing of the one that follows.
  abandoned: () => void = () => {},
  // Resolves once the editor's requests have gone quiet.
  settled: () => Promise<void> = async () => {},
): Promise<void> {
  // A report without a data source has no resource menu, and so no list.
  const listed = resourceMenuButton() != null;
  if (listed) {
    await openManager();
  }
  if (!names().includes(source.name)) {
    const before = names();
    try {
      await addToReport(source, listed);
    } catch (error) {
      // Now and then the editor never finishes adding, and holds nothing
      // new: the connector is shut and the data added once more.
      console.warn(`Adding ${source.name} again: ${String(error)}`);
      await abandonAdding();
      abandoned();
      if (resourceMenuButton() != null) {
        await openManager();
      }
      if (names().length !== before.length) {
        throw error;
      }
      await addToReport(source, resourceMenuButton() != null);
    }
    // Adding one leaves the list, which is opened again to find the new one:
    // the connector names it after the table, and the report may hold
    // another of that name.
    await openManager();
    const added = await waitFor("the new data source in the list", () =>
      rows().find((row) => {
        const name = nameOf(row);
        const count = (list: string[]) =>
          list.filter((listed) => listed === name).length;
        return count(names()) > count(before);
      }),
    );
    await openForEditing(added);
    await rename(source.name);
  } else {
    await openForEditing(rowNamed(source.name));
  }
  // The editor can leave a data source's fields for the list once a change
  // to them is saved. So the names are all written at once, before the first
  // of them is saved, and whenever the fields are gone the data source is
  // opened again and what is not yet as asked is done again.
  const fields = source.fields ?? [];
  const unnamed = () =>
    fields.filter(
      (field) => field.label != null && fieldRow(field.label) == null,
    );
  for (let opening = 0; ; opening++) {
    try {
      await waitFor("the data source's fields", () => fieldRows().length > 0);
      for (const field of unnamed()) {
        writeFieldName(field.name, field.label ?? field.name);
      }
      // The editor sends a change a moment after it is made.
      await sleep(sendWait);
      await settled();
      if (fieldRows().length === 0) {
        throw new Error("The editor left the fields after they were named");
      }
      await waitFor(
        `the fields to be named (${unnamed()
          .map((field) => field.name)
          .join(", ")})`,
        () => unnamed().length === 0,
        namesWait,
      );
      for (const field of fields) {
        if (field.type != null) {
          await setType(field.label ?? field.name, field.type);
          await settled();
        }
      }
      await finishEditing();
      break;
    } catch (error) {
      const left = fieldRows().length === 0 && addButtonOf() != null;
      console.warn(
        `Changing the fields of ${source.name} stopped, ${left ? "back at the list of data sources" : "with the fields still shown"}: ${String(error)}`,
      );
      if (!left || opening >= reopenings) {
        throw error;
      }
      // The list names the data source a moment after it is shown.
      const listed = await waitFor(`${source.name} in the list`, () =>
        rows().find((row) => nameOf(row) === source.name),
      );
      await openForEditing(listed);
    }
  }
  await waitFor(`the data source to be listed as ${source.name}`, () =>
    names().includes(source.name),
  );
  await closeManager();
}

async function openManager(): Promise<void> {
  if (manager() != null) {
    return;
  }
  const menu = resourceMenuButton();
  if (menu == null) {
    throw new Error(`The menu bar has no ${resourceMenu.menu} menu`);
  }
  menu.click();
  const items = await waitFor("the resource menu", () => {
    const shown = elements(
      document,
      ".mat-mdc-menu-panel [role=menuitem]",
    ).filter(isVisible);
    return shown.length > resourceMenu.manageDataSources ? shown : null;
  });
  items[resourceMenu.manageDataSources]?.click();
  // The list is drawn empty first: its rows and the button under it come
  // once the editor has read the report's data sources.
  await waitFor("the list of data sources", addButtonOf);
  await sleep(listWait);
}

function addButtonOf(): HTMLElement | undefined {
  return elements(manager()?.closest(".shade") ?? document.body, "button")
    .filter(isVisible)
    .find((button) => textOf(button) === addDataSourceLabel);
}

function resourceMenuButton(): HTMLElement | undefined {
  return elements(document, "menu-bar button")
    .filter(isVisible)
    .find((button) => textOf(button) === resourceMenu.menu);
}

async function closeManager(): Promise<void> {
  const shown = manager();
  if (shown == null) {
    return;
  }
  const close = shown
    .closest(".shade")
    ?.querySelector<HTMLElement>("button.cancel");
  if (close == null) {
    throw new Error("The list of data sources has no button to close it");
  }
  close.click();
  await waitFor("the list of data sources to close", () => manager() == null);
}

function manager(): HTMLElement | null {
  return elements(document, "ng2-manage-datasource").find(isVisible) ?? null;
}

function rows(): HTMLElement[] {
  const shown = manager();
  return shown == null
    ? []
    : elements(shown, ".ng2-manage-datasource-resource-table-body [role=row]");
}

function nameOf(row: HTMLElement): string {
  const cell = row.querySelector(".ng2-manage-datasource-first-col");
  return cell == null ? "" : textOf(cell);
}

function names(): string[] {
  return rows().map(nameOf);
}

function rowNamed(name: string): HTMLElement {
  const row = rows().find((candidate) => nameOf(candidate) === name);
  if (row == null) {
    throw new Error(`The report has no data source named ${name}`);
  }
  return row;
}

async function addToReport(
  source: DataSource,
  fromList: boolean,
): Promise<void> {
  const add = await waitFor("the button that adds a data source", () =>
    fromList
      ? addButtonOf()
      : elements(document, toolbarAddDataSelector).find(isVisible),
  );
  add.click();
  const view = await waitFor("the connectors", connectorView);
  const title = connectorTitles["sheets" in source ? "sheets" : "bigquery"];
  const card = await waitFor(`the ${title} connector`, () =>
    elements(view, "connector-gallery-card .title-text")
      .find((candidate) => textOf(candidate) === title)
      ?.closest<HTMLElement>("mat-card"),
  );
  card.click();
  if ("sheets" in source) {
    await chooseWorksheet(view, source.sheets);
  } else {
    await chooseTable(view, source.bigquery);
  }
  // The connector reads the table before it lets it be added.
  const confirm = await waitFor(
    "the button that adds the data",
    () => {
      const button = view.querySelector<HTMLButtonElement>(addButton);
      return button != null && !button.disabled ? button : null;
    },
    connectorWait,
  );
  confirm.click();
  // The editor asks before it adds data to a report, unless it was told not
  // to ask again.
  const asked = await waitFor(
    "the editor to ask before it adds the data",
    () =>
      answerButton() ??
      (connectorView() == null &&
        !elements(document, "md-dialog").some(isVisible)),
    addWait,
  ).catch((error: unknown) => {
    throw new Error(`${String(error)} (${addingState(view)})`);
  });
  if (asked !== true) {
    asked.click();
  }
  await waitFor(
    "the data to be added",
    () =>
      connectorView() == null &&
      !elements(document, "md-dialog").some(isVisible),
    addWait,
  ).catch((error: unknown) => {
    throw new Error(`${String(error)} (${addingState(view)})`);
  });
}

// What the editor shows while data is being added, for the message of a
// step that never saw it finish.
function addingState(view: HTMLElement): string {
  const dialog = elements(document, "md-dialog").find(isVisible);
  const add = view.querySelector<HTMLButtonElement>(addButton);
  return [
    dialog == null
      ? "no confirmation"
      : `confirmation: ${textOf(dialog).slice(0, 80)}`,
    connectorView() == null ? "connector closed" : "connector open",
    add == null ? "" : `add button ${add.disabled ? "off" : "on"}`,
  ].join(", ");
}

function answerButton(): HTMLElement | undefined {
  const dialog = elements(document, "md-dialog").find(isVisible);
  return dialog == null || textOf(dialog).includes(untitledDataSource)
    ? undefined
    : elements(dialog, "md-dialog-actions button").at(-1);
}

// Shuts the confirmation and the connector, whichever are open.
async function abandonAdding(): Promise<void> {
  elements(document, "md-dialog md-dialog-actions button")
    .filter(isVisible)
    .at(0)
    ?.click();
  await sleep(listWait);
  const view = connectorView();
  if (view != null) {
    view.querySelector<HTMLElement>(closeConnector)?.click();
    await waitFor("the connector to close", () => connectorView() == null);
  }
  await sleep(listWait);
}

function connectorView(): HTMLElement | null {
  return elements(document, "add-data-view").find(isVisible) ?? null;
}

async function chooseWorksheet(
  view: HTMLElement,
  sheets: { url: string; worksheet: string },
): Promise<void> {
  const byUrl = await waitFor("the Sheets connector", () =>
    ways(view).find((way) => textOf(way) === sheetsByUrl),
  );
  byUrl.click();
  const address = await waitFor("the field for the spreadsheet's address", () =>
    view.querySelector<HTMLInputElement>(
      "input[formcontrolname=urlOrSheetIDControl]",
    ),
  );
  // The connector keeps the spreadsheet it was last given, with its
  // worksheets listed. Typing an address makes it list them again, a moment
  // later: a worksheet chosen from the list that is about to go is not
  // chosen, and the data is then not added. So the address is typed only
  // when it differs, and the worksheets are then those listed after it.
  const listed = () => elements(view, ".display-property");
  if (address.value !== sheets.url) {
    const before = listed();
    typeInto(address, sheets.url);
    if (before.length > 0) {
      await waitFor(
        "the worksheets to be listed again",
        () => before.every((item) => !item.isConnected),
        connectorWait,
      );
    }
  }
  // A spreadsheet the account cannot open is looked for without end.
  const worksheet = await waitFor(
    `worksheet ${sheets.worksheet} of the spreadsheet`,
    () => listed().find((item) => textOf(item) === sheets.worksheet),
    connectorWait,
  );
  worksheet.click();
  await waitFor(`worksheet ${sheets.worksheet} to be chosen`, () =>
    elements(view, ".list-option.selected .display-property").some(
      (item) => textOf(item) === sheets.worksheet,
    ),
  );
}

async function chooseTable(
  view: HTMLElement,
  table: {
    project: string;
    dataset: string;
    table: string;
    billingProject?: string | undefined;
  },
): Promise<void> {
  // The connector asks for the account's leave first, in a window of its
  // own, which a script cannot answer.
  const listed = await waitFor(
    "the BigQuery connector",
    () => {
      if (view.querySelector("button.authorize-button") != null) {
        throw new Error(
          "The BigQuery connector has not been authorized: add a BigQuery table by hand once",
        );
      }
      const shown = ways(view);
      return shown.length > bigQueryWays.publicDatasets ? shown : null;
    },
    connectorWait,
  );
  if (table.project === publicProject) {
    listed[bigQueryWays.publicDatasets]?.click();
    await sleep(listWait);
    await pickInColumn(view, 0, table.billingProject ?? "");
  } else {
    listed[bigQueryWays.byProject]?.click();
    const project = await waitFor("the field for the project's id", () =>
      view.querySelector<HTMLInputElement>(
        "input[formcontrolname=bqIdFormControl]",
      ),
    );
    // A project the account used lately is listed under its name, which is
    // its id but for the case of its letters: it is chosen there. Any other
    // is asked for by its id.
    await sleep(listWait);
    const recent = elements(view, "ng2-config-column")
      .filter(isVisible)[0]
      ?.querySelectorAll<HTMLElement>(".display-property");
    const named = [...(recent ?? [])].find(
      (candidate) =>
        textOf(candidate).toLowerCase() === table.project.toLowerCase(),
    );
    if (named != null) {
      // The connector comes back with the project it was last given: one
      // chosen again lists its datasets again, a moment later, and what is
      // chosen from the lists meanwhile is then no longer chosen.
      if (named.closest(".list-option.selected") == null) {
        named.click();
      }
    } else {
      typeInto(project, table.project);
      // The connector takes the id when the field is left.
      project.blur();
    }
  }
  await pickInColumn(view, 1, table.dataset);
  await pickInColumn(view, 2, table.table);
  // A list drawn again late drops the choice made from it, and the data can
  // then not be added: the table is chosen until it stays chosen.
  for (let again = 0; again < choosings; again++) {
    await sleep(listWait);
    if (chosenIn(view, 2) === table.table) {
      return;
    }
    await pickInColumn(view, 1, table.dataset);
    await pickInColumn(view, 2, table.table);
  }
}

// The item chosen in one of the connector's columns.
function chosenIn(view: HTMLElement, position: number): string | undefined {
  const column = elements(view, "ng2-config-column").filter(isVisible)[
    position
  ];
  const chosen = column?.querySelector(
    ".list-option.selected .display-property",
  );
  return chosen == null ? undefined : textOf(chosen);
}

// Chooses an item in one of the connector's columns, which follow each other
// from left to right: each lists what the choice before it holds.
async function pickInColumn(
  view: HTMLElement,
  position: number,
  name: string,
): Promise<void> {
  const column = await waitFor(
    `the connector's column for ${name}`,
    () => elements(view, "ng2-config-column").filter(isVisible)[position],
    connectorWait,
  );
  // A long list is drawn only in part, so the name is searched for.
  const search = column.querySelector<HTMLInputElement>(
    "input[formcontrolname=searchInputControl]",
  );
  if (search != null) {
    typeInto(search, name);
  }
  const item = await waitFor(
    `${name} in the connector's list`,
    () =>
      elements(column, ".display-property").find(
        (candidate) => textOf(candidate) === name,
      ),
    connectorWait,
  );
  // One that is chosen already is left: choosing it again lists what it
  // holds again.
  if (item.closest(".list-option.selected") == null) {
    item.click();
  }
  await waitFor(`${name} to be chosen`, () =>
    elements(column, ".list-option.selected .display-property").some(
      (candidate) => textOf(candidate) === name,
    ),
  );
}

function ways(view: HTMLElement): HTMLElement[] {
  return elements(view, "button.list-option, .list-display-name").filter(
    isVisible,
  );
}

async function openForEditing(row: HTMLElement): Promise<void> {
  const edit = row.querySelector<HTMLElement>("button.edit-button");
  if (edit == null) {
    throw new Error("The data source has no button to edit it");
  }
  edit.click();
  await waitFor("the data source's fields", () => fieldRows().length > 0);
}

async function rename(name: string): Promise<void> {
  const title = document.querySelector<HTMLInputElement>(
    "mat-form-field.datasource-title input",
  );
  if (title == null) {
    throw new Error("The data source has no field for its name");
  }
  typeInto(title, name);
  title.blur();
}

function fieldRow(field: string): HTMLElement | undefined {
  return fieldRows().find(
    (candidate) =>
      candidate
        .querySelector(".ng2-editable-label")
        ?.getAttribute("aria-label") === field,
  );
}

// Writes the name the report knows a field by, without waiting for it. One
// that already goes by it, from a run before, has no row under its own name.
function writeFieldName(field: string, label: string): void {
  const name = fieldRow(field)?.querySelector<HTMLElement>(
    ".ng2-editable-label [contenteditable], .ng2-editable-label",
  );
  if (name != null) {
    writeLabel(name, label);
  }
}

async function setType(field: string, type: string): Promise<void> {
  const row = () => fieldRow(field);
  const found = await waitFor(`field ${field} in the list`, row);
  const place =
    type in typeLabels
      ? typeLabels[type as keyof typeof typeLabels]
      : { group: currencyGroup, label: type };
  const reads = () => {
    const now = currentType(row());
    return type in typeLabels ? now === place.label : now.includes(type);
  };
  if (reads()) {
    return;
  }
  found.scrollIntoView({ block: "center" });
  const opener = elements(found, "button").filter(
    (button) => !button.classList.contains("more"),
  )[0];
  if (opener == null) {
    throw new Error(`Field ${field} has no menu of types`);
  }
  opener.click();
  if (place.group != null) {
    (await menuItem(0, (label) => label === place.group)).click();
    (
      await menuItem(1, (label) =>
        type in typeLabels
          ? label === place.label
          : label.startsWith(`${type} - `),
      )
    ).click();
  } else {
    (await menuItem(0, (label) => label === place.label)).click();
  }
  await waitFor(`field ${field} to become ${type}`, reads);
}

// The type a field's row shows beside its type icon.
function currentType(row: HTMLElement | undefined): string {
  const label = row?.querySelector("div.ellipsis-overflow.flex");
  return label == null ? "" : textOf(label);
}

// An item of the menu of types, or of the menu one of its groups opens
// beside it.
function menuItem(
  depth: number,
  matches: (label: string) => boolean,
): Promise<HTMLElement> {
  return waitFor("the menu of types", () =>
    elements(
      elements(document, ".md-open-menu-container").filter(isVisible)[depth] ??
        document.createElement("div"),
      "button",
    ).find((button) => matches(textOf(button))),
  );
}

async function finishEditing(): Promise<void> {
  // The editor saves a change a moment after it is made.
  await sleep(saveWait);
  const done = elements(document, "button.done").find(isVisible);
  if (done == null) {
    throw new Error("The data source has no button to finish editing");
  }
  done.click();
  await waitFor("the list of data sources", () => {
    return fieldRows().length === 0 && addButtonOf() != null;
  });
  await sleep(listWait);
}

function fieldRows(): HTMLElement[] {
  return elements(document, "concept-field-entry").filter(isVisible);
}

// The toolbar's button that adds data, for a report that has no list yet.
const toolbarAddDataSelector =
  "icon-action-button.toolbar-lego-add_data button";
const addButton = 'button[aria-label="追加"]';

const closeConnector = 'button[aria-label="閉じる"]';

const listWait = 1000;
const choosings = 3;
const reopenings = 6;
const sendWait = 300;
const namesWait = 30000;
const saveWait = 2500;
// The connectors read the spreadsheet or the project before they list it.
const connectorWait = 30000;
const addWait = 60000;
