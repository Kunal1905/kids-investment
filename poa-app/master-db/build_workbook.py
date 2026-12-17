"""Builds POA_API_Roadmap_and_Schema.xlsx: the Cybrilla POA API build order and the tables each API fills,
with a docs link on every API, table and field. Same layout as surplo's NSE_MF_API_Development_Roadmap.xlsx +
NSE_MF_Database_Schema.xlsx. Master-data tables are read from data/*.json (run `npm run refs:build` first).

    npm run refs:workbook        (from poa-app; runs python3 master-db/build_workbook.py)
"""
import json
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side

HERE = Path(__file__).parent
OUT = HERE / 'POA_API_Roadmap_and_Schema.xlsx'

P = 'https://poa.cybrilla.com/docs'
GH = 'https://github.com/ONDC-Official/ONDC-FIS-Specifications/blob/release-FIS14-2.1.0/api/components/docs'
ONDC_ORDER, ONDC_FUL, ONDC_STATES = f'{GH}/stage-order.md', f'{GH}/stage-fulfillment.md', f'{GH}/lifecycle-and-states.md'

# ── API roadmap ─────────────────────────────────────────────────────────────────
# (seq, phase, api, endpoint, method, purpose, tables, depends_on, priority, source)
ROADMAP = [
    ('PHASE 0 — Foundation & connectivity',),
    ('0.1', 'P0', 'Onboarding with ONDC + Cybrilla', '(ONDC portal / offline)', '-',
     'Register on the ONDC portal (pre-prod registry), Service Enablement Form, Network Participant Agreement, AMC empanelment, compliance declarations.',
     '-', '-', 'Critical', f'{P}/getting-started#sandbox'),
    ('0.2', 'P0', 'Partner token', 'POST /v2/auth/cybrillarta/token', 'POST',
     'OAuth 2.0 client credentials (client_id, client_secret, grant_type=client_credentials). Returns a Bearer token for the /poa/* and /v2/* APIs.',
     'poa_auth_tokens', '0.1', 'Critical', f'{P}/additional-apis/authn#getting-partner-token'),
    ('0.3', 'P0', 'ONDC request signing', '(every action call and callback)', '-',
     'Sign outgoing requests and verify POA callbacks per the ONDC signing spec.', '-', '0.1', 'Critical', f'{P}/api/authn'),
    ('0.4', 'P0', 'Callback endpoints + ACK/NACK', '/on_search, /on_select, /on_init, /on_confirm, /on_status, /on_update (your server)', 'POST (POA → you)',
     'POA answers every action asynchronously on these URLs. Reply ACK (or NACK if you cannot consume it).',
     'ondc_messages', '0.3', 'Critical', f'{P}/api/ack'),
    ('0.5', 'P0', 'Context + message log', 'context object on every call', '-',
     'New transaction_id per investor session (select → confirm), new message_id per call; bap_id/bap_uri, bpp_id/bpp_uri, ttl, action. Log every request and callback.',
     'ondc_messages', '0.4', 'Critical', f'{P}/schema/context'),
    ('PHASE 1 — Investor checks (before placing orders)',),
    ('1.1', 'P1', 'Create pre-verification', 'POST /poa/pre_verifications', 'POST',
     'KYC readiness (by PAN), PAN + name + date of birth validation, bank account verification.',
     'pre_verifications, pre_verification_bank_accounts, investors', '0.2', 'Critical',
     f'{P}/additional-apis/pre-verifications#create-pre-verification-api'),
    ('1.2', 'P1', 'Fetch pre-verification', 'GET /poa/pre_verifications/:id', 'GET',
     'Poll until status = completed, then read readiness / pan / name / date_of_birth / bank_accounts results.',
     'pre_verifications, pre_verification_bank_accounts', '1.1', 'Critical',
     f'{P}/additional-apis/pre-verifications#fetch-pre-verifications-api'),
    ('1.3', 'P1', 'Upload file', 'POST /poa/files', 'POST',
     'Bank account proof (manual verification of NRE/NRO accounts) and other documents. pdf/jpeg/jpg/png, max 10 MB.',
     'poa_files', '0.2', 'High', f'{P}/additional-apis/files'),
    ('1.4', 'P1', 'Create KYC form', 'POST /poa/kyc_forms', 'POST',
     'Fresh or modify KYC when readiness fails (resident individuals only).', 'kyc_forms', '1.1', 'High',
     f'{P}/additional-apis/kyc-forms#create-kyc-form-api'),
    ('1.5', 'P1', 'Update KYC form', 'PATCH /poa/kyc_forms', 'PATCH',
     'Send the fields listed in requirements.fields_needed.', 'kyc_forms', '1.4', 'High',
     f'{P}/additional-apis/kyc-forms#update-kyc-form-api'),
    ('1.6', 'P1', 'Fetch KYC form', 'GET /poa/kyc_forms/:id', 'GET',
     'Status, DigiLocker proof fetch URL, e-sign URL.', 'kyc_forms', '1.4', 'High',
     f'{P}/additional-apis/kyc-forms#fetch-kyc-form-api'),
    ('1.7', 'P1', 'Upload signature to KYC form', 'POST /poa/kyc_forms/:id/signature', 'POST',
     'Signature photocopy (sets signature_provided).', 'kyc_forms', '1.4', 'High',
     f'{P}/additional-apis/kyc-forms#upload-signature-to-kyc-form-api'),
    ('1.8', 'P1', 'Retry proof details fetch', 'POST /poa/kyc_forms/:id/retry_proof_details_fetch', 'POST',
     'Retry a failed DigiLocker fetch.', 'kyc_forms', '1.4', 'Medium',
     f'{P}/additional-apis/kyc-forms#retry-proof-details-fetch-api'),
    ('1.9', 'P1', 'Bank account lookup', 'POST /v2/bank_account_lookups, GET /v2/bank_account_lookups/:id', 'POST / GET',
     'Prefill the bank account from the investor phone (primary UPI ID). Needs sponsor-AMC approval and explicit consent.',
     'bank_account_lookups', '0.2', 'Low', f'{P}/additional-apis/lookups#bank-account-lookup-api'),
    ('1.10', 'P1', 'Customer data lookup', 'POST /v2/customer_data_lookups, GET /v2/customer_data_lookups/:id', 'POST / GET',
     'Prefill demographics from the credit bureau. Data is available for 30 minutes only; once per phone + name.',
     'customer_data_lookups', '0.2', 'Low', f'{P}/additional-apis/lookups#customer-data-lookup-api'),
    ('PHASE 2 — Discovery',),
    ('2.1', 'P2', 'Search schemes', '/search → /on_search', 'Action + callback',
     'Send intent (category MUTUAL_FUNDS, your ARN/RIA). Receive schemes, scheme plans, allowed transaction types (fulfillments) and thresholds.',
     'poa_schemes, poa_scheme_plans, poa_scheme_fulfillments', '0.4', 'Critical', f'{P}/api#discovery'),
    ('PHASE 3 — Order placement',),
    ('3.1', 'P3', 'Select', '/select → /on_select', 'Action + callback',
     'Check readiness, pick existing or new folio, complete forms (folio opening, KYC, DigiLocker, e-sign) and get payment options.',
     'orders (draft), order_form_submissions, folios', '2.1, 1.1', 'Critical', f'{P}/api#order-placement'),
    ('3.2', 'P3', 'Init', '/init → /on_init', 'Action + callback',
     'All order details + investor consent (2FA, IP address). Returns the order id with order status CREATED.',
     'orders, order_items, order_fulfillments, order_payments, order_quote_breakup', '3.1', 'Critical', f'{P}/api#order-placement'),
    ('3.3', 'P3', 'Confirm', '/confirm → /on_confirm', 'Action + callback',
     'All order details + order id. Returns ACCEPTED with a payment URL (new mandate, netbanking, UPI) or PAID (existing mandate). Redemptions: ACCEPTED or REJECTED.',
     'orders, order_payments, order_status_history', '3.2', 'Critical', f'{ONDC_ORDER}#confirmation'),
    ('3.4', 'P3', 'Payment retry', '/update → /on_update', 'Action + callback',
     'After a failed payment, send a payment object with the bank account and mode to get a new payment link.',
     'order_payments', '3.3', 'High', f'{ONDC_ORDER}#confirming-purchase-order'),
    ('3.5', 'P3', 'Cart (basket) orders', 'same calls, several items', '-',
     'One payment for several items. Supported: Lumpsum + Lumpsum, SIP + SIP.', 'order_items', '3.3', 'Medium',
     f'{P}/capabilities/cart-lumpsum'),
    ('PHASE 4 — Order processing',),
    ('4.1', 'P4', 'Status', '/status → /on_status', 'Action + callback',
     'Pull the current order, fulfillment and payment state.',
     'orders, order_fulfillments, order_payments, order_status_history', '3.3', 'Critical', f'{P}/api#order-processing'),
    ('4.2', 'P4', 'Unsolicited status updates', '/on_status (POA → you)', 'Callback',
     'Payment PAID / FAILED / NOT-PAID; fulfillment SUCCESSFUL / FAILED; units allotted, NAV and NAV date on the item.',
     'orders, order_items, order_fulfillments, order_payments, order_status_history', '0.4', 'Critical', f'{ONDC_FUL}'),
    ('4.3', 'P4', 'SIP / SWP / STP instalments', 'unsolicited /on_confirm + /on_status', 'Callback',
     'Registration moves to ONGOING / COMPLETED / CANCELLED. Each instalment arrives as a child order with its own payment.',
     'orders (parent_order_id), order_items, order_fulfillments, order_payments', '4.2', 'High',
     f'{ONDC_FUL}#fulfillment-recurring-sip-swp-stps'),
    ('4.4', 'P4', 'Cancellation', 'provider-initiated (no /cancel documented)', 'Callback',
     'Lumpsum cancellable while PENDING; SIP while PENDING or ONGOING; redemptions not cancellable.',
     'order_fulfillments, order_status_history', '4.2', 'Medium', f'{ONDC_FUL}#cancellation'),
    ('PHASE 5 — Capabilities & payments',),
    ('5.1', 'P5', 'Monthly SIP', '/on_search + /select (FREQUENCY P1M)', '-',
     'Schedule in fulfillment stops[].time.schedule.frequency; cancellable while PENDING or ONGOING.',
     'poa_scheme_fulfillments, order_fulfillments', '3.3', 'High', f'{P}/capabilities/sip-monthly#api'),
    ('5.2', 'P5', 'Daily SIP', '/on_search + /select (FREQUENCY P1D, FREQUENCY_DAY_TYPE)', '-',
     'BUSINESS (Mon–Fri) or CALENDAR (7 days).', 'poa_scheme_fulfillments, order_fulfillments', '3.3', 'Medium',
     f'{P}/capabilities/sip-daily#api'),
    ('5.3', 'P5', 'UPI Autopay mandate', '/on_select payment options, /init (mandate limit)', '-',
     'MODE UPI_AUTOPAY with AUTH URI / COLLECT / EXISTING_MANDATE; mandate limit below 100000.',
     'mandates, order_payments', '3.1', 'High', f'{P}/capabilities/upi-autopay'),
    ('5.4', 'P5', 'UPI intent / QR', 'UPI URI in the payment response', '-',
     'Open a specific UPI app by swapping the URI prefix, or show a QR code.', 'ref_upi_app', '3.3', 'Medium',
     f'{P}/capabilities/Payments/UPI_URI_usage'),
    ('5.5', 'P5', 'Settlement TATs + supported banks', '-', '-',
     'Debit and allotment days per payment mode; same-day banks per AMC; netbanking / eNACH banks.',
     'ref_amc_master, ref_bank_master', '-', 'Medium', f'{P}/capabilities/Payments/settlement-TATs'),
    ('5.6', 'P5', 'Sandbox test rules', '-', '-',
     'Order amount ending 0 succeeds, 1 fails; PAN XXXPX3751X is KYC compliant, XXXPX3753X is not; bank account ending 1193 verifies, 1515 fails.',
     '-', '-', 'High', f'{P}/api#testing-in-sandbox'),
]

