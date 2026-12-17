// GENERATED from the "JSON Request" examples in https://fintechprimitives.com/docs/api/cybrillapoa/ (10 Dec 2026).
// Top-level fields of each endpoint's example request. The console shows only these fields on Create / Modify / actions.
export const EXAMPLE_KEYS: Record<string, string[]> = {
 "Create a Partner": [
  "name",
  "license_code",
  "default_broker_codes",
  "location",
  "ref_no",
  "mobile",
  "email",
  "contact_person_name",
  "expiry_date",
  "euins"
 ],
 "Create an Investor Profile": [
  "type",
  "tax_status",
  "name",
  "date_of_birth",
  "gender",
  "occupation",
  "pan",
  "country_of_birth",
  "place_of_birth",
  "use_default_tax_residences",
  "first_tax_residency",
  "source_of_wealth",
  "income_slab",
  "pep_details",
  "ip_address"
 ],
 "Modify an Investor Profile": [
  "id",
  "income_slab"
 ],
 "Create a Bank Account": [
  "profile",
  "primary_account_holder_name",
  "account_number",
  "type",
  "ifsc_code",
  "sole_proprietorship"
 ],
 "Modify a Bank Account": [
  "id",
  "cancelled_cheque"
 ],
 "Create an Address": [
  "profile",
  "line1",
  "line2",
  "country",
  "postal_code",
  "nature"
 ],
 "Modify an Address": [
  "id",
  "line3"
 ],
 "Create a Phone Number": [
  "profile",
  "isd",
  "number"
 ],
 "Modify a Phone Number": [
  "id",
  "belongs_to"
 ],
 "Create an Email Address": [
  "profile",
  "email"
 ],
 "Modify an Email Address": [
  "id",
  "belongs_to"
 ],
 "Create a Related Party": [
  "profile",
  "name",
  "date_of_birth",
  "relationship"
 ],
 "Modify a Related Party": [
  "id",
  "pan",
  "email_address",
  "phone_number",
  "address"
 ],
 "Create an MF Investment Account": [
  "primary_investor",
  "holding_pattern"
 ],
 "Update an MF Investment Account": [
  "id",
  "folio_defaults"
 ],
 "Create a MF Purchase": [
  "mf_investment_account",
  "scheme",
  "folio_number",
  "amount",
  "user_ip",
  "server_ip",
  "source_ref_id",
  "euin",
  "gateway"
 ],
 "Create batch purchase orders": [
  "mf_purchases"
 ],
 "Create a MF Purchase Plan Installment": [
  "plan"
 ],
 "Update a MF Purchase": [
  "id",
  "state",
  "consent"
 ],
 "Update batch purchase orders": [
  "mf_purchases"
 ],
 "Create a MF Redemption": [
  "mf_investment_account",
  "folio_number",
  "amount",
  "scheme",
  "units",
  "user_ip",
  "server_ip",
  "source_ref_id",
  "euin"
 ],
 "Update a MF Redemption": [
  "id",
  "state",
  "consent"
 ],
 "Create a MF Switch": [
  "mf_investment_account",
  "folio_number",
  "amount",
  "switch_out_scheme",
  "switch_in_scheme",
  "units",
  "user_ip",
  "server_ip",
  "source_ref_id",
  "euin"
 ],
 "Create a MF Switch Plan Installment": [
  "plan"
 ],
 "Update a MF Switch": [
  "id",
  "state",
  "consent"
 ],
 "Create a purchase plan": [
  "mf_investment_account",
  "scheme",
  "frequency",
  "amount",
  "number_of_installments",
  "systematic",
  "payment_method",
  "payment_source",
  "auto_generate_installments",
  "initiated_by",
  "initiated_via",
  "gateway",
  "user_ip"
 ],
 "Create batch purchase plans (Early access)": [
  "mf_purchase_plans"
 ],
 "Update a purchase plan": [
  "id",
  "state",
  "consent"
 ],
 "Update batch purchase plans (Early access)": [
  "mf_purchase_plans"
 ],
 "Cancel a purchase plan": [
  "from",
  "to"
 ],
 "Create a redemption plan": [
  "mf_investment_account",
  "folio_number",
  "amount",
  "scheme",
  "frequency",
  "installment_day",
  "number_of_installments",
  "generate_first_installment_now",
  "auto_generate_installments",
  "activate_after",
  "initiated_by",
  "initiated_via",
  "user_ip",
  "server_ip",
  "source_ref_id",
  "euin",
  "consent"
 ],
 "Update a redemption plan": [
  "id",
  "state",
  "consent"
 ],
 "Create a switch plan": [
  "mf_investment_account",
  "folio_number",
  "amount",
  "switch_in_scheme",
  "switch_out_scheme",
  "frequency",
  "installment_day",
  "number_of_installments",
  "generate_first_installment_now",
  "auto_generate_installments",
  "activate_after",
  "initiated_by",
  "initiated_via",
  "user_ip",
  "server_ip",
  "source_ref_id",
  "euin",
  "consent"
 ],
 "Update a switch plan": [
  "id",
  "state",
  "consent"
 ],
 "Create a MF Settlement Detail": [
  "mf_purchase",
  "payment_type",
  "utr_number",
  "bank_account_number",
  "bank_ifsc",
  "beneficiary_account_number",
  "beneficiary_account_title",
  "beneficiary_bank_name",
  "settlement_processed_at"
 ],
 "Update a MF Settlement Detail": [
  "id",
  "utr_number",
  "settlement_processed_at"
 ],
 "Create a mandate (eNACH & UPI Autopay)": [
  "mandate_type",
  "bank_account_id",
  "mandate_limit",
  "provider_name"
 ],
 "Authorize a mandate (eNACH and UPI Autopay)": [
  "mandate_id",
  "payment_postback_url"
 ],
 "Create a payment": [
  "amc_order_ids",
  "bank_account_id",
  "method"
 ]
}
