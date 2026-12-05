## redSHOP Minicart module

The optional `mod_redshop_minicart` site module shows a cart quantity and opens a cart panel. It is separate from the [Cart module](chapters/module-redshop/cart-module.md). [Install and configure it](chapters/module-redshop/install-module-plugin.md), assign its position and pages, and test the installed module and template on an isolated shop.

The manifest offers **Show with Shipping**, **Show with Discount**, **Show with VAT** and **Show shipping line**, all defaulting to No. The Minicart entry reads three of these settings, but the default layout does not use any of the four. The shared cart calculation instead reads settings from a published `mod_redshop_cart` module, not from this Minicart instance. A historical isolated layout test rendered the same output for the four Minicart options on or off; it did not test a real cart or checkout. Do not rely on these options without testing your installed module.

The default layout also reads `show_product_list` and `show_price`, defaulting both to enabled, but the current manifest does not declare either setting. The panel displays product quantities and prices excluding VAT, a subtotal excluding VAT, removal controls and links to the cart when products are present. Compare the anchor, panel, cart and checkout totals with your actual shipping, discounts and VAT; no cart recalculation or checkout runtime was performed.

Each default-layout instance emits the same `miniCartOffcanvas` and `miniCartOffcanvas-Label` IDs, and its toggle points to `#miniCartOffcanvas`. Multiple instances therefore produce duplicate IDs; browser behavior with more than one instance has not been verified. Use a single instance or validate any customized multi-instance layout in a browser.

The default layout also displays a minimum-order warning when the calculated difference is positive. Advanced options include an alternative layout and module class suffix. Caching defaults to No Caching and cache time to 900 seconds; saved settings can differ. Keep caching disabled unless separate customer-session behavior is verified.

Test empty and populated carts, removal, product options, the cart links and minimum order message. Check separate sessions, multiple Minicart instances, keyboard operation and mobile layout before enabling it. Joomla storefront, cart recalculation and checkout behavior remain unverified.