# ── Tables ──────────────────────────────────────────────────────────────────────
# Each field: (name, type, req, notes, poa_field_path, source). Req: PK, FK, M, O, Idx; "ours" = not from POA.
PV = f'{P}/additional-apis/pre-verifications'
KYC = f'{P}/additional-apis/kyc-forms'
LK = f'{P}/additional-apis/lookups'

TABLES = [
    dict(name='poa_auth_tokens', category='System', key='client_id', filled_by='0.2',
         desc='Cached partner token. One row per client_id; refresh before expires_at.',
         source=f'{P}/additional-apis/authn#sample-response', fields=[
            ('_id', 'ObjectId', 'PK', 'Mongo id', '', ''),
            ('client_id', 'String', 'M, Idx (unique)', 'Issued by POA', 'client_id', f'{P}/additional-apis/authn#request-parameters'),
            ('access_token', 'String', 'M', 'Store encrypted', 'access_token', ''),
            ('token_type', 'String', 'M', 'Bearer', 'token_type', ''),
            ('scope', 'String', 'O', 'partner', 'scope', ''),
            ('expires_in', 'Int', 'M', 'Seconds (1800 in the sample)', 'expires_in', ''),
            ('expires_at', 'Date', 'M (ours)', 'created_at + expires_in', '', ''),
            ('created_at', 'Date', 'M (ours)', '', '', ''),
         ]),
    dict(name='ondc_messages', category='System', key='message_id', filled_by='0.4, 0.5, 2.x–4.x',
         desc='Immutable log of every ONDC action call you send and every on_action callback POA sends (context + ACK/NACK + bodies).',
         source=f'{P}/schema/context', fields=[
            ('_id', 'ObjectId', 'PK', '', '', ''),
            ('transaction_id', 'String', 'M, Idx', 'One per investor session (select → confirm). UUID', 'context.transaction_id', ''),
            ('message_id', 'String', 'M, Idx', 'Pairs an action call with its on_action callback. UUID', 'context.message_id', ''),
            ('action', 'String', 'M', 'search, on_search, select, on_select, init, on_init, confirm, on_confirm, status, on_status, update, on_update', 'context.action', f'{P}/api'),
            ('direction', 'String', 'M (ours)', 'outgoing (you → POA) / incoming (POA → you)', '', ''),
            ('domain', 'String', 'M', 'ONDC:FIS14', 'context.domain', ''),
            ('version', 'String', 'M', '2.1.0', 'context.version', ''),
            ('bap_id', 'String', 'M', 'Your FQDN', 'context.bap_id', ''),
            ('bap_uri', 'String', 'M', 'Your callback URL', 'context.bap_uri', ''),
            ('bpp_id', 'String', 'O', 'api.cybrilla.com', 'context.bpp_id', ''),
            ('bpp_uri', 'String', 'O', '', 'context.bpp_uri', ''),
            ('timestamp', 'Date', 'M', 'RFC3339', 'context.timestamp', ''),
            ('ttl', 'String', 'O', 'ISO8601 duration, e.g. PT10M', 'context.ttl', ''),
            ('ack_status', 'String', 'M', 'ACK / NACK → ref_ack_status', 'message.ack.status', f'{P}/api/ack'),
            ('error', 'Object', 'O', 'Error returned with a NACK', '', f'{P}/api/ack'),
            ('order_id', 'String', 'FK, Idx', '→ orders.order_id once known', 'message.order.id', ''),
            ('request_body', 'Object', 'M (ours)', 'Full JSON sent/received', '', ''),
            ('created_at', 'Date', 'M (ours)', '', '', ''),
         ]),
    dict(name='investors', category='Onboarding', key='pan', filled_by='1.1, 1.4, 3.1',
         desc="Your own investor record. POA has no investor object: PAN is the investor id it uses (fulfillment.customer.person.id = 'pan:...').",
         source=f'{P}/schema/fulfillment', fields=[
            ('_id', 'ObjectId', 'PK', '', '', ''),
            ('pan', 'String', 'M, Idx (unique)', 'Investor identifier sent to POA', "fulfillment.customer.person.id ('pan:' prefix)", ''),
            ('name', 'String', 'M', 'As on PAN', 'name.value (pre-verification)', f'{PV}#request-parameters'),
            ('date_of_birth', 'Date', 'M', 'yyyy-mm-dd', 'date_of_birth.value', f'{PV}#request-parameters'),
            ('phone', 'String', 'M', 'Used for 2FA', 'fulfillment.customer.contact.phone', ''),
            ('email', 'String', 'O', 'Used for 2FA', 'fulfillment.customer.contact.email', ''),
            ('investor_type', 'String', 'M (ours)', '→ ref_investor_type', '', f'{P}/capabilities#investor-types'),
            ('kyc_readiness_status', 'String', 'O', 'Latest readiness.status → ref_verification_status', 'readiness.status', f'{PV}#readiness-hash'),
            ('kyc_readiness_code', 'String', 'O', '→ ref_readiness_code', 'readiness.code', f'{PV}#readiness-hash'),
            ('latest_pre_verification_id', 'String', 'FK', '→ pre_verifications.pre_verification_id', '', ''),
            ('latest_kyc_form_id', 'String', 'FK', '→ kyc_forms.kyc_form_id', '', ''),
            ('created_at', 'Date', 'M (ours)', '', '', ''),
            ('updated_at', 'Date', 'M (ours)', '', '', ''),
         ]),
    dict(name='pre_verifications', category='Onboarding', key='pre_verification_id', filled_by='1.1, 1.2',
         desc='One row per pre-verification request: KYC readiness and PAN / name / date-of-birth results.',
         source=f'{PV}#pre-verification-object-parameters', fields=[
            ('_id', 'ObjectId', 'PK', '', '', ''),
            ('pre_verification_id', 'String', 'M, Idx (unique)', 'POA id', 'id', ''),
            ('investor_pan', 'String', 'FK, Idx', '→ investors.pan', 'investor_identifier', f'{PV}#request-parameters'),
            ('status', 'String', 'M', 'accepted / completed → ref_pre_verification_status', 'status', ''),
            ('readiness_status', 'String', 'O', 'verified / failed → ref_verification_status', 'readiness.status', f'{PV}#readiness-hash'),
            ('readiness_code', 'String', 'O', '→ ref_readiness_code', 'readiness.code', f'{PV}#readiness-hash'),
            ('readiness_reason', 'String', 'O', 'Display only; use the code in logic', 'readiness.reason', f'{PV}#readiness-hash'),
            ('name_value', 'String', 'O', '', 'name.value', f'{PV}#name-hash'),
            ('name_status', 'String', 'O', '→ ref_verification_status', 'name.status', f'{PV}#name-hash'),
            ('name_code', 'String', 'O', '→ ref_name_dob_code', 'name.code', f'{PV}#name-hash'),
            ('pan_value', 'String', 'O', '', 'pan.value', f'{PV}#pan-hash'),
            ('pan_status', 'String', 'O', '→ ref_verification_status', 'pan.status', f'{PV}#pan-hash'),
            ('pan_code', 'String', 'O', '→ ref_pan_code', 'pan.code', f'{PV}#pan-hash'),
            ('dob_value', 'Date', 'O', '', 'date_of_birth.value', f'{PV}#date-of-birth-hash'),
            ('dob_status', 'String', 'O', '→ ref_verification_status', 'date_of_birth.status', f'{PV}#date-of-birth-hash'),
            ('dob_code', 'String', 'O', '→ ref_name_dob_code', 'date_of_birth.code', f'{PV}#date-of-birth-hash'),
            ('created_at', 'Date', 'M', '', 'created_at', ''),
            ('completed_at', 'Date', 'O', '', 'completed_at', ''),
            ('updated_at', 'Date', 'M', '', 'updated_at', ''),
         ]),
    dict(name='pre_verification_bank_accounts', category='Onboarding', key='pre_verification_id + account_number', filled_by='1.1, 1.2',
         desc='Bank accounts checked in a pre-verification, with their result.',
         source=f'{PV}#bank-accounts-hash', fields=[
            ('_id', 'ObjectId', 'PK', '', '', ''),
            ('pre_verification_id', 'String', 'FK, Idx', '→ pre_verifications', '', ''),
            ('investor_pan', 'String', 'FK, Idx', '→ investors.pan', '', ''),
            ('account_number', 'String', 'M', '', 'bank_accounts[].value.account_number', ''),
            ('ifsc_code', 'String', 'M', '', 'bank_accounts[].value.ifsc_code', ''),
            ('account_type', 'String', 'M', 'savings / current / nre_savings / nro_savings → ref_bank_account_type', 'bank_accounts[].value.account_type', f'{PV}#bank-account-hash'),
            ('bank_account_proof_file_id', 'String', 'FK', '→ poa_files.file_id (NRE/NRO manual check)', 'bank_accounts[].value.bank_account_proof', f'{PV}#bank-account-hash'),
            ('status', 'String', 'O', '→ ref_verification_status', 'bank_accounts[].status', ''),
            ('code', 'String', 'O', '→ ref_bank_verification_code', 'bank_accounts[].code', ''),
            ('reason', 'String', 'O', '', 'bank_accounts[].reason', ''),
            ('is_default_payout', 'Boolean', 'O (ours)', 'Pick one verified account for payments/payouts', '', ''),
         ]),
    dict(name='kyc_forms', category='Onboarding', key='kyc_form_id', filled_by='1.4–1.8',
         desc='Fresh / modify KYC form per investor, from creation to e-sign and submission.',
         source=f'{KYC}#kyc-form-object-parameters', fields=[
            ('_id', 'ObjectId', 'PK', '', '', ''),
            ('kyc_form_id', 'String', 'M, Idx (unique)', 'POA id', 'id', ''),
            ('investor_pan', 'String', 'FK, Idx', '→ investors.pan', 'pan', ''),
            ('type', 'String', 'M', 'fresh / modify → ref_kyc_form_type', 'type', ''),
            ('status', 'String', 'M', '→ ref_kyc_form_status', 'status', ''),
            ('reason', 'String', 'O', 'Why it failed', 'reason', ''),
            ('name', 'String', 'M', '', 'name', ''),
            ('date_of_birth', 'Date', 'M', '', 'date_of_birth', ''),
            ('email_address', 'String', 'O', '', 'email_address', ''),
            ('phone_isd', 'String', 'O', '', 'phone_number.isd', f'{KYC}#phone-number-hash'),
            ('phone_number', 'String', 'O', '', 'phone_number.number', f'{KYC}#phone-number-hash'),
            ('residential_status', 'String', 'O', '→ ref_residential_status', 'residential_status', ''),
            ('gender', 'String', 'O', '→ ref_gender', 'gender', ''),
            ('marital_status', 'String', 'O', '→ ref_marital_status', 'marital_status', ''),
            ('father_name', 'String', 'Cond.', 'If unmarried / others', 'father_name', ''),
            ('spouse_name', 'String', 'Cond.', 'If married', 'spouse_name', ''),
            ('occupation_type', 'String', 'O', '→ ref_occupation', 'occupation_type', ''),
            ('aadhaar_last4', 'String', 'O', 'Last 4 digits only', 'aadhaar_number', ''),
            ('country_of_birth', 'String', 'O', 'ISO code', 'country_of_birth', ''),
            ('place_of_birth', 'String', 'O', 'Max 60 chars', 'place_of_birth', ''),
            ('income_slab', 'String', 'O', '→ ref_income_slab', 'income_slab', ''),
            ('pep_details', 'String', 'O', '→ ref_pep_status', 'pep_details', ''),
            ('citizenship_countries', 'Array', 'O', 'One value supported', 'citizenship_countries', ''),
            ('nationality_country', 'String', 'O', 'ANSI code', 'nationality_country', ''),
            ('tax_residency_other_than_india', 'Boolean', 'O', '', 'tax_residency_other_than_india', ''),
            ('non_indian_tax_residencies', 'Array', 'Cond.', 'Up to 3 × {country, taxid_number}', 'non_indian_tax_residency_1..3', f'{KYC}#non-indian-tax-residency-hash'),
            ('signature_provided', 'Boolean', 'O', '', 'signature_provided', f'{KYC}#upload-signature-to-kyc-form-api'),
            ('proof_fetch_url', 'String', 'O', 'DigiLocker redirect', 'proof_details.fetch_url', f'{KYC}#proof-details-hash'),
            ('proof_fetch_status', 'String', 'O', '→ ref_proof_fetch_status', 'proof_details.status', f'{KYC}#proof-details-hash'),
            ('proof_details_callback_url', 'String', 'M', 'Your redirect after DigiLocker', 'proof_details_callback_url', ''),
            ('identity_proof_type', 'String', 'O', '→ ref_proof_type', 'identity.proof_type', ''),
            ('address_proof_type', 'String', 'O', '→ ref_proof_type', 'address.proof_type', ''),
            ('geo_latitude', 'Number', 'O', '', 'geo_location.latitude', f'{KYC}#geo-location-hash'),
            ('geo_longitude', 'Number', 'O', '', 'geo_location.longitude', f'{KYC}#geo-location-hash'),
            ('esign_url', 'String', 'O', 'E-sign redirect', 'esign_details.esign_url', f'{KYC}#esign-details-hash'),
            ('esign_status', 'String', 'O', 'pending / successful', 'esign_details.status', f'{KYC}#esign-details-hash'),
            ('esign_callback_url', 'String', 'M', 'Your redirect after e-sign', 'esign_callback_url', ''),
            ('fields_needed', 'Array', 'O', 'Fields POA still needs', 'requirements.fields_needed', ''),
            ('created_at', 'Date', 'M', '', 'created_at', ''),
            ('updated_at', 'Date', 'M', '', 'updated_at', ''),
            ('review_completed_at', 'Date', 'O', '', 'review_completed_at', ''),
            ('awaiting_esign_at', 'Date', 'O', '', 'awaiting_esign_at', ''),
            ('awaiting_submission_at', 'Date', 'O', '', 'awaiting_submission_at', ''),
            ('submitted_at', 'Date', 'O', '', 'submitted_at', ''),
            ('failed_at', 'Date', 'O', '', 'failed_at', ''),
            ('expires_at', 'Date', 'O', '', 'expires_at', ''),
         ]),
    dict(name='poa_files', category='Onboarding', key='file_id', filled_by='1.3',
         desc='Files uploaded to POA (bank proof, documents). Keep your own copy reference.',
         source=f'{P}/additional-apis/files', fields=[
            ('_id', 'ObjectId', 'PK', '', '', ''),
            ('file_id', 'String', 'M, Idx (unique)', 'POA id (file_...)', 'id', f'{P}/additional-apis/files#response'),
            ('purpose', 'String', 'M', 'e.g. "bank account proof"', 'purpose', f'{P}/additional-apis/files#form-data-parameters'),
            ('file_type', 'String', 'M', 'pdf / jpeg / jpg / png (max 10 MB)', 'file', f'{P}/additional-apis/files#form-data-parameters'),
            ('investor_pan', 'String', 'FK (ours)', '→ investors.pan', '', ''),
            ('storage_path', 'String', 'O (ours)', 'Where you keep the original', '', ''),
            ('created_at', 'Date', 'M', '', 'created_at', f'{P}/additional-apis/files#response'),
         ]),
    dict(name='bank_account_lookups', category='Onboarding', key='lookup_id', filled_by='1.9',
         desc='Bank details fetched from the investor phone number (with consent). Show to the investor to confirm before use.',
         source=f'{LK}#bank-account-lookup-object', fields=[
            ('_id', 'ObjectId', 'PK', '', '', ''),
            ('lookup_id', 'String', 'M, Idx (unique)', 'POA id (bal_...)', 'id', ''),
            ('status', 'String', 'M', '→ ref_lookup_status', 'status', ''),
            ('source_ref_id', 'String', 'O', 'Your reference', 'source_ref_id', ''),
            ('phone_number', 'String', 'M, Idx', 'Once per phone number', 'phone_number', ''),
            ('consent_collected_at', 'Date', 'M', '', 'consent.collected_at', f'{LK}#consent-hash'),
            ('consent_text', 'String', 'M', 'Must be the Cybrilla-approved text', 'consent.text', f'{LK}#obligations-and-limitations-for-lookup-apis'),
            ('consent_mode', 'String', 'M', 'e.g. checkbox', 'consent.mode', f'{LK}#consent-hash'),
            ('consent_ip_address', 'String', 'M', '', 'consent.ip_address', f'{LK}#consent-hash'),
            ('account_holder_name', 'String', 'O', 'Store encrypted', 'data.account_holder_name', ''),
            ('account_number', 'String', 'O', 'Store encrypted', 'data.account_number', ''),
            ('ifsc_code', 'String', 'O', '', 'data.ifsc_code', ''),
            ('account_type', 'String', 'O', '', 'data.type', ''),
         ]),
    dict(name='customer_data_lookups', category='Onboarding', key='lookup_id', filled_by='1.10',
         desc='Demographics fetched from the credit bureau (with consent). Data is only returned for 30 minutes; save what the investor approves.',
         source=f'{LK}#customer-data-lookup-object', fields=[
            ('_id', 'ObjectId', 'PK', '', '', ''),
            ('lookup_id', 'String', 'M, Idx (unique)', 'POA id (cdl_...)', 'id', ''),
            ('status', 'String', 'M', '→ ref_lookup_status', 'status', ''),
            ('source_ref_id', 'String', 'O', '', 'source_ref_id', ''),
            ('name', 'String', 'M', 'Name sent in the request', 'name', ''),
            ('phone_number', 'String', 'M, Idx', 'Once per phone + name', 'phone_number', ''),
            ('consent_collected_at', 'Date', 'M', '', 'consent.collected_at', f'{LK}#consent-hash-2'),
            ('consent_text', 'String', 'M', 'Must be the Cybrilla-approved text', 'consent.text', f'{LK}#obligations-and-limitations-for-lookup-apis'),
            ('consent_mode', 'String', 'M', '', 'consent.mode', f'{LK}#consent-hash-2'),
            ('consent_ip_address', 'String', 'M', '', 'consent.ip_address', f'{LK}#consent-hash-2'),
            ('data_name', 'String', 'O', '', 'data.name', f'{LK}#data-hash'),
            ('data_date_of_birth', 'Date', 'O', '', 'data.date_of_birth', f'{LK}#data-hash'),
            ('data_gender', 'String', 'O', '→ ref_gender', 'data.gender', f'{LK}#data-hash'),
            ('data_pan', 'String', 'O', '', 'data.pan', f'{LK}#data-hash'),
            ('data_aadhaar_last4', 'String', 'O', '', 'data.aadhaar_number', f'{LK}#data-hash'),
            ('data_income_slab', 'String', 'O', '→ ref_income_slab', 'data.income_slab', f'{LK}#data-hash'),
            ('data_occupation', 'String', 'O', '→ ref_occupation (alt spelling house_wife)', 'data.occupation', f'{LK}#data-hash'),
            ('data_addresses', 'Array', 'O', '{line, state, pincode, reported_date}', 'data.addresses[]', f'{LK}#address-hash'),
            ('data_email_addresses', 'Array', 'O', '{email, reported_date}', 'data.email_addresses[]', f'{LK}#email_address-hash'),
         ]),
    dict(name='poa_schemes', category='Discovery', key='item_id', filled_by='2.1',
         desc="Schemes returned in /on_search (item with descriptor.code = SCHEME).",
         source=f'{P}/schema/item', fields=[
            ('_id', 'ObjectId', 'PK', '', '', ''),
            ('item_id', 'String', 'M, Idx (unique)', 'POA scheme id', 'item.id', ''),
            ('name', 'String', 'M', '', 'item.descriptor.name', ''),
            ('amc_name', 'String', 'FK', '→ ref_amc_master.api_value', 'item.creator.descriptor.name', ''),
            ('last_seen_at', 'Date', 'M (ours)', 'Last /on_search that returned it', '', ''),
         ]),
    dict(name='poa_scheme_plans', category='Discovery', key='item_id', filled_by='2.1',
         desc='Scheme plans returned in /on_search (descriptor.code = SCHEME_PLAN). This is what you order.',
         source=f'{P}/schema/item', fields=[
            ('_id', 'ObjectId', 'PK', '', '', ''),
            ('item_id', 'String', 'M, Idx (unique)', 'POA scheme-plan id', 'item.id', ''),
            ('scheme_item_id', 'String', 'FK, Idx', '→ poa_schemes.item_id', 'item.parent_item_id', ''),
            ('name', 'String', 'M', 'e.g. "ABC Mid Cap Fund - Regular - Growth"', 'item.descriptor.name', ''),
            ('amc_name', 'String', 'FK', '→ ref_amc_master', 'item.creator.descriptor.name', ''),
            ('isin', 'String', 'M, Idx', '', "tags[PLAN_IDENTIFIERS].ISIN", ''),
            ('rta_identifier', 'String', 'O', '', "tags[PLAN_IDENTIFIERS].RTA_IDENTIFIER", ''),
            ('amfi_identifier', 'String', 'O', '', "tags[PLAN_IDENTIFIERS].AMFI_IDENTIFIER", ''),
            ('plan', 'String', 'M', 'REGULAR / DIRECT → ref_scheme_plan_type', "tags[PLAN_OPTIONS].PLAN", ''),
            ('option', 'String', 'M', 'e.g. IDCW (no master table)', "tags[PLAN_OPTIONS].OPTION", ''),
            ('idcw_option', 'String', 'O', 'e.g. PAYOUT (no master table)', "tags[PLAN_OPTIONS].IDCW_OPTION", ''),
            ('consumer_tnc_url', 'String', 'O', '', "tags[PLAN_INFORMATION].CONSUMER_TNC", ''),
            ('last_seen_at', 'Date', 'M (ours)', '', '', ''),
         ]),
    dict(name='poa_scheme_fulfillments', category='Discovery', key='fulfillment_id', filled_by='2.1',
         desc='Transaction types allowed per scheme plan with their thresholds (fulfillments in /on_search). Use the id in /select.',
         source=f'{P}/schema/fulfillment', fields=[
            ('_id', 'ObjectId', 'PK', '', '', ''),
            ('fulfillment_id', 'String', 'M, Idx', 'POA id, sent back in /select', 'fulfillment.id', ''),
            ('scheme_plan_item_id', 'String', 'FK, Idx', '→ poa_scheme_plans.item_id', 'item.fulfillment_ids[]', f'{P}/schema/item'),
            ('type', 'String', 'M', '→ ref_fulfillment_type', 'fulfillment.type', ''),
            ('amount_min', 'Decimal', 'O', '', "tags[THRESHOLDS].AMOUNT_MIN", ''),
            ('amount_max', 'Decimal', 'O', '', "tags[THRESHOLDS].AMOUNT_MAX", ''),
            ('amount_multiples', 'Decimal', 'O', '', "tags[THRESHOLDS].AMOUNT_MULTIPLES", ''),
            ('frequency', 'String', 'O', 'P1M / P1D → ref_sip_frequency', "tags[THRESHOLDS].FREQUENCY", f'{P}/capabilities/sip-daily#api'),
            ('frequency_day_type', 'String', 'O', 'BUSINESS / CALENDAR → ref_frequency_day_type', "tags[THRESHOLDS].FREQUENCY_DAY_TYPE", f'{P}/capabilities/sip-daily#api'),
            ('last_seen_at', 'Date', 'M (ours)', '', '', ''),
         ]),
    dict(name='orders', category='Transactions', key='order_id', filled_by='3.1–4.4',
         desc='One row per POA order (single transaction or basket). SIP/SWP/STP instalments are child orders.',
         source=f'{P}/schema/order', fields=[
            ('_id', 'ObjectId', 'PK', '', '', ''),
            ('order_id', 'String', 'M, Idx (unique)', 'POA id, returned in /on_init (e.g. mfpp_...)', 'order.id', ''),
            ('transaction_id', 'String', 'FK, Idx', '→ ondc_messages.transaction_id', 'context.transaction_id', f'{P}/schema/context'),
            ('investor_pan', 'String', 'FK, Idx', '→ investors.pan', 'fulfillments[].customer.person.id', f'{P}/schema/fulfillment'),
            ('parent_order_id', 'String', 'FK, Idx', 'Set on SIP/SWP/STP instalment child orders', '', f'{ONDC_FUL}#fulfillment-recurring-sip-swp-stps'),
            ('status', 'String', 'M, Idx', '→ ref_order_status', 'order.status', ''),
            ('provider_id', 'String', 'M', 'cybrillapoa', 'order.provider.id', ''),
            ('quote_id', 'String', 'O', '', 'order.quote.id', f'{P}/schema/quote'),
            ('total_value', 'Decimal', 'O', 'Purchase value or redemption payout', 'order.quote.price.value', f'{P}/schema/quote'),
            ('currency', 'String', 'O', 'INR', 'order.quote.price.currency', f'{P}/schema/quote'),
            ('bap_static_terms_url', 'String', 'O', '', "tags[BAP_TERMS].STATIC_TERMS", ''),
            ('bpp_static_terms_url', 'String', 'O', '', "tags[BPP_TERMS].STATIC_TERMS", ''),
            ('offline_contract', 'Boolean', 'O', '', "tags[BAP_TERMS].OFFLINE_CONTRACT", ''),
            ('cancellation_terms', 'Array', 'O', 'As returned', 'order.cancellation_terms', ''),
            ('created_at', 'Date', 'M', 'Set by POA', 'order.created_at', ''),
            ('updated_at', 'Date', 'M', 'Set by POA', 'order.updated_at', ''),
            ('last_callback_at', 'Date', 'O (ours)', '', '', ''),
         ]),
    dict(name='order_items', category='Transactions', key='order_id + item_id', filled_by='3.2, 4.2',
         desc='Scheme plans in an order, with amount/units chosen and units allotted, NAV and NAV date.',
         source=f'{P}/schema/item', fields=[
            ('_id', 'ObjectId', 'PK', '', '', ''),
            ('order_id', 'String', 'FK, Idx', '→ orders.order_id', '', ''),
            ('item_id', 'String', 'FK', '→ poa_scheme_plans.item_id', 'item.id', ''),
            ('scheme_item_id', 'String', 'FK', '→ poa_schemes.item_id', 'item.parent_item_id', ''),
            ('scheme_plan_name', 'String', 'O', '', 'item.descriptor.name', ''),
            ('amc_name', 'String', 'O', '→ ref_amc_master', 'item.creator.descriptor.name', ''),
            ('selected_value', 'Decimal', 'M', 'Amount or units chosen', 'item.quantity.selected.measure.value', ''),
            ('selected_unit', 'String', 'M', 'INR / MF_UNITS → ref_quantity_unit', 'item.quantity.selected.measure.unit', ''),
            ('allocated_units', 'Decimal', 'O', 'Units issued / redeemed', 'item.quantity.allocated.measure.value', ''),
            ('price', 'Decimal', 'O', 'Actual price processed', 'item.price.value', ''),
            ('nav', 'Decimal', 'O', 'NAV', 'item.price.listed_value', ''),
            ('nav_date', 'Date', 'O', '', 'item.time.timestamp', ''),
            ('fulfillment_ids', 'Array', 'M', '→ order_fulfillments', 'item.fulfillment_ids', ''),
            ('payment_ids', 'Array', 'O', '→ order_payments', 'item.payment_ids', ''),
         ]),
    dict(name='order_fulfillments', category='Transactions', key='order_id + fulfillment_id', filled_by='3.2–4.4',
         desc='Transaction type and processing state per item (lumpsum, SIP, redemption, ...), with investor, folio and distributor details.',
         source=f'{P}/schema/fulfillment', fields=[
            ('_id', 'ObjectId', 'PK', '', '', ''),
            ('order_id', 'String', 'FK, Idx', '→ orders.order_id', '', ''),
            ('fulfillment_id', 'String', 'M', '', 'fulfillment.id', ''),
            ('type', 'String', 'M', '→ ref_fulfillment_type', 'fulfillment.type', ''),
            ('state', 'String', 'M, Idx', '→ ref_fulfillment_state', 'fulfillment.state.descriptor.code', f'{P}/schema/fulfillment#states'),
            ('investor_pan', 'String', 'FK', '→ investors.pan', "customer.person.id ('pan:')", ''),
            ('folio_number', 'String', 'FK', '→ folios (additional purchase, redemption, switch)', 'customer.person.creds[type=FOLIO].id', ''),
            ('investor_ip_address', 'String', 'M', 'IP where the investor confirmed', 'customer.person.creds[type=IP_ADDRESS].id', ''),
            ('contact_phone', 'String', 'O', '2FA phone', 'customer.contact.phone', ''),
            ('contact_email', 'String', 'O', '2FA email', 'customer.contact.email', ''),
            ('euin', 'String', 'O', 'Relationship manager', "agent.person.id ('euin:')", ''),
            ('arn', 'String', 'M', 'ARN or RIA code → ref_agent_cred_type', 'agent.organization.creds[type=ARN|RIA].id', ''),
            ('sub_broker_arn', 'String', 'O', '', 'agent.organization.creds[type=SUB_BROKER_ARN].id', ''),
            ('schedule_frequency', 'String', 'O', 'SIP/SWP/STP: e.g. R6/2025-05-15/P1M', 'stops[].time.schedule.frequency', f'{P}/capabilities/sip-monthly#api'),
            ('rta_source_ref', 'String', 'O', '', "tags[EXTERNAL_REFS].RTA_SOURCE_REF", ''),
            ('updated_at', 'Date', 'M (ours)', '', '', ''),
         ]),
    dict(name='order_payments', category='Transactions', key='order_id + payment_id', filled_by='3.1–4.2',
         desc='Purchase payment by the investor or redemption payout by the AMC.',
         source=f'{P}/schema/payment', fields=[
            ('_id', 'ObjectId', 'PK', '', '', ''),
            ('order_id', 'String', 'FK, Idx', '→ orders.order_id', '', ''),
            ('payment_id', 'String', 'M', 'Set by POA', 'payment.id', ''),
            ('collected_by', 'String', 'M', 'BPP / BAP / CONSUMER → ref_payment_collected_by', 'payment.collected_by', ''),
            ('type', 'String', 'M', 'PRE_FULFILLMENT / ON_FULFILLMENT → ref_payment_type', 'payment.type', ''),
            ('status', 'String', 'M, Idx', 'PAID / NOT-PAID / FAILED → ref_payment_status', 'payment.status', f'{P}/schema/payment#states'),
            ('amount', 'Decimal', 'M', '', 'payment.params.amount', ''),
            ('currency', 'String', 'M', 'INR', 'payment.params.currency', ''),
            ('mode', 'String', 'M', '→ ref_payment_mode', "tags[PAYMENT_METHOD].MODE", ''),
            ('auth', 'String', 'O', '→ ref_payment_auth', "tags[PAYMENT_METHOD].AUTH", f'{P}/capabilities/upi-autopay'),
            ('source_bank_ifsc', 'String', 'O', "Investor's bank (purchase) or AMC's bank (payout)", 'payment.params.source_bank_code', ''),
            ('source_bank_account_number', 'String', 'O', '', 'payment.params.source_bank_account_number', ''),
            ('source_bank_account_name', 'String', 'O', '', 'payment.params.source_bank_account_name', ''),
            ('source_bank_account_type', 'String', 'O', 'e.g. SAVINGS', "tags[SOURCE_BANK_ACCOUNT].ACCOUNT_TYPE", ''),
            ('utr', 'String', 'O', 'Bank transaction reference', 'payment.params.transaction_id', ''),
            ('mandate_identifier', 'String', 'FK', '→ mandates', "tags[PAYMENT_METHOD].MANDATE_IDENTIFIER", f'{P}/capabilities/upi-autopay'),
            ('mandate_limit', 'Decimal', 'O', 'Below 100000', "tags[PAYMENT_METHOD].MANDATE_LIMIT", f'{P}/capabilities/upi-autopay#autopay-limit'),
            ('payment_url', 'String', 'O', 'Returned in /on_confirm for new mandate / netbanking / UPI. Field path not in POA docs', '', f'{ONDC_ORDER}#confirming-purchase-order'),
            ('updated_at', 'Date', 'M (ours)', '', '', ''),
         ]),
    dict(name='order_quote_breakup', category='Transactions', key='order_id + item_id + title', filled_by='3.2, 3.3',
         desc='Breakup of the order value: investment amount, stamp duty.',
         source=f'{P}/schema/quote', fields=[
            ('_id', 'ObjectId', 'PK', '', '', ''),
            ('order_id', 'String', 'FK, Idx', '→ orders.order_id', '', ''),
            ('quote_id', 'String', 'M', '', 'quote.id', ''),
            ('item_id', 'String', 'FK', '→ order_items.item_id', 'quote.breakup[].item.id', ''),
            ('fulfillment_ids', 'Array', 'O', '', 'quote.breakup[].item.fulfillment_ids', ''),
            ('title', 'String', 'M', 'INVESTMENT / STAMP_DUTY → ref_quote_breakup', 'quote.breakup[].title', ''),
            ('value', 'Decimal', 'M', '', 'quote.breakup[].price.value', ''),
            ('currency', 'String', 'M', 'INR', 'quote.breakup[].price.currency', ''),
         ]),
    dict(name='order_status_history', category='Transactions', key='_id', filled_by='3.3–4.4',
         desc='Your audit trail: every state change of an order, fulfillment or payment, and the callback that caused it.',
         source=ONDC_STATES, fields=[
            ('_id', 'ObjectId', 'PK', '', '', ''),
            ('order_id', 'String', 'FK, Idx', '→ orders.order_id', '', ''),
            ('object', 'String', 'M (ours)', 'order / fulfillment / payment', '', ''),
            ('object_id', 'String', 'M (ours)', 'order id, fulfillment id or payment id', '', ''),
            ('from_state', 'String', 'O (ours)', '', '', ''),
            ('to_state', 'String', 'M (ours)', 'Allowed transitions: ONDC states page', '', f'{ONDC_STATES}#order-states-flow'),
            ('message_id', 'String', 'FK', '→ ondc_messages.message_id', 'context.message_id', f'{P}/schema/context'),
            ('received_at', 'Date', 'M (ours)', '', '', ''),
         ]),
    dict(name='order_form_submissions', category='Transactions', key='transaction_id + form', filled_by='3.1',
         desc='Forms done during /select: new folio, KYC, DigiLocker, e-sign. Each returns a submission id you send back in /select. Field paths are not in the POA docs.',
         source=f'{ONDC_ORDER}#possible-workflows', fields=[
            ('_id', 'ObjectId', 'PK', '', '', ''),
            ('transaction_id', 'String', 'FK, Idx', '→ ondc_messages.transaction_id', 'context.transaction_id', f'{P}/schema/context'),
            ('investor_pan', 'String', 'FK', '→ investors.pan', '', ''),
            ('form', 'String', 'M (ours)', 'folio_opening / kyc / digilocker / esign', '', f'{ONDC_ORDER}#selection'),
            ('submission_id', 'String', 'M', 'Returned by the form system; sent back in /select', '', f'{ONDC_ORDER}#selection'),
            ('status', 'String', 'O (ours)', 'pending / submitted (no list in the docs)', '', ''),
            ('created_at', 'Date', 'M (ours)', '', '', ''),
         ]),
    dict(name='folios', category='Holdings', key='folio_number', filled_by='3.1, 4.2',
         desc='Folios seen in /on_select and on fulfillments (existing folio options and new folios).',
         source=f'{P}/schema/fulfillment', fields=[
            ('_id', 'ObjectId', 'PK', '', '', ''),
            ('folio_number', 'String', 'M, Idx (unique)', '', "tags[FOLIO_INFORMATION].FOLIO_NUMBER", ''),
            ('investor_pan', 'String', 'FK, Idx', '→ investors.pan', '', ''),
            ('amc_name', 'String', 'FK', '→ ref_amc_master', '', ''),
            ('holding_pattern', 'String', 'M', 'SINGLE (the only value POA supports)', "tags[FOLIO_INFORMATION].HOLDING_PATTERN", ''),
            ('holder_name', 'String', 'O', '', "tags[FOLIO_INFORMATION].HOLDER_NAME", ''),
            ('created_on', 'Date', 'O', 'dd/mm/yyyy in the response', "tags[FOLIO_INFORMATION].CREATED_ON", ''),
            ('twofa_email_masked', 'String', 'O', '', "tags[FOLIO_INFORMATION].2FA_EMAIL_ADDRESS_MASKED", ''),
            ('twofa_mobile_masked', 'String', 'O', '', "tags[FOLIO_INFORMATION].2FA_MOBILE_NUMBER_MASKED", ''),
            ('source', 'String', 'O (ours)', 'ondc (created via POA) / external', '', f'{P}/capabilities#external-folios'),
         ]),
    dict(name='mandates', category='Payments', key='mandate_identifier', filled_by='3.1, 3.3, 5.3',
         desc='UPI Autopay / eNACH mandates registered for SIPs, as returned in payment options (EXISTING_MANDATE).',
         source=f'{P}/capabilities/upi-autopay', fields=[
            ('_id', 'ObjectId', 'PK', '', '', ''),
            ('mandate_identifier', 'String', 'M, Idx (unique)', '', "tags[PAYMENT_METHOD].MANDATE_IDENTIFIER", ''),
            ('investor_pan', 'String', 'FK, Idx', '→ investors.pan', '', ''),
            ('mode', 'String', 'M', 'UPI_AUTOPAY / NACH → ref_payment_mode', "tags[PAYMENT_METHOD].MODE", ''),
            ('mandate_limit', 'Decimal', 'M', 'Below 100000; at least the SIP amount', "tags[PAYMENT_METHOD].MANDATE_LIMIT", f'{P}/capabilities/upi-autopay#autopay-limit'),
            ('masked_bank_account_number', 'String', 'O', '', "tags[PAYMENT_METHOD].MASKED_BANK_ACCOUNT_NUMBER", ''),
            ('bank_account_name', 'String', 'O', '', "tags[PAYMENT_METHOD].BANK_ACCOUNT_NAME", ''),
            ('bank_name', 'String', 'O', '→ ref_bank_master', "tags[PAYMENT_METHOD].BANK_NAME", ''),
            ('first_order_id', 'String', 'FK (ours)', 'Order that registered it', '', ''),
            ('created_at', 'Date', 'M (ours)', '', '', ''),
         ]),
]

