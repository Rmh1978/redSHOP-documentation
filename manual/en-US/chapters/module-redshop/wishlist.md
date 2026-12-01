## redSHOP Wishlist module

The optional `mod_redshop_wishlist` site module provides a link to the wishlist or an empty-state message. [Install and configure the module](chapters/module-redshop/install-module-plugin.md), assign its position and pages, and enable the wishlist in [Feature settings](chapters/global-configuration/feature-settings.md). The distributed configuration starts with the wishlist disabled; existing shop settings may differ.

The manifest offers one basic option, **Module Class Suffix**, which is empty by default. Use it for template styling if needed. The default layout displays a link or message, not a product list.

The inspected module reads the guest wishlist from the session and a logged-in user's wishlists through the wishlist helper. The helper can create a default wishlist for a logged-in user who has none. The layout tests whether the returned wishlist value is empty, not whether each wishlist contains products: a link alone does not confirm that products have been saved. A guest with login required is directed to sign in; with login optional, the inspected product action stores the guest selection in the current session. Do not assume that signing in transfers a guest session to the account wishlist.

For a logged-in customer, the product wishlist control is intended to open the save-to-list action, and a saved list can be opened from the wishlist view. Use disposable products and accounts to test an empty wishlist, adding and removing products, the link and the configured login requirement. Check separate sessions, privacy and the active product and wishlist templates before use.

### Current implementation limitations

The reviewed default product controls do not reliably complete these actions: the guest button/link markup does not match the loaded handler, the logged-in add button's handler prevents the click without opening or submitting the save action, and registered-list removal raises a PHP `TypeError` before deleting the item. These findings are based on source and isolated probes, not a live Joomla installation. Until a corrected release is verified, do not rely on the default controls for guest or registered wishlist changes. Template overrides may behave differently.

Actual Joomla routing, browser rendering, database persistence and guest-to-account behavior have not been verified by this source review.
