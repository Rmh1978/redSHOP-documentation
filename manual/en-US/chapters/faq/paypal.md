## Using PayPal with redSHOP

redSHOP has separate optional PayPal integrations. Check the installed plugin's
exact name and version before following its settings; an extension in source
is not necessarily installed or enabled.

## PayPal Credit Card

The PayPal Credit Card plugin (`rs_payment_paypalcreditcard`) uses PayPal-hosted
card fields for its newer checkout. It is separate from the PayPal plugin
(`rs_payment_paypal`) described below. The package requires Joomla 5.4 or 6.x, PHP 8.3 or
newer, cURL and current redSHOP payment services and database updates.

In the plugin settings, use the client ID, client secret and merchant ID for
the selected environment. The two webhook ID fields correspond to the sandbox
and live PayPal applications; configure the matching endpoint and ID for
authenticated asynchronous updates. Protect credentials and do not include
them in screenshots or support messages.

New settings default to **Test Mode: Yes**, **Payment Intent: Sale** and
**Debug Mode: No**. Authorize is available when a payment should be reserved
before capture. The retained Vault setting is disabled; do not rely on saved
cards. Existing settings may differ.

**Live Card Fields are disabled in the inspected source.** The feature is not
production-ready merely because the plugin is installed or test mode can be
selected. Verify merchant eligibility, sandbox checkout, authentication,
webhook delivery, failure and recovery behavior on an isolated shop before
considering any future live rollout. An unknown payment result requires
provider reconciliation, not another payment attempt. See
[Order payments](chapters/orders/order-payments.md) for available
administrator actions and their gateway-specific limits.

## PayPal plugin (`rs_payment_paypal`)

The current PayPal plugin uses PayPal Orders v2 and Payments v2; it replaces
the former `cgi-bin/webscr` form and request-trusted MD5 callback. The return
is checked against an authenticated PayPal order read. Webhook processing
requires the matching environment-specific webhook ID and provider
verification. Unknown outcomes remain unresolved for reconciliation; do not
start another payment to guess whether the first one succeeded.

The package installer requires Joomla 5.4 or 6.x, PHP 8.3 or newer, cURL and
the compatible redSHOP payment schema. Existing installations can retain
settings different from these manifest defaults:

| Setting | Default and considerations |
| --- | --- |
| Sandbox | Defaults to **Live**. Select Sandbox explicitly, save it and configure the matching sandbox REST app credentials and merchant ID before testing. |
| REST credentials / webhook ID | Client ID, secret, merchant ID and webhook ID are environment-specific. Webhook processing needs the matching configured ID. Keep credentials out of screenshots, logs and support messages. |
| Legacy merchant email | Starts blank and remains for saved-setting compatibility; it is not an API credential and does not authorize payments. |
| Currency | Blank means the store currency. A configured different currency requires a working Currency or Currency Layer conversion; missing or invalid rates stop checkout. The legacy value `0` falls back to the store currency. |
| Transaction action | Defaults to Sale (capture); Authorization is also available. An authorization is not a captured payment. |
| Success / invalid order statuses | Default to codes `C` and `P`. Names depend on the shop's configured statuses; an order status alone does not prove provider payment. |
| Unfinished-payment monitor | Defaults to disabled. If enabled, the Scheduler waits 15 minutes by default and uses a read-only provider lookup; it does not submit a capture. |
| Debug mode | Defaults to Yes in the manifest, but the current REST plugin class does not read this setting; do not assume it enables provider diagnostics. Review log access and retention, and never share sensitive transaction data. |
| Legacy automatic return fields | The manifest retains Auto Return (No) and a blank URL. The current Orders v2 flow builds its provider return URL from the redSHOP callback; do not treat these legacy fields as its return configuration. |
| Payment adjustment | Defaults to operand `-`, blank amount and Percentage. Total is the fixed-amount option. Verify any configured adjustment and final order total independently. |
| Customer visibility | Private, business, guest and member visibility default to Yes. Review eligibility and shopper-group selections before enabling. |
| Extra fields / logo | The manifest allows payment extra fields and supplies a bundled logo path. Check checkout display and accessibility. |

Before enabling live payments, use an isolated site and provider sandbox
account. Test successful, pending, declined and repeated notifications,
amounts and currencies, and the distinction between order status and verified
payment status. Confirm that delayed or repeated events cannot overwrite a
paid order. A browser return is not proof of payment. Review unresolved
provider results and the exact installed plugin version before any live use;
the source and offline tests do not certify a Joomla installation or PayPal
sandbox behavior.