# ── Styles ──────────────────────────────────────────────────────────────────────
F = 'Arial'
TITLE = Font(name=F, size=14, bold=True)
SUB = Font(name=F, size=10, italic=True, color='555555')
HEAD = Font(name=F, size=10, bold=True, color='FFFFFF')
BODY = Font(name=F, size=10)
LINK = Font(name=F, size=10, color='0563C1', underline='single')
PHASE = Font(name=F, size=10, bold=True)
HEAD_FILL = PatternFill('solid', start_color='1F4E78')
PHASE_FILL = PatternFill('solid', start_color='DDEBF7')
OURS_FILL = PatternFill('solid', start_color='FFF2CC')
THIN = Side(style='thin', color='BFBFBF')
BOX = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)
WRAP = Alignment(wrap_text=True, vertical='top')


def short(url):
    return url.replace(f'{P}/', 'poa: ').replace(f'{GH}/', 'ondc: ') if url else ''


def put(ws, row, col, value, font=BODY, link=None, fill=None):
    c = ws.cell(row=row, column=col, value=value)
    c.font, c.alignment, c.border = font, WRAP, BOX
    if link:
        c.hyperlink, c.font = link, LINK
    if fill:
        c.fill = fill
    return c


def header(ws, row, names, widths):
    for i, (n, w) in enumerate(zip(names, widths), 1):
        put(ws, row, i, n, HEAD, fill=HEAD_FILL)
        ws.column_dimensions[ws.cell(row=row, column=i).column_letter].width = w
    ws.freeze_panes = ws.cell(row=row + 1, column=1)


