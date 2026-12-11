const readline = require("node:readline");

const INITIAL_BALANCE_CENTS = 100_000;
const MAX_AMOUNT_CENTS = 99_999_999;
const MAX_BALANCE_CENTS = 99_999_999;

function parseAmount(input) {
  const match = /^(\d{1,6})(?:\.(\d{1,2}))?$/.exec(input.trim());
  if (!match) {
    return null;
  }

  const wholeAmount = Number(match[1]);
  const fractionalAmount = Number((match[2] ?? "").padEnd(2, "0"));
  const amountCents = wholeAmount * 100 + fractionalAmount;

  return amountCents <= MAX_AMOUNT_CENTS ? amountCents : null;
}

function formatBalance(balanceCents) {
  const wholeAmount = Math.floor(balanceCents / 100).toString();
  const fractionalAmount = (balanceCents % 100).toString().padStart(2, "0");

  return `${wholeAmount}.${fractionalAmount}`;
}

async function run({ input = process.stdin, output = process.stdout } = {}) {
  const lines = readline.createInterface({ input, crlfDelay: Infinity });
  const lineIterator = lines[Symbol.asyncIterator]();
  let balanceCents = INITIAL_BALANCE_CENTS;

  const display = (message = "") => output.write(`${message}\n`);
  const prompt = async (message) => {
    display(message);
    const result = await lineIterator.next();
    return result.done ? null : result.value.trim();
  };

  try {
    while (true) {
      display("--------------------------------");
      display("Account Management System");
      display("1. View Balance");
      display("2. Credit Account");
      display("3. Debit Account");
      display("4. Exit");
      display("--------------------------------");

      const choice = await prompt("Enter your choice (1-4): ");
      if (choice === null || choice === "4") {
        break;
      }

      if (choice === "1") {
        display(`Current balance: ${formatBalance(balanceCents)}`);
        continue;
      }

      if (choice !== "2" && choice !== "3") {
        display("Invalid choice, please select 1-4.");
        continue;
      }

      const isCredit = choice === "2";
      const rawAmount = await prompt(
        isCredit ? "Enter credit amount: " : "Enter debit amount: ",
      );
      if (rawAmount === null) {
        break;
      }

      const amountCents = parseAmount(rawAmount);
      if (amountCents === null) {
        display("Invalid amount. Enter a value from 0.00 to 999999.99 with up to two decimal places.");
        continue;
      }

      if (isCredit) {
        if (balanceCents + amountCents > MAX_BALANCE_CENTS) {
          display("Credit exceeds the maximum supported balance.");
          continue;
        }

        balanceCents += amountCents;
        display(`Amount credited. New balance: ${formatBalance(balanceCents)}`);
        continue;
      }

      if (balanceCents >= amountCents) {
        balanceCents -= amountCents;
        display(`Amount debited. New balance: ${formatBalance(balanceCents)}`);
      } else {
        display("Insufficient funds for this debit.");
      }
    }

    display("Exiting the program. Goodbye!");
  } finally {
    lines.close();
  }
}

if (require.main === module) {
  run().catch((error) => {
    console.error("Failed to run the accounting application:", error);
    process.exitCode = 1;
  });
}

module.exports = { formatBalance, parseAmount, run };
