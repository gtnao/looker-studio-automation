import { numberControl } from "./controls";
import { cellNow, findCell } from "./panel";
import { waitFor } from "./wait";

// Makes the selected gauge's scale hold exactly these ranges. The setup tab
// must be open. The editor numbers the ranges from 1, and gives each a field
// for where it ends and a button that removes it.
export async function setRangeList(ranges: number[]): Promise<void> {
  while (rangeCount() < ranges.length) {
    const count = rangeCount();
    await click(addCell);
    await waitFor("the new range", () => rangeCount() === count + 1);
  }
  while (rangeCount() > ranges.length) {
    const count = rangeCount();
    await click(removeCell(count));
    await waitFor("the range to be removed", () => rangeCount() === count - 1);
  }
  // The editor drops a range that ends before the one ahead of it, so the
  // ends are set from the side that keeps them in order on the way: from the
  // last when they grow, from the first when they shrink.
  const first = cellNow(endCell(1));
  const grows =
    first != null && (ranges[0] ?? 0) > (endControl.read(first) ?? 0);
  const order = [...ranges.entries()];
  for (const [index, end] of grows ? order.reverse() : order) {
    const key = endCell(index + 1);
    await endControl.set(await findCell(key), end);
    await waitFor(`range ${index + 1} to end at ${end}`, () => {
      const cell = cellNow(key);
      return cell != null && endControl.read(cell) === end;
    });
  }
  // A range the editor dropped on the way is gone by now.
  await waitFor("the ranges to hold", () =>
    ranges.every((end, index) => {
      const cell = cellNow(endCell(index + 1));
      return cell != null && endControl.read(cell) === end;
    }),
  );
}

async function click(cellKey: string): Promise<void> {
  const button = (await findCell(cellKey)).querySelector("button");
  if (button == null) {
    throw new Error(`The ${cellKey} field has no button`);
  }
  button.click();
}

function rangeCount(): number {
  let count = 0;
  while (cellNow(endCell(count + 1)) != null) {
    count++;
  }
  return count;
}

function endCell(position: number): string {
  return `range${position}`;
}

function removeCell(position: number): string {
  return `rangeDelete${position}`;
}

const addCell = "rangeAdd";

const endControl = numberControl();