wb = Workbook()

# README
ws = wb.active
ws.title = 'README'
ws['A1'], ws['A1'].font = 'Cybrilla POA – API Development Roadmap & Database Schema', TITLE
ws['A2'], ws['A2'].font = 'Built only from https://poa.cybrilla.com/docs, plus the ONDC FIS14 pages the POA docs link to for the order flow and state lists.', SUB
rows = [
    ('How to use this workbook', ''),
    ("Sheet 'API Dev Roadmap'", 'The build order, in phases. Each API shows the tables it fills and its docs link.'),
    ("Sheet 'Tables Index'", 'Every transactional table, what fills it, and its main docs source. Click a table name to open its sheet.'),
    ('One sheet per table', "Field, type, required flag, notes, the POA field path it maps to, and the docs link. Fields marked 'ours' are not from POA (your own bookkeeping) and are shaded yellow."),
    ("Sheet 'Master Data to Store'", f"The {len(list((HERE / 'data').glob('ref_*.json')))} reference tables in the poa_references MongoDB database, with row counts and sources."),
    ("Sheet 'Source → Tables'", 'Each docs page and the tables built from it.'),
    ('', ''),
    ('Req legend', 'PK = primary key · FK = links to another table · M = mandatory · O = optional · Cond. = conditional · Idx = indexed · (ours) = not from POA'),
    ('Source links', "'poa:' = https://poa.cybrilla.com/docs/… · 'ondc:' = ONDC-FIS-Specifications release-FIS14-2.1.0 docs"),
    ('Known gaps', 'The POA docs give no field paths for the payment URL or the /select forms (xinput), no /cancel call, and only example values for scheme OPTION and IDCW_OPTION. Confirm these with Cybrilla.'),
    ('Regenerate', 'npm run refs:build, then npm run refs:workbook (in poa-app).'),
]
for i, (a, b) in enumerate(rows, 4):
    ws.cell(row=i, column=1, value=a).font = Font(name=F, size=10, bold=bool(a and b))
    c = ws.cell(row=i, column=2, value=b)
    c.font, c.alignment = BODY, WRAP
