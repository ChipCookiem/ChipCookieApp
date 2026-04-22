# TC-2.6.2 - Menu Items Realtime Subscription

## Item to Test
Subscribe to changes made to the `menu_items` table.

## Description
Validate that a realtime subscription updates the menu editor list when rows are inserted, updated, or deleted.

## Preconditions
- Admin user is logged in.
- At least one menu item exists.
- Admin menu editor screen is reachable.

## Test Steps
1. Open `Admin > Menu Editor` to load the table subscription.
2. Tap **Edit** on an existing item.
3. Change item name to `Changed Name`.
4. Tap **Submit Item**.
5. Return to the menu editor list (if not already there).

## Expected Results
- The edited row appears in the menu editor with name `Changed Name`.
- Realtime changes are reflected without a manual refresh.

## Priority
Medium

## Pass Criteria
- Subscription for `menu_items` is active.
- Insert, update, and delete changes are reflected in realtime on menu editor.

## Fail Criteria
- Edited name does not appear after successful update.
- Any menu item modification is not reflected on the menu editor list.
