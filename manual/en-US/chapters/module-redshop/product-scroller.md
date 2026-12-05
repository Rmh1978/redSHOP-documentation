## redSHOP Product Scroller

The optional `mod_redproductscroller` site module displays redSHOP products in a moving list. It is classified as a separately distributed Marketplace module, so confirm that the exact package is installed and compatible before creating an instance. See [Install and configure a module or plugin](chapters/module-redshop/install-module-plugin.md).

### Set up an instance

In Joomla's Site Modules manager, create a **redSHOP - Product Scroller** instance. Choose its position, menu assignment, access level and publication state. Start with one product category and a small product count, then verify the exact package on an isolated shop before publishing it to customers.

The module supports vertical and horizontal movement. For example, to show five products from one category in a vertical list, select that category, set **Number of Products** to 5, choose the order, then set the direction and dimensions for the target template position. Assign the module only to menu pages where the selected products are appropriate.

### Module options

| Option | Purpose and declared default |
| --- | --- |
| Pre-Text | Text above the scroller; empty by default. In the inspected source it is output only when **Override CSS** is Yes. |
| Category | Select categories to include. Source review found unresolved multi-category query construction and descendant-category mapping; verify results and avoid relying on multiple or child categories until confirmed. |
| Number of Products | Maximum requested; default 5. The module passes SQL text to the query API's numeric limit parameter, so verify the actual product count on the installed database. |
| Product Thumb Width / Height; Width of display box | Defaults are 100, 100 and 100. These affect the rendered image and product box; check the chosen template position. |
| Order | Random by default; Newest and Oldest order by product publication date in the inspected query. |
| Show Product Name / Show Add-To-Cart Link / Show Prices | Each defaults to Yes. Global catalog, price and quotation settings also affect price and cart output. |
| Display Discount Price Layout | The declared default `1` does not match the Yes/No choices. In the inspected sale-price branch, either nonempty text choice is treated as true, so a saved **No** may still show the old price and savings. Verify both choices with discounted products. |
| Scroll Height / Width | Each defaults to `100%`. Check the rendered size in the target template; wrapper and marquee sizing have not been browser-tested. |
| Scroll Behavior / Direction | Defaults are Scroll and Up; Slide and Alternate behaviors and four directions are available. |
| Scroll Amount / Delay | Defaults are 2 and 80. Adjust these carefully and check motion and readability. |
| Scroll Align / Scroll Text Align | Both default to Left. The first aligns the scroller content; the second is used for product text. |
| Scroll SpaceChar / Times | Defaults are a nonbreaking space and 5; the inspected renderer does not use these values, so do not rely on these controls to create horizontal spacing. |
| Scroll LineChar / Times | Defaults are a line break and 2. The line character is repeated between vertical products; horizontal products are rendered in table cells with fixed padding instead. |
| Override CSS and text/background settings | Override defaults to No. When Yes, the wrapper styling and Pre-Text are emitted. Text alignment, weight, size, color and background defaults are Left, Normal, 10, black and transparent; verify the final appearance in the active template. |
| Module Class Suffix / Menu Class Suffix | Both default to empty and allow template-specific styling. |

### Prices and add-to-cart

The module displays prices only when redSHOP's global price and catalog/quotation settings permit them. Add-to-cart output also uses redSHOP's shared cart renderer. The module passes its instance ID into that renderer, but the complete cart interaction has not been tested in Joomla.

The inspected module calls two price helpers in sequence. An isolated synthetic test of those helpers showed the second calculation could apply a discount to an already-discounted shared product; actual module prices, product-page comparison and checkout totals remain unverified. A separate source-only review also found that the generic price helper call omits product ID when checking category-specific special-price discounts; intended eligibility and actual output remain unverified. Compare discounted products on the product page, cart and checkout before relying on displayed scroller prices.

The query path also enqueues an error-level diagnostic during ordinary product lookup. Whether customers see it depends on the site's message placement, so check the frontend for unexpected messages on an isolated shop.

The moving display uses legacy `<marquee>` markup. Check keyboard access, motion preferences, reduced-motion behavior and browser presentation before enabling automatic movement for customers.

### Before publishing

Use disposable categories and products to check category selection, product count, sorting, image dimensions, price visibility, links and add-to-cart. Test the module in each assigned position, including pages with more than one module instance. The source and synthetic-helper findings are not Joomla runtime acceptance: Joomla 5.4/6, the installed database adapter, storefront, browser and checkout remain unverified.