ws.column_dimensions['A'].width, ws.column_dimensions['B'].width = 30, 110

# API Dev Roadmap
ws = wb.create_sheet('API Dev Roadmap')
header(ws, 1, ['Seq', 'Phase', 'API / Component', 'Endpoint', 'Method', 'Purpose', 'Tables it fills', 'Depends On', 'Priority', 'Source (POA docs)'],
       [6, 7, 28, 38, 16, 60, 38, 11, 10, 48])
r = 2
for row in ROADMAP:
    if len(row) == 1:
        ws.merge_cells(start_row=r, start_column=1, end_row=r, end_column=10)
        put(ws, r, 1, row[0], PHASE, fill=PHASE_FILL)
    else:
        for col, v in enumerate(row[:-1], 1):
            put(ws, r, col, v)
        put(ws, r, 10, short(row[-1]), link=row[-1])
    r += 1

# Tables Index
ws = wb.create_sheet('Tables Index')
ws['A1'], ws['A1'].font = 'Database schema — Cybrilla POA (MongoDB collections shown as tables)', TITLE
ws['A2'], ws['A2'].font = 'Transactional tables. Reference/master tables are on the Master Data to Store sheet.', SUB
header(ws, 4, ['#', 'Table / Collection', 'Category', 'Key field(s)', 'Filled by (roadmap seq)', 'Fields', 'Description', 'Main source'],
       [5, 30, 14, 28, 20, 8, 70, 48])
