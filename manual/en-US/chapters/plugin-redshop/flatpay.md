## Flatpay payment plugin

The current source includes the optional `redshop_payment/rs_payment_flatpay` plugin. Availability, provider compatibility and the installed version depend on the shop. Do not treat the presence of the plugin or a checkout redirect as proof that a payment was completed.

### Configuration

In an isolated test shop, install an approved package and inspect the plugin settings in Joomla's plugin manager. The current form includes test/live mode, separate private keys and webhook secrets, optional expected account IDs, currency and configured order statuses for success, failure and capture. An expected account ID is a guard, not a credential. The hosted checkout uses Frisbii's `default` configuration and the signed webhook endpoint; the old `flatpay_paytypes` and `activate_callback` settings are not shown or used, although saved values are retained. Protect configuration and backups, and never share keys or payment data.

For a new configuration, the manifest defaults test mode to No (Live), currency to DKK and refund to Yes. Currency options are DKK, SEK, EUR, NOK, GBP and USD. The success, failure and capture status defaults are codes `C`, `P` and `RD`. Existing saved values can differ; verify the mode and status meanings in your shop before any test or activation.

The form also provides description, logo and extra-information fields and switches for private-person and business customers. Multiple capture statuses can be selected: when an order changes to one of them, the plugin captures the authorized payment. Check their effect with the active checkout template and reconcile captures with the provider. The optional expected account ID is checked against Frisbii; new attempts are bound to the verified account and environment. Historical attempts without that identity may be held from payment actions. Verify the original provider account before changing keys or operating on an older attempt.

The **Advanced** tab also contains these ledger-related settings:

| Setting | Default | Purpose |
|---|---|---|
| Refund When Cancel or Return Order | Yes | Refunds or cancels the payment when the order is cancelled or returned. |
| Allow multiple payments per order | No | Lets the customer pay a missing balance when an order that already has verified coverage receives a higher total. Existing payments are unaffected. |
| Monitor payments and authorizations | No | The Scheduler checks unfinished attempts and existing authorizations with Frisbii. A verified expired or voided authorization releases its coverage. If an unfinished payment is not confirmed, the configured unconfirmed-payment status and its existing status mail may be applied. |
| Waiting time before order status change (minutes) | 15 | Runs from the creation of each attempt, regardless of how often the Scheduler runs. Shown only when monitoring is enabled. |
| Payment window lifetime | Provider default (three months) | 15 minutes, 30 minutes, 1 hour, 2 hours or 24 hours; after this time a new payment can no longer be started in the window. A payment started in time may still complete. |
| Product ID for card surcharge | 3623 | Product used for the order line of a card surcharge when surcharging is enabled at the provider. The default is a specific product ID that probably does not exist in your shop; set or verify it. |

The order status for unconfirmed payment (default `P`) is the status whose mail template is used by the order page's **Send payment link** action; see [Order payments](../orders/order-payments.md).

<h3 id="flatpay-webhook">Webhook</h3>

The plugin has separate webhook secrets for test and live mode, each with an optional previous secret and expiry date. A previous secret with no expiry remains accepted indefinitely for compatibility; set a valid UTC expiry or remove it after Frisbii no longer needs it. Configure the provider's webhook to POST JSON to `/api/index.php/v1/redshop/webhooks/frisbii` on your site. The endpoint responds 503 when the plugin or active environment's secret is missing, 401 for an invalid HMAC-SHA256 signature, 400/411/413/415 for malformed requests (JSON only, at most 16 KB), 200 for ignored events and 202 when an `invoice_*` event is queued. Events are queued and processed afterwards, not within the request. Restrict access to configuration and backups.

Verify payment method availability and currency with Frisbii; the options displayed in the manifest are not a guarantee of merchant or provider support. If an old attempt or webhook cannot be matched to its original account and environment, do not infer that the current credentials are correct; reconcile the exact provider record before taking further action.

### Verify before use

Flatpay is one of several payment methods recognized by Core's shared ledger and action gates; [Order payments](../orders/order-payments.md) describes the current gateway-specific controls. Flatpay is currently the only method in those gates that supports remaining-balance links and supplementary payments, which are disabled by default. It alone has order-level **Capture all authorizations**; order-level refresh and reconciliation are also gated for Mollie iDEAL. The installed extension must still provide the handler for an action.

The browser return is not proof of payment. The plugin verifies provider and ledger context before applying outcomes, and queues signed webhook events for processing. Uncertain outcomes can leave an attempt held for reconciliation rather than permitting a replacement payment.

Offline tests cover payment replay, webhook signatures and queue processing, session identity, and selected recovery paths; they do not prove Joomla/MySQL or Frisbii runtime behavior and perform no live financial operation. Before enabling live checkout, verify the successful, declined and unresolved outcomes with a provider-approved test account and compare the provider record with the redSHOP ledger and order status.
