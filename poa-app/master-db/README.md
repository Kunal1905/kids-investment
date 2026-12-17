# POA master database (`poa_references`)

Part of poa-app: this folder (`poa-app/master-db/`) builds and loads the reference tables the app reads. Run the
commands below from `poa-app/`.

Master/reference tables for the **Cybrilla POA** APIs, built only from https://poa.cybrilla.com/docs.
The one outside page is the ONDC FIS14 states page, used only where the POA schema pages link to it for their
state lists (order, fulfillment, payment). Test database, to check the structure before wiring it into the app.

## Document shape

```json
{ "api_value": "LUMPSUM", "description": "Lumpsum purchase",
  "source_url": "https://poa.cybrilla.com/docs/schema/fulfillment" }
```

- Rows are stored in alphabetical order of `description`. There is no separate code or sort order.
- `api_value`: the exact value POA sends or expects. Unique. Three tables have no `api_value`: `ref_investor_type` and
  `ref_upi_app` (the docs give none, so rows are keyed on `description`) and `ref_bank_master` (POA never sends a bank
  code, so rows are keyed on `ifsc_prefix`).
- `source_url`: the POA docs page and section the row came from.
- Some tables add fields, e.g. `applies_to`, `applies_to_modes`, `allows`, `ifsc_prefix`, `netbanking_basket_orders`, `enach`.
- `_catalog` lists every table with its key, endpoints, field, source links, `complete` flag and notes.

## API roadmap and transactional tables