for i, t in enumerate(TABLES, 1):
    r = 4 + i
    put(ws, r, 1, i)
    put(ws, r, 2, t['name'], link=f"#'{t['name']}'!A1")
    put(ws, r, 3, t['category'])
    put(ws, r, 4, t['key'])
    put(ws, r, 5, t['filled_by'])
    put(ws, r, 6, len(t['fields']))  # number of rows on the table's own sheet
    put(ws, r, 7, t['desc'])
    put(ws, r, 8, short(t['source']), link=t['source'])

# One sheet per table
for t in TABLES:
    ws = wb.create_sheet(t['name'])
    ws['A1'], ws['A1'].font = t['name'], TITLE
    ws['A2'], ws['A2'].font = t['desc'], SUB
    ws['A3'], ws['A3'].font = f"Category: {t['category']}    |    Key: {t['key']}    |    Filled by roadmap step(s): {t['filled_by']}", BODY
    c = ws['A4']
    c.value, c.hyperlink, c.font = f"Main source: {t['source']}", t['source'], LINK
    header(ws, 5, ['Field', 'Type', 'Req', 'Notes', 'POA field path', 'Source'], [30, 10, 16, 52, 46, 52])
    for j, (name, typ, req, notes, path, src) in enumerate(t['fields'], 6):
        ours = 'ours' in req
        fill = OURS_FILL if ours else None
        for col, v in enumerate([name, typ, req, notes, path], 1):
            put(ws, j, col, v, fill=fill)
        url = src or ('' if ours or not path else t['source'])
        put(ws, j, 6, short(url), link=url or None, fill=fill)
    back = ws.cell(row=1, column=6, value='← Tables Index')
    back.hyperlink, back.font = "#'Tables Index'!A1", LINK

