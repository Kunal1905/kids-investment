// Friendly labels for FinPrim field names (the exact API name stays in the field's ⓘ tooltip).

const OVERRIDES: Record<string, string> = {
  _identity_proof: 'ID proof', _guardian_identity_proof: 'Guardian ID proof',
  aadhaar_number: 'Aadhaar (last 4 digits)', guardian_aadhaar_number: 'Guardian Aadhaar (last 4 digits)',
  passport_number: 'Passport number', guardian_passport_number: 'Guardian passport number',
  driving_licence_number: 'Driving licence number', guardian_driving_licence_number: 'Guardian driving licence number',
  guardian_pan: 'Guardian PAN', guardian_name: 'Guardian name', guardian_email_address: 'Guardian email address',
  guardian_phone_number: 'Guardian phone number', guardian_address: 'Guardian address',
  type: 'Type', pan: 'PAN', pan_number: 'PAN', isd: 'Country code', isd_code: 'Country code', number: 'Mobile number', mobile: 'Mobile number',
  ifsc_code: 'IFSC', bank_ifsc: 'IFSC', euin: 'EUIN', euins: 'EUINs', license_code: 'ARN / RIA code', ref_no: 'Reference number',
  ip_address: 'IP address', user_ip: 'Investor IP', server_ip: 'Server IP', line1: 'Address line 1', line2: 'Address line 2', line3: 'Address line 3',
  postal_code: 'Pincode', tax_status: 'Tax status', pep_details: 'Politically exposed', income_slab: 'Income', source_of_wealth: 'Source of wealth',
  use_default_tax_residences: 'India as tax residence', first_tax_residency: 'Tax residency 1', second_tax_residency: 'Tax residency 2',
  third_tax_residency: 'Tax residency 3', fourth_tax_residency: 'Tax residency 4', profile: 'Investor profile', primary_investor: 'Investor profile',
  investor: 'Investor profile', mf_investment_account: 'Investment account', mf_investment_account_id: 'Investment account',
  primary_account_holder_name: 'Account holder name', account_number: 'Account number', bank_account_id: 'Bank account (old id)',
  amc_order_ids: 'Order old ids', amc_order_id: 'Order old id', mandate_id: 'Mandate id', payment_id: 'Payment id', payment_source: 'Mandate id',
  payment_method: 'Payment method', payment_postback_url: 'Return URL after payment', provider_name: 'Provider', upi: 'UPI options',
  scheme: 'Scheme ISIN', isin: 'ISIN', switch_in_scheme: 'Switch into (ISIN)', switch_out_scheme: 'Switch out of (ISIN)', folio_number: 'Folio number',
  installment_day: 'Instalment day', number_of_installments: 'Number of instalments', generate_first_installment_now: 'First instalment today',
  auto_generate_installments: 'Auto-create instalments', systematic: 'Systematic (SIP)', mandate_limit: 'Mandate limit (₹)', mandate_type: 'Mandate type',
  valid_from: 'Valid from', valid_to: 'Valid to', default_broker_codes: 'Broker codes (CAMS / KFin)', contact_person_name: 'Contact person',
  expiry_date: 'Licence expiry', folio_defaults: 'Folio defaults', consent: 'Consent (OTP verified)', otp: 'OTP', scheduled_on: 'Scheduled on',
  source_ref_id: 'Your reference id', gateway: 'Gateway', belongs_to: 'Belongs to', relationship: 'Relationship',
  date_of_birth: 'Date of birth', guardian_date_of_birth: 'Guardian date of birth', country_of_birth: 'Country of birth', place_of_birth: 'Place of birth',
  holding_pattern: 'Holding pattern', nominations_info_visibility: 'Show nominees on statements', cancelled_cheque: 'Cancelled cheque (file id)',
  signature: 'Signature (file id)', utr_number: 'UTR', dp_id: 'DP id', client_id: 'Client id', taxid_type: 'Tax id type', taxid_number: 'Tax id number',
  initiated_by: 'Initiated by', initiated_via: 'Initiated via', redemption_mode: 'Redemption mode', id: 'Id', ids: 'Ids', url: 'URL',
  mf_purchases: 'Purchases (JSON list)', mf_purchase_plans: 'Plans (JSON list)', amount: 'Amount (₹)', units: 'Units', code: 'ARN / RIA code',
  status: 'Status', state: 'State', states: 'States', statuses: 'Statuses', types: 'Types', from: 'From', to: 'To',
}

const ACRONYMS: Record<string, string> = { pan: 'PAN', ifsc: 'IFSC', upi: 'UPI', isin: 'ISIN', utr: 'UTR', amc: 'AMC', mf: 'MF', id: 'id', ids: 'ids', ip: 'IP', otp: 'OTP', dp: 'DP' }

export function labelFor(name: string): string {
  if (OVERRIDES[name]) return OVERRIDES[name]
  const words = name.replace(/\[\]$/, '').split(/[_.]/).filter(Boolean).map((w) => ACRONYMS[w] ?? w)
  const nominee = /^nominee(\d)$/.exec(words[0] ?? '')
  if (nominee) words.splice(0, 1, 'Nominee', nominee[1])
  const s = words.join(' ')
  return s.charAt(0).toUpperCase() + s.slice(1)
}
