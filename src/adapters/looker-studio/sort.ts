import type { sortDirections } from "@/domain/chart/choices";
import type { Sort } from "@/domain/chart/sort";
import { radioControl } from "./controls";
import { addField, removeLastField, setFieldList } from "./fields";
import { cellNow, findCell } from "./panel";
import { waitFor } from "./wait";

// Makes the selected chart sort by exactly these, in this order. The setup
// tab must be open. The editor numbers its sorts from 1, and offers the next
// one through a field of its own that holds nothing but an add button.
export async function setSorts(sorts: Sort[]): Promise<void> {
  for (const [index, sort] of sorts.entries()) {
    const position = index + 1;
    if (cellNow(fieldCell(position)) == null) {
      await addField(await findCell(addCell(position)), sort.field);
    }
    await setFieldList(fieldCell(position), [sort.field]);
    await setDirection(position, sort.direction);
  }
  for (let position = sortCount(); position > sorts.length; position--) {
    await removeLastField(await findCell(fieldCell(position)));
    await waitFor(`sort ${position} to be removed`, () => {
      return cellNow(fieldCell(position)) == null;
    });
  }
}

async function setDirection(
  position: number,
  direction: Sort["direction"],
): Promise<void> {
  const settled = () => {
    const cell = cellNow(directionCell(position));
    return cell != null && directionControl.read(cell) === direction;
  };
  if (!settled()) {
    await directionControl.set(
      await findCell(directionCell(position)),
      direction,
    );
  }
  await waitFor(`sort ${position} to be ${direction}`, settled);
}

function sortCount(): number {
  let count = 0;
  while (cellNow(fieldCell(count + 1)) != null) {
    count++;
  }
  return count;
}

function fieldCell(position: number): string {
  return `sortConcept${position}`;
}

function directionCell(position: number): string {
  return `sortDir${position}`;
}

function addCell(position: number): string {
  return `addSort${position}`;
}

const directionControl = radioControl<(typeof sortDirections)[number]>({
  descending: "1",
  ascending: "0",
});