# Master Data to Store
ws = wb.create_sheet('Master Data to Store')
ws['A1'], ws['A1'].font = 'Reference / master tables (database poa_references)', TITLE
ws['A2'], ws['A2'].font = 'Loaded by seed.mjs from data/*.json. Every row in MongoDB also carries its own source_url.', SUB
header(ws, 4, ['#', 'Table', 'Rows', 'Used for (field)', 'Used by endpoints', 'Complete?', 'Note', 'Source(s)'],
       [5, 28, 7, 40, 40, 10, 50, 60])
data = sorted((HERE / 'data').glob('ref_*.json'), key=lambda p: p.name)
masters = [json.loads(p.read_text()) for p in data]
order = [d['collection'] for d in masters]
for i, d in enumerate(masters, 1):
    r = 4 + i
    put(ws, r, 1, i)
    put(ws, r, 2, d['collection'])
    put(ws, r, 3, len(d['documents']))
    put(ws, r, 4, d['field'])
    put(ws, r, 5, ', '.join(d['endpoints']))
    put(ws, r, 6, 'Yes' if d.get('complete', True) else 'No')
    put(ws, r, 7, d.get('note') or '')
    srcs = d['source_urls']
    put(ws, r, 8, '\n'.join(short(u) for u in srcs), link=srcs[0])

