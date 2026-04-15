# TC-2.4.1 - Delete Menu Item

## Item to Test
Delete Menu Item.

## Description
Delete the menu item for users and admins.

## Preconditions
- Admin is logged in.
- Admin has navigated to menu editor.
- At least one menu item exists in the database.

## Test Steps
1. Tap the **Delete** button on the item to delete.
2. Tap the confirm button on the confirmation alert.

## Expected Results
- The item is removed from the screen.
- The `is_deleted` field is set to `true` for that row in the `menu_items` table.
- A confirmation message is shown.

## Priority
Medium

## Pass Criteria
- The item is updated in the database.
- The item is removed from the screen.
- The confirmation message shows.

## Fail Criteria
- An item does not disappear from the screen.
- No item is updated in the database.
- An alert shows an error message when attempting to update the item.
- The confirmation message does not show.
