# redSHOP Related Products module

The optional site module `mod_redshop_related_products` displays products associated with the current product. [Install and configure the module](chapters/module-redshop/install-module-plugin.md), create a site-module instance, assign its position and menu pages, set its access level, and publish it. Add associations in the product editor's **Related Product** field, then save the product.

The module reads the request parameter `pid`, while the redSHOP product view reads `id`. If a product page's route does not provide `pid`, the module may not find the current product and can show no related items. Verify the module on the product routes used by your shop before relying on it; Joomla route normalization has not been confirmed.

The distributed module settings have these defaults. Existing module instances may have different saved values:

| Setting | Purpose and default |
| --- | --- |
| Module Class Suffix | Optional presentation class suffix; defaults to empty. |
| Alternative Layout | Selects an available module layout in the advanced options. |
| Show Image / thumbnail width and height | Images default to No; width and height default to 100 pixels. The shipped layout passes image-helper arguments in a different order from the helper signature, so images may be missing or incorrect. Leave images disabled unless the layout has been corrected or verified. |
| Show Price / Show VAT | Price defaults to No and VAT to Yes. Price output also depends on the shop's price and quotation settings; tax display follows the shop configuration. |
| Show Short Description / Read More / Add To Cart | Each defaults to Yes. Add-to-cart output also depends on the product's attributes, accessories, custom fields, and cart settings. |
| Show Discount Price Layout | Defaults to Yes; controls the sale-price presentation when an eligible discount is shown. |
| Show Stockroom Status | Defaults to Yes; displays availability or preorder status. It does not filter the related-product list. |
| Select Stockroom | A multi-select option intended to filter by stockroom. In the current implementation, this option may fail when stockroom use is enabled and a stockroom is selected; do not rely on it until the filtering behavior is corrected and verified. |
| Show Wishlist | Defaults to No; wishlist output also depends on the shop's wishlist settings. |

Use the module on pages where its product context is available, and confirm the displayed associations and enabled options before making it visible to shoppers. The module's route, image, stockroom, storefront, database, and checkout behavior has not been verified in a live Joomla 5 or Joomla 6 installation.
