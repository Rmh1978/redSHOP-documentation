# Billy bank reconciliation

Billy bank reconciliation is an administrator view provided by the optional Billy integration. It is separate from redSHOP's payment ledger and its **Reconciliation required** payment state. The view imports provider data into local reconciliation tables and displays possible invoice matches; it does not approve payments or change an order's payment status.

> **Availability warning:** In the reviewed Core source, fresh-install SQL creates the reconciliation tables, but the `5.0.11.sql` update migration does not. An existing installation without those tables cannot use the feature until an approved Core upgrade supplies them. The feature fails closed when required tables are missing. Do not create tables manually or edit Joomla's schema registration.

## Before enabling

1. Install and enable the approved `redshop_integrations/billy` plugin package. Confirm your Billy account and provider API access with the accounting administrator.
2. In the plugin settings, enable **Bank reconciliation** and select the Billy bank account. Configure the access token only in an authorized test environment; protect credentials and backups.
3. Confirm that the installed Core database has the required reconciliation schema. If the view reports missing tables, wait for the approved Core schema upgrade rather than running custom SQL.
4. Test with disposable accounting data. The provider integration reads bank transactions and invoice targets; redSHOP stores its cache, suggestions and matching rules locally.

The view requires the redSHOP administrator `core.manage` permission and an enabled Billy plugin with bank reconciliation enabled. Manual refresh and rule saving use POST requests and Joomla's form token. The view can contact Billy when it loads; synchronization is skipped when the account was refreshed recently, while the **Refresh** button forces a refresh.

In the inspected source, the **Accounting → Bank Reconciliation** menu item is shown only when the e-conomic/Accounting integration and Billy reconciliation setting are both active. Menu visibility is separate from effective Joomla permission checks and from the availability of the reconciliation database schema.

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
- **Rules** lists locally stored rules and provides a form to add or edit them.

All sections provide text search, page selection and a page size of 25, 50 or 100. Open and History also provide date and credit/debit filters. Suggestions provide date and status filters; the status selector includes Open, Accepted and Rejected, but the current view has no controls to accept or reject a suggestion. Rules provide an enabled/disabled filter. The sort choices vary by section: transactions use date, amount or description; suggestions use date, amount or match tier; rules use priority, last update or rule key.

Rules support description-pattern or MobilePay types, with contains, prefix or exact matching, a priority and an enabled switch. They are stored in redSHOP and may contribute evidence to a suggestion. They do not create an approval, mark a bank transaction as reconciled or change payment data.

## Safe use and limits

Review the bank transaction, invoice reference, currency, amount and matching evidence with the accountant before taking any accounting action. A candidate is not proof of payment, and a synchronization or listing error does not establish that the provider or local cache is unchanged.

On the reviewed Core source revision, some provider or listing failures can interrupt the expected administrator error notification. If that happens, verify the latest synchronization and provider state before retrying.

The inspected screen does not provide an accept/reject workflow for suggestions. Its Accepted and Rejected filters and the learning setting should not be interpreted as available approval or automatic-learning behavior in this source revision. Verify the installed release and its actual behavior in an isolated Joomla 5.4 or Joomla 6 environment before relying on the feature.

For the separate order-payment ledger, see [Order Payments](chapters/orders/order-payments.md). For Billy invoice and cashbook configuration, see [Billy accounting integration](chapters/plugin-redshop/billy.md).