`POA_API_Roadmap_and_Schema.xlsx` (same layout as surplo's NSE roadmap + schema workbooks) has the build order of every
POA API, the 21 transactional tables they fill (orders, order_items, order_fulfillments, order_payments, kyc_forms,
pre_verifications, ...) with every field, its POA field path and docs link, plus these master tables and a
source-page → tables map. Regenerate with `npm run refs:build && npm run refs:workbook`.

## POA endpoints

| Group | Endpoint | Docs |
|---|---|---|
| Login | `POST /v2/auth/cybrillarta/token` | [additional-apis/authn](https://poa.cybrilla.com/docs/additional-apis/authn) |
| Transactions: you call POA | `/search`, `/select`, `/init`, `/confirm`, `/status`, `/update` | [api](https://poa.cybrilla.com/docs/api) |
| Transactions: POA calls you | `/on_search`, `/on_select`, `/on_init`, `/on_confirm`, `/on_status`, `/on_update` | [api](https://poa.cybrilla.com/docs/api) |
| Reply to every call | `ACK` / `NACK` | [api/ack](https://poa.cybrilla.com/docs/api/ack) |
| Pre-verification | `POST /poa/pre_verifications`, `GET /poa/pre_verifications/:id` | [pre-verifications](https://poa.cybrilla.com/docs/additional-apis/pre-verifications) |
| KYC forms | `POST /poa/kyc_forms`, `PATCH /poa/kyc_forms`, `GET /poa/kyc_forms/:id`, `POST /poa/kyc_forms/:id/signature`, `POST /poa/kyc_forms/:id/retry_proof_details_fetch` | [kyc-forms](https://poa.cybrilla.com/docs/additional-apis/kyc-forms) |
| Files | `POST /poa/files` | [files](https://poa.cybrilla.com/docs/additional-apis/files) |
| Lookups | `POST /v2/bank_account_lookups`, `GET /v2/bank_account_lookups/:id`, `POST /v2/customer_data_lookups`, `GET /v2/customer_data_lookups/:id` | [lookups](https://poa.cybrilla.com/docs/additional-apis/lookups) |

## Tables and their exact source

| # | Table | Rows | Exact source |
|---|---|---|---|
| 1 | `ref_order_status` | 6 | [schema/order](https://poa.cybrilla.com/docs/schema/order)<br>[ONDC states page#order](https://github.com/ONDC-Official/ONDC-FIS-Specifications/blob/release-FIS14-2.1.0/api/components/docs/lifecycle-and-states.md#order) |
| 2 | `ref_fulfillment_type` | 12 | [schema/fulfillment](https://poa.cybrilla.com/docs/schema/fulfillment) |
| 3 | `ref_fulfillment_state` | 8 | [schema/fulfillment#states](https://poa.cybrilla.com/docs/schema/fulfillment#states)<br>[ONDC states page#fulfillment](https://github.com/ONDC-Official/ONDC-FIS-Specifications/blob/release-FIS14-2.1.0/api/components/docs/lifecycle-and-states.md#fulfillment) |
| 4 | `ref_payment_status` | 3 | [schema/payment#states](https://poa.cybrilla.com/docs/schema/payment#states)<br>[ONDC states page#payment](https://github.com/ONDC-Official/ONDC-FIS-Specifications/blob/release-FIS14-2.1.0/api/components/docs/lifecycle-and-states.md#payment) |
| 5 | `ref_payment_collected_by` | 3 | [schema/payment](https://poa.cybrilla.com/docs/schema/payment) |
| 6 | `ref_payment_type` | 2 | [schema/payment](https://poa.cybrilla.com/docs/schema/payment) |
| 7 | `ref_payment_mode` | 4 | [capabilities#payment-options](https://poa.cybrilla.com/docs/capabilities#payment-options)<br>[capabilities/upi-autopay](https://poa.cybrilla.com/docs/capabilities/upi-autopay)<br>[ONDC states page#payment-methods](https://github.com/ONDC-Official/ONDC-FIS-Specifications/blob/release-FIS14-2.1.0/api/components/docs/lifecycle-and-states.md#payment-methods) |
| 8 | `ref_payment_auth` | 6 | [capabilities/upi-autopay](https://poa.cybrilla.com/docs/capabilities/upi-autopay)<br>[ONDC states page#payment-methods](https://github.com/ONDC-Official/ONDC-FIS-Specifications/blob/release-FIS14-2.1.0/api/components/docs/lifecycle-and-states.md#payment-methods) |
| 9 | `ref_sip_frequency` | 2 | [capabilities/sip-monthly#api](https://poa.cybrilla.com/docs/capabilities/sip-monthly#api)<br>[capabilities/sip-daily#api](https://poa.cybrilla.com/docs/capabilities/sip-daily#api) |
| 10 | `ref_frequency_day_type` | 2 | [capabilities/sip-daily#debit-schedule](https://poa.cybrilla.com/docs/capabilities/sip-daily#debit-schedule) |
| 11 | `ref_quantity_unit` | 2 | [schema/item](https://poa.cybrilla.com/docs/schema/item) |
| 12 | `ref_item_type` | 2 | [schema/item](https://poa.cybrilla.com/docs/schema/item) |
| 13 | `ref_scheme_plan_type` | 2 | [schema/item](https://poa.cybrilla.com/docs/schema/item)<br>[capabilities#scheme-types](https://poa.cybrilla.com/docs/capabilities#scheme-types) |
| 14 | `ref_investor_type` | 3 | [capabilities#investor-types](https://poa.cybrilla.com/docs/capabilities#investor-types) |
| 15 | `ref_agent_cred_type` | 4 | [api#discovery](https://poa.cybrilla.com/docs/api#discovery)<br>[schema/fulfillment](https://poa.cybrilla.com/docs/schema/fulfillment)<br>[capabilities#transaction-attribution](https://poa.cybrilla.com/docs/capabilities#transaction-attribution) |
| 16 | `ref_quote_breakup` | 2 | [schema/quote](https://poa.cybrilla.com/docs/schema/quote) |
| 17 | `ref_tag_code` | 40 | [schema/order](https://poa.cybrilla.com/docs/schema/order)<br>[schema/fulfillment](https://poa.cybrilla.com/docs/schema/fulfillment)<br>[schema/item](https://poa.cybrilla.com/docs/schema/item)<br>[schema/payment](https://poa.cybrilla.com/docs/schema/payment)<br>[capabilities/upi-autopay](https://poa.cybrilla.com/docs/capabilities/upi-autopay)<br>[capabilities/sip-daily](https://poa.cybrilla.com/docs/capabilities/sip-daily) |
| 18 | `ref_ack_status` | 2 | [api/ack](https://poa.cybrilla.com/docs/api/ack) |
| 19 | `ref_amc_master` | 29 | [capabilities#available-mutual-funds](https://poa.cybrilla.com/docs/capabilities#available-mutual-funds)<br>[capabilities/Payments/settlement-TATs#same-day-settlement-supported-banks-per-amc](https://poa.cybrilla.com/docs/capabilities/Payments/settlement-TATs#same-day-settlement-supported-banks-per-amc) |
| 20 | `ref_bank_master` | 60 | [capabilities/Payments/settlement-TATs#enach-and-basket-order-netbanking-supported-banks](https://poa.cybrilla.com/docs/capabilities/Payments/settlement-TATs#enach-and-basket-order-netbanking-supported-banks) |
| 21 | `ref_upi_app` | 9 | [capabilities/Payments/UPI_URI_usage#app-specific-upi-uri-formats](https://poa.cybrilla.com/docs/capabilities/Payments/UPI_URI_usage#app-specific-upi-uri-formats)<br>[capabilities/Payments/UPI_URI_usage#app-specific-upi-uri-formats-for-autopay-authorisation](https://poa.cybrilla.com/docs/capabilities/Payments/UPI_URI_usage#app-specific-upi-uri-formats-for-autopay-authorisation) |
| 22 | `ref_pre_verification_status` | 2 | [additional-apis/pre-verifications#pre-verification-object-parameters](https://poa.cybrilla.com/docs/additional-apis/pre-verifications#pre-verification-object-parameters) |
| 23 | `ref_verification_status` | 2 | [additional-apis/pre-verifications#readiness-hash](https://poa.cybrilla.com/docs/additional-apis/pre-verifications#readiness-hash) |
| 24 | `ref_readiness_code` | 9 | [additional-apis/pre-verifications#readiness-hash](https://poa.cybrilla.com/docs/additional-apis/pre-verifications#readiness-hash) |
| 25 | `ref_pan_code` | 3 | [additional-apis/pre-verifications#pan-hash](https://poa.cybrilla.com/docs/additional-apis/pre-verifications#pan-hash) |
| 26 | `ref_name_dob_code` | 2 | [additional-apis/pre-verifications#name-hash](https://poa.cybrilla.com/docs/additional-apis/pre-verifications#name-hash)<br>[additional-apis/pre-verifications#date-of-birth-hash](https://poa.cybrilla.com/docs/additional-apis/pre-verifications#date-of-birth-hash) |
| 27 | `ref_bank_verification_code` | 4 | [additional-apis/pre-verifications#bank-accounts-hash](https://poa.cybrilla.com/docs/additional-apis/pre-verifications#bank-accounts-hash) |
| 28 | `ref_bank_account_type` | 4 | [additional-apis/pre-verifications#bank-account-hash](https://poa.cybrilla.com/docs/additional-apis/pre-verifications#bank-account-hash) |
| 29 | `ref_kyc_form_type` | 2 | [additional-apis/kyc-forms#kyc-form-object-parameters](https://poa.cybrilla.com/docs/additional-apis/kyc-forms#kyc-form-object-parameters) |
| 30 | `ref_kyc_form_status` | 7 | [additional-apis/kyc-forms#kyc-form-object-parameters](https://poa.cybrilla.com/docs/additional-apis/kyc-forms#kyc-form-object-parameters) |
| 31 | `ref_kra_kyc_status` | 5 | [additional-apis/kyc-forms#note-on-kyc-form-reviewing-the-investors-eligibility](https://poa.cybrilla.com/docs/additional-apis/kyc-forms#note-on-kyc-form-reviewing-the-investors-eligibility) |
| 32 | `ref_residential_status` | 1 | [additional-apis/kyc-forms#kyc-form-object-parameters](https://poa.cybrilla.com/docs/additional-apis/kyc-forms#kyc-form-object-parameters) |
| 33 | `ref_gender` | 3 | [additional-apis/kyc-forms#kyc-form-object-parameters](https://poa.cybrilla.com/docs/additional-apis/kyc-forms#kyc-form-object-parameters)<br>[additional-apis/lookups#data-hash](https://poa.cybrilla.com/docs/additional-apis/lookups#data-hash) |
| 34 | `ref_marital_status` | 3 | [additional-apis/kyc-forms#kyc-form-object-parameters](https://poa.cybrilla.com/docs/additional-apis/kyc-forms#kyc-form-object-parameters) |
| 35 | `ref_occupation` | 13 | [additional-apis/kyc-forms#kyc-form-object-parameters](https://poa.cybrilla.com/docs/additional-apis/kyc-forms#kyc-form-object-parameters)<br>[additional-apis/lookups#data-hash](https://poa.cybrilla.com/docs/additional-apis/lookups#data-hash) |
| 36 | `ref_income_slab` | 6 | [additional-apis/kyc-forms#kyc-form-object-parameters](https://poa.cybrilla.com/docs/additional-apis/kyc-forms#kyc-form-object-parameters)<br>[additional-apis/lookups#data-hash](https://poa.cybrilla.com/docs/additional-apis/lookups#data-hash) |
| 37 | `ref_pep_status` | 3 | [additional-apis/kyc-forms#kyc-form-object-parameters](https://poa.cybrilla.com/docs/additional-apis/kyc-forms#kyc-form-object-parameters) |
| 38 | `ref_proof_type` | 1 | [additional-apis/kyc-forms#kyc-form-object-parameters](https://poa.cybrilla.com/docs/additional-apis/kyc-forms#kyc-form-object-parameters) |
| 39 | `ref_proof_fetch_status` | 3 | [additional-apis/kyc-forms#proof-details-hash](https://poa.cybrilla.com/docs/additional-apis/kyc-forms#proof-details-hash) |
| 40 | `ref_lookup_status` | 3 | [additional-apis/lookups#bank-account-lookup-object](https://poa.cybrilla.com/docs/additional-apis/lookups#bank-account-lookup-object)<br>[additional-apis/lookups#customer-data-lookup-object](https://poa.cybrilla.com/docs/additional-apis/lookups#customer-data-lookup-object) |

## Source page → tables

The same mapping the other way round: each docs page and the tables built from it. Some tables use more than one page, so they appear more than once.

| # | Source page | Tables built from it (section) |
|---|---|---|
| 1 | [additional-apis/kyc-forms](https://poa.cybrilla.com/docs/additional-apis/kyc-forms) | `ref_kyc_form_type` (#kyc-form-object-parameters)<br>`ref_kyc_form_status` (#kyc-form-object-parameters)<br>`ref_kra_kyc_status` (#note-on-kyc-form-reviewing-the-investors-eligibility)<br>`ref_residential_status` (#kyc-form-object-parameters)<br>`ref_gender` (#kyc-form-object-parameters)<br>`ref_marital_status` (#kyc-form-object-parameters)<br>`ref_occupation` (#kyc-form-object-parameters)<br>`ref_income_slab` (#kyc-form-object-parameters)<br>`ref_pep_status` (#kyc-form-object-parameters)<br>`ref_proof_type` (#kyc-form-object-parameters)<br>`ref_proof_fetch_status` (#proof-details-hash) |
| 2 | [additional-apis/lookups](https://poa.cybrilla.com/docs/additional-apis/lookups) | `ref_gender` (#data-hash)<br>`ref_occupation` (#data-hash)<br>`ref_income_slab` (#data-hash)<br>`ref_lookup_status` (#bank-account-lookup-object, #customer-data-lookup-object) |
| 3 | [additional-apis/pre-verifications](https://poa.cybrilla.com/docs/additional-apis/pre-verifications) | `ref_pre_verification_status` (#pre-verification-object-parameters)<br>`ref_verification_status` (#readiness-hash)<br>`ref_readiness_code` (#readiness-hash)<br>`ref_pan_code` (#pan-hash)<br>`ref_name_dob_code` (#name-hash, #date-of-birth-hash)<br>`ref_bank_verification_code` (#bank-accounts-hash)<br>`ref_bank_account_type` (#bank-account-hash) |
| 4 | [api](https://poa.cybrilla.com/docs/api) | `ref_agent_cred_type` (#discovery)<br>`ref_tag_code` (#discovery) |
| 5 | [api/ack](https://poa.cybrilla.com/docs/api/ack) | `ref_ack_status` |
| 6 | [capabilities](https://poa.cybrilla.com/docs/capabilities) | `ref_payment_mode` (#payment-options)<br>`ref_scheme_plan_type` (#scheme-types)<br>`ref_investor_type` (#investor-types)<br>`ref_agent_cred_type` (#transaction-attribution)<br>`ref_amc_master` (#available-mutual-funds) |
| 7 | [capabilities/Payments/settlement-TATs](https://poa.cybrilla.com/docs/capabilities/Payments/settlement-TATs) | `ref_amc_master` (#same-day-settlement-supported-banks-per-amc)<br>`ref_bank_master` (#enach-and-basket-order-netbanking-supported-banks) |
| 8 | [capabilities/Payments/UPI_URI_usage](https://poa.cybrilla.com/docs/capabilities/Payments/UPI_URI_usage) | `ref_upi_app` (#app-specific-upi-uri-formats, #app-specific-upi-uri-formats-for-autopay-authorisation) |
| 9 | [capabilities/sip-daily](https://poa.cybrilla.com/docs/capabilities/sip-daily) | `ref_sip_frequency` (#api)<br>`ref_frequency_day_type` (#debit-schedule)<br>`ref_tag_code` (#api) |
| 10 | [capabilities/sip-monthly](https://poa.cybrilla.com/docs/capabilities/sip-monthly) | `ref_sip_frequency` (#api) |
| 11 | [capabilities/upi-autopay](https://poa.cybrilla.com/docs/capabilities/upi-autopay) | `ref_payment_mode`<br>`ref_payment_auth` (#intent-qr-flow, #collect-flow)<br>`ref_tag_code` (#autopay-limit) |
| 12 | [schema/fulfillment](https://poa.cybrilla.com/docs/schema/fulfillment) | `ref_fulfillment_type`<br>`ref_fulfillment_state` (#states)<br>`ref_agent_cred_type`<br>`ref_tag_code` |
| 13 | [schema/item](https://poa.cybrilla.com/docs/schema/item) | `ref_quantity_unit`<br>`ref_item_type`<br>`ref_scheme_plan_type`<br>`ref_tag_code` |
| 14 | [schema/order](https://poa.cybrilla.com/docs/schema/order) | `ref_order_status`<br>`ref_tag_code` |
| 15 | [schema/payment](https://poa.cybrilla.com/docs/schema/payment) | `ref_payment_status` (#states)<br>`ref_payment_collected_by`<br>`ref_payment_type`<br>`ref_payment_mode`<br>`ref_tag_code` |
| 16 | [schema/quote](https://poa.cybrilla.com/docs/schema/quote) | `ref_quote_breakup` |
| 17 | [ONDC FIS14 lifecycle-and-states (linked from POA schema pages)](https://github.com/ONDC-Official/ONDC-FIS-Specifications/blob/release-FIS14-2.1.0/api/components/docs/lifecycle-and-states.md) | `ref_order_status` (#order)<br>`ref_fulfillment_state` (#fulfillment)<br>`ref_payment_status` (#payment)<br>`ref_payment_mode` (#payment-methods)<br>`ref_payment_auth` (#payment-methods) |

## Gaps and doc conflicts

- **Not in the POA docs at all:** nominee relationships, countries, states, address type, phone/email owner, tax ID
  types, source of wealth. If you need them for your own investor records, they'll have to come from Cybrilla or
  your own lists.
- **Order status:** the POA Order page and the ONDC page list different values. Both are kept, and `listed_on` on each
  row says which page lists it.
- **Lookup status:** the table says `successful`, but the samples show `success` (only `successful` is stored).
- **Occupation:** KYC forms spell `housewife`, lookups spell `house_wife` (only `housewife` is stored; the app uses the KYC form).
- **Banks:** the page lists SRCB for both Saraswat Bank and The National Co-op Bank Ltd. Only Saraswat is kept.
- **AMCs:** the docs give names only, no AMC codes. Same-day UPI and netbanking details exist for 21 of the 29.

## Load it

```bash
cd poa-app
npm install
npm run refs:build        # writes master-db/data/*.json from master-db/definitions.mjs
npm run refs:seed         # reloads every table in poa_references and drops old ref_* tables (safe to rerun)
```

`refs:seed` uses `MONGODB_URI` and `REFERENCES_DB` (default `poa_references`) from `poa-app/.env.local`, the same
settings the app uses. To change a value, edit `master-db/definitions.mjs`, then `npm run refs:build && npm run refs:seed`.

## MongoDB Atlas (free M0)

1. In Atlas, **Database & Network Access** → **Database Users**: your user needs **Read and write to any database**.
2. **IP Access List**: add your current IP.
3. Cluster → **Connect** → **Drivers** → copy the `mongodb+srv://...` string, put in the user's password, save it in
   `poa-app/.env.local` as `MONGODB_URI`.
4. `npm run refs:seed`, then open **Data Explorer** → `poa_references` (or connect Compass with the same string).
