const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");
const test = require("node:test");

const appPath = path.join(__dirname, "index.js");

function runApp(input) {
  const result = spawnSync(process.execPath, [appPath], {
    encoding: "utf8",
    input,
  });

  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
}

test("TC-001 displays the menu and prompts for a choice", () => {
  const output = runApp("4\n");

  assert.match(output, /Account Management System/);
  assert.match(output, /1\. View Balance/);
  assert.match(output, /2\. Credit Account/);
  assert.match(output, /3\. Debit Account/);
  assert.match(output, /4\. Exit/);
  assert.match(output, /Enter your choice \(1-4\):/);
});

test("TC-002 displays the initial balance", () => {
  const output = runApp("1\n4\n");

  assert.match(output, /Current balance: 1000\.00/);
});

test("TC-003 credits a whole-dollar amount", () => {
  const output = runApp("2\n25.00\n1\n4\n");

  assert.match(output, /Amount credited\. New balance: 1025\.00/);
  assert.match(output, /Current balance: 1025\.00/);
});

test("TC-004 credits an amount with cents", () => {
  const output = runApp("2\n12.34\n1\n4\n");

  assert.match(output, /Amount credited\. New balance: 1012\.34/);
  assert.match(output, /Current balance: 1012\.34/);
});

test("TC-005 accepts a zero credit without changing the balance", () => {
  const output = runApp("2\n0.00\n1\n4\n");

  assert.match(output, /Amount credited\. New balance: 1000\.00/);
  assert.match(output, /Current balance: 1000\.00/);
});

test("TC-006 accumulates multiple credits in one session", () => {
  const output = runApp("2\n10.00\n2\n5.00\n1\n4\n");

  assert.match(output, /Current balance: 1015\.00/);
});

test("TC-007 debits an amount less than the current balance", () => {
  const output = runApp("3\n25.00\n1\n4\n");

  assert.match(output, /Amount debited\. New balance: 975\.00/);
  assert.match(output, /Current balance: 975\.00/);
});

test("TC-008 allows debiting the exact current balance", () => {
  const output = runApp("3\n1000.00\n1\n4\n");

  assert.match(output, /Amount debited\. New balance: 0\.00/);
  assert.match(output, /Current balance: 0\.00/);
});

test("TC-009 rejects a debit greater than the current balance", () => {
  const output = runApp("3\n1000.01\n4\n");

  assert.match(output, /Insufficient funds for this debit\./);
});

test("TC-010 accepts a zero debit without changing the balance", () => {
  const output = runApp("3\n0.00\n1\n4\n");

  assert.match(output, /Amount debited\. New balance: 1000\.00/);
  assert.match(output, /Current balance: 1000\.00/);
});

test("TC-011 leaves the balance unchanged after a rejected debit", () => {
  const output = runApp("3\n1000.01\n1\n4\n");

  assert.match(output, /Insufficient funds for this debit\./);
  assert.match(output, /Current balance: 1000\.00/);
});

test("TC-012 rejects out-of-range numeric menu choices", () => {
  const output = runApp("0\n5\n4\n");

  assert.equal((output.match(/Invalid choice, please select 1-4\./g) ?? []).length, 2);
});

test("TC-013 exits with a goodbye message and does not show another menu", () => {
  const output = runApp("4\n");

  assert.match(output, /Exiting the program\. Goodbye!/);
  assert.equal((output.match(/Account Management System/g) ?? []).length, 1);
});

test("TC-014 resets the balance between application runs", () => {
  const firstRun = runApp("2\n50.00\n1\n4\n");
  const secondRun = runApp("1\n4\n");

  assert.match(firstRun, /Current balance: 1050\.00/);
  assert.match(secondRun, /Current balance: 1000\.00/);
});

test("TC-015 supports the maximum representable balance", () => {
  const output = runApp("2\n998999.99\n1\n4\n");

  assert.match(output, /Amount credited\. New balance: 999999\.99/);
  assert.match(output, /Current balance: 999999\.99/);
});

test("TC-016 rejects a credit that would exceed the maximum balance", () => {
  const output = runApp("2\n999000.00\n1\n4\n");

  assert.match(output, /Credit exceeds the maximum supported balance\./);
  assert.match(output, /Current balance: 1000\.00/);
});

test("TC-017 rejects non-numeric and negative credit and debit amounts", () => {
  const output = runApp("2\nabc\n2\n-1.00\n3\nabc\n3\n-1.00\n1\n4\n");

  assert.equal(
    (output.match(/Invalid amount\. Enter a value from 0\.00 to 999999\.99 with up to two decimal places\./g) ?? []).length,
    4,
  );
  assert.match(output, /Current balance: 1000\.00/);
});

test("TC-018 rejects an amount with more than two fractional digits", () => {
  const output = runApp("2\n1.239\n1\n4\n");

  assert.match(
    output,
    /Invalid amount\. Enter a value from 0\.00 to 999999\.99 with up to two decimal places\./,
  );
  assert.match(output, /Current balance: 1000\.00/);
});

test("TC-019 rejects non-numeric menu input and shows the menu again", () => {
  const output = runApp("x\n4\n");

  assert.match(output, /Invalid choice, please select 1-4\./);
  assert.equal((output.match(/Account Management System/g) ?? []).length, 2);
  assert.match(output, /Exiting the program\. Goodbye!/);
});
