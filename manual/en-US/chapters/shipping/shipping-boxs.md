## Shipping boxes

Shipping boxes describe package dimensions for supported checkout templates and shipping workflows. Open **Shipping Boxes** in redSHOP administration.

<h2 id="overview-1">Box list</h2>
<h4 id="field-1">Columns</h4>

The list includes the name, length, width, height, priority, publication state and ID.

Search by name, sort using the available headings and use pagination to navigate results. The `id:` search currently casts the whole search value to a number, so a search such as `id:42` compares with ID 0. Search by name instead.

When inline editing is enabled, users with edit permission can edit the name, dimensions and priority inline unless the record is checked out by another user. Press Enter to submit an inline change or Escape to cancel it. Check the saved values after editing; the list's default ordering is by ID.

<h4 id="action-1">Actions</h4>

Use the list toolbar to create, publish, unpublish, check in or delete selected records; open a row's edit form to change its details. Check-in is available only when permitted. Confirm the selected records and deletion prompt before a bulk action.

<h2 id="overview-2">Box details</h2>
<h4 id="field-2">Fields</h4>

Name, length, width, height and publication state are required by the form; priority is also available. The name, dimensions and priority fields start blank in the form, while new records default to Published. All three dimensions must be greater than zero. Enter dimensions consistently with the shop's configured product measurement units and save. Give priority an explicit value and compare overlapping boxes in checkout rather than relying on an empty value's saved representation.

<h4 id="action-2">Saving</h4>

Save and reopen a record to verify the stored values; cancel or close to discard pending edits.

<h2 id="working">Using boxes</h2>
<h4 id="create">Create and test a box</h4>

1. Select **New**, enter a name and dimensions, set priority and publication, then save.
2. With disposable products, test checkout using a compatible template and shipping method. Compare exact dimensions, items just above and below each boundary, multiple products and priorities.
3. Confirm the displayed selection and shipping price; do not assume the dimensions alone prove that all items physically fit.

The current helper selects published boxes ordered by ascending priority. It calculates three candidate cart dimensions from product lengths, widths, heights and quantities, then accepts a box that meets all three dimensions of at least one candidate. Gift cards are skipped in this calculation. This is an estimate, not a guarantee of physical packing or individual-item rotation; exact storefront and carrier behavior still depends on the active template and shipping method.

The inspected checkout shipping view requires a shipping address before rendering box choices. Checkout selects the first matching box when none is selected. Both current templates can omit the first eligible box each time the priority changes, so some compatible boxes may not appear in the list. They also hide the box control unless more than one box and more than one shipping method are available, and at least one method is Bring, UPS or USPSv4. Check the available choices in the shop's checkout and contact your maintainer if expected boxes are missing.

If a nonzero posted box ID no longer refers to a published box, the selected-box lookup can raise a PHP `TypeError` instead of returning dimensions, interrupting carrier rate calculation. Refresh checkout and select a current published box. UPS, FedEx and USPSv4 use selected-box dimensions when an ID is supplied; Bring does so when its **Use Shipping Box** option is enabled. Test each configured carrier in an isolated shop.

The cart shipping estimator is separate from checkout box selection and has known errors in its volume and candidate-dimension checks, so a cart estimate may be wrong or missing. Test dimension-restricted rates in the cart and checkout separately before relying on an estimate.

See [shipping methods](chapters/shipping/shipping-methods.md) for rate and destination testing.