# Source → Tables
ws = wb.create_sheet('Source → Tables')
ws['A1'], ws['A1'].font = 'Each docs page and the tables built from it', TITLE
ws['A2'], ws['A2'].font = 'Transactional tables (this workbook) and master tables (poa_references). A table built from several pages appears under each.', SUB
pages = {}
def add(url, table, kind):
    if not url:
        return
    page, _, anchor = url.partition('#')
    pages.setdefault(page, {}).setdefault((table, kind), set())
    if anchor:
        pages[page][(table, kind)].add('#' + anchor)
for t in TABLES:
    add(t['source'], t['name'], 'Transactional')
    for f in t['fields']:
        add(f[5], t['name'], 'Transactional')
for d in masters:
    for u in d['source_urls']:
        add(u, d['collection'], 'Master')
    for doc in d['documents']:
        add(doc.get('source_url'), d['collection'], 'Master')
for row in ROADMAP:
    if len(row) > 1:
        pages.setdefault(row[-1].partition('#')[0], {})
header(ws, 4, ['#', 'Source page', 'Table', 'Type', 'Sections used'], [5, 60, 32, 14, 60])
r = 5
for n, page in enumerate(sorted(pages, key=lambda p: (not p.startswith(P), p)), 1):
    entries = sorted(pages[page].items(), key=lambda e: (e[0][1] != 'Transactional', e[0][0])) or [(('(roadmap step only — no table)', ''), set())]
    for k, ((table, kind), anchors) in enumerate(entries):
        put(ws, r, 1, n if k == 0 else '')
        put(ws, r, 2, short(page) if k == 0 else '', link=page if k == 0 else None)
        put(ws, r, 3, table)
        put(ws, r, 4, kind)
        put(ws, r, 5, ', '.join(sorted(anchors)))
        r += 1

wb.save(OUT)
print(f'Wrote {OUT.name}: {len(ROADMAP) - 6} roadmap steps, {len(TABLES)} transactional tables, {len(masters)} master tables, {len(pages)} source pages')
