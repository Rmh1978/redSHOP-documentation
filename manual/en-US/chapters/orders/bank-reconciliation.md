# Billy bank reconciliation

Billy bank reconciliation is an administrator view provided by the optional Billy integration. It is separate from redSHOP's payment ledger and its **Reconciliation required** payment state. The view imports provider data into local reconciliation tables and displays possible invoice matches; it does not accept or reject a suggestion, finalize a bank match, approve a payment, change an order's payment status, or resolve a post-capture Cashbook effect.

> **Availability warning:** The tagged `v5.0.11` update does not create the reconciliation tables. The current Core development branch adds their DDL to `5.0.11.sql` after that tag, but this does not establish a supported upgrade path for installations already on the tagged release; no later versioned migration is confirmed. Existing installations without the tables cannot use the feature until a properly versioned Core update supplies them. The view fails closed when required tables are missing. Do not create tables manually or edit Joomla's schema registration.

## Before enabling

1. Install and enable the approved `redshop_integrations/billy` plugin package. Confirm your Billy account and provider API access with the accounting administrator.
2. In the plugin settings, enable **Bank reconciliation** and select the Billy bank account. Configure the access token only in an authorized test environment; protect credentials and backups.
3. Confirm that the installed Core release includes a supported upgrade for the reconciliation schema and that the update has completed. The tagged `v5.0.11` update does not add these tables. If the view reports missing tables, wait for a properly versioned Core update rather than running custom SQL.
4. Test with disposable accounting data. The provider integration reads bank transactions and invoice targets; redSHOP stores its cache, suggestions and matching rules locally.

The view requires the redSHOP administrator `core.manage` permission and an enabled Billy plugin with bank reconciliation enabled. Manual refresh and rule saving use POST requests and Joomla's form token. The view can contact Billy when it loads; synchronization is skipped when the account was refreshed recently, while the **Refresh** button forces a refresh.

The **Accounting → Bank Reconciliation** menu item requires the Billy integration and its **Bank reconciliation** setting to be enabled; enabling e-conomic is not additionally required when Billy is enabled. Menu visibility is separate from effective Joomla permission checks and from the availability of the reconciliation database schema.

## Plugin settings

The bank-reconciliation settings are in their own fieldset in the Billy plugin:

| Setting | New-install default | Effect |
|---|---:|---|
| Enable bank reconciliation | No | Enables the administrator menu item and view. |
| Bank account | Empty | Selects the Billy account to synchronize. |
| History window | 365 days | Limits the imported transaction history; accepted values are 1–3650 days. |
| Generate suggestions | Yes | Enables candidate suggestions. |
| Require exact invoice reference | Yes | Requires an exact invoice reference in the bank description. |
| Validate Danish check digit | Yes | Excludes references with an invalid FIK71 check digit. |
| Detect MobilePay text | Yes | Adds a MobilePay signal to matching evidence. |
| Suggestion threshold | 90 | Minimum confidence threshold used by matching. |
| Amount tolerance | 0 minor units | Maximum permitted difference between bank amount and invoice balance. |
| Learn from approved manual matches | No | This option has no current consumer in the reviewed source; changing it does not currently teach matching rules. |

Saved plugin settings may differ from these defaults. Matching suggestions require a credit transaction, the same currency, a positive invoice balance and an exact invoice reference; a matching rule alone does not bypass those checks. Suggestions are recommendations only and are not financial approvals.

## Sections and filters

The administrator view has four sections:

- **Open** lists unmatched bank transactions.
- **History** lists transactions recorded as matched.
- **Suggestions** lists generated invoice-match candidates.
- **Rules** lists locally stored rules and provides a form to add or update them.

All sections provide text search and Joomla pagination with page sizes of 25, 50 or 100 (50 by default). Open and History provide date and credit/debit filters; Open defaults to Debits when no direction is selected, so choose **All directions** to include credits. Suggestions provide date and status filters. Rules provide an enabled/disabled filter. Sorting varies by section: transactions use date, amount or description; suggestions use date, amount or match tier; rules use priority, last update or rule key.

The tables are read-only. Open and History show the date, description, direction, amount, provider status and match status; the provider line ID is in the description's diagnostics disclosure. Suggestions show the date, description, invoice number (and customer name when available), amount, match reason (rule key and tier) and candidate status. Rules show the key, type, match mode, pattern, priority, tier and enabled status.

On the Rules section, the form requires a rule key (up to 128 characters, starting with a letter or digit), type, match mode and pattern (up to 1024 characters). Types are **Description pattern** and **MobilePay**; modes are **Contains**, **Prefix** and **Exact**. The pattern is literal text, not a regular expression. Priority defaults to 100 and accepts integers from 0 to 10,000; new rules are enabled by default. Saving with an existing key updates that rule for the selected Billy organization and account; there is no separate row-level edit control. Saving requires administrator permission and a POST form token. Rules are stored locally in redSHOP and may add evidence to a suggestion; they do not create an approval, reconcile a bank transaction or change payment data.

The Suggestions status selector includes Open, Accepted and Rejected, but the current view has no controls to change a candidate's status. An **Approved** badge in the transaction table is display-only and is not a suggestion-approval action. The **Learn from approved manual matches** setting also has no consumer in the inspected PHP source; do not rely on it to train matching rules.

## Safe use and limits

Review the bank transaction, invoice reference, currency, amount and matching evidence with the accountant before taking any accounting action. A candidate is not proof of payment, and a synchronization or listing error does not establish that the provider or local cache is unchanged. A non-skipped synchronization reports fetched, inserted, updated and unchanged counts; the page also shows the last successful synchronization and cached transaction count when available.

Several administrator failure handlers in the current Core development source call `Log::ERROR` without importing the Joomla Log class. A class-resolution error can interrupt the intended failure notification or view-state update. If an error occurs without the expected message, verify the latest synchronization and provider state before retrying; ask the site administrator for help rather than repeating an operation blindly.

The order view may separately show a post-capture Cashbook effect that requires review after a provider capture already succeeded. The bank-reconciliation screen does not resolve that effect; use the order's payment information and the [Order Payments](chapters/orders/order-payments.md) guide. Do not repeat a capture because a separate Cashbook registration needs review.

For Billy invoice and Cashbook configuration, see [Billy accounting integration](chapters/plugin-redshop/billy.md).
