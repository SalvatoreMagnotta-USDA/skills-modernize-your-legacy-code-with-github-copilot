# COBOL Account Management System

This directory documents the COBOL programs in `src/cobol`. The code implements a small, single-account balance manager. Although the workshop describes student accounts, the current implementation does not store student names, IDs, or separate student balances.

## Program files

### `main.cob` — `MainProgram`

Displays the account-management menu and reads the user's choice. It dispatches the selected operation to `Operations`:

- `1`: view the balance (`TOTAL `)
- `2`: credit the account (`CREDIT`)
- `3`: debit the account (`DEBIT `)
- `4`: exit

Other choices display an invalid-choice message and return to the menu.

### `operations.cob` — `Operations`

Implements the account operations and prompts for amounts when crediting or debiting:

- **View balance:** reads the balance from `DataProgram` and displays it.
- **Credit:** reads the balance, adds the entered amount, writes the result, and displays the new balance.
- **Debit:** reads the balance and subtracts the entered amount only if the balance is at least that amount; otherwise, it displays an insufficient-funds message.

The amount and balance fields use `PIC 9(6)V99`, allowing up to six integer digits and two decimal digits. The program does not explicitly validate entered amounts or handle invalid numeric input.

### `data.cob` — `DataProgram`

Provides the balance storage interface. A `READ` operation copies `STORAGE-BALANCE` to the caller; a `WRITE` operation copies the caller's balance back to `STORAGE-BALANCE`. The balance starts at `1000.00` and is held in working storage, so changes are not persisted between program runs.

## Business rules present in the code

- The account starts with a balance of `1000.00`.
- A debit is allowed only when the current balance is greater than or equal to the debit amount.
- A debit that exceeds the balance is rejected without changing the stored balance.
- Credits add the entered amount to the balance.
- There is one shared balance; the code has no student-specific accounts or student records.
- Balance data is in memory only and resets to its initial value when the program starts again.

## Data flow

```mermaid
flowchart TD
    User -->|menu choice| Main[main.cob: MainProgram]
    Main -->|view, credit, or debit| Operations[operations.cob: Operations]
    User -->|credit or debit amount| Operations
    Operations -->|READ balance| Data[data.cob: DataProgram]
    Data -->|current balance| Operations
    Operations -->|WRITE updated balance after credit or approved debit| Data
    Operations -->|balance or operation result| User
    Main -->|exit choice| Exit[Program exits]
```

## Explanation of Data Flow
The diagram shows how the user’s choices and amounts move through the COBOL programs:

1. The **User** enters a menu choice, which **MainProgram** in `main.cob` reads.
2. For viewing the balance, crediting, or debiting, `MainProgram` calls **Operations** in `operations.cob`.
3. For a credit or debit, the user also enters an amount, which **Operations** receives.
4. **Operations** asks **DataProgram** in `data.cob` to `READ` the current balance.
5. `DataProgram` returns the balance. After a credit or an approved debit, **Operations** sends the updated balance back with `WRITE`.
6. **Operations** displays the balance or operation result to the user.
7. If the user chooses exit, **MainProgram** ends the program.

In short: `main.cob` handles the menu, `operations.cob` applies the account rules, and `data.cob` holds the balance in memory.
