// GENERATED from https://fintechprimitives.com/docs/api/cybrillapoa/ (10 Dec 2026) by parsing each section's parameter tables.
// tables[0] = top-level request fields; later tables = attributes of the hash fields (consent, phone_number, address, …).
// Edit src/lib/fp/catalog.ts for overrides instead of this file.
export type FpField = { name: string; required: 'y' | 'n' | 'c' | 'm' | 'o'; type: string; enum?: string[]; help?: string }
export type FpSection = { method: string | null; path: string | null; anchor: string; tables: { caption: string; fields: FpField[] }[] }
export const SECTIONS: Record<string, FpSection> = {
 "Pincode": {
  "method": null,
  "path": null,
  "anchor": "pincode",
  "tables": []
 },
 "States": {
  "method": "GET",
  "path": "/api/onb/states",
  "anchor": "states",
  "tables": []
 },
 "Countries": {
  "method": "GET",
  "path": "/api/onb/countries",
  "anchor": "countries",
  "tables": []
 },
 "IFSC": {
  "method": "GET",
  "path": "/api/onb/ifsc_codes/{ifsc_code}",
  "anchor": "ifsc",
  "tables": []
 },
 "Fund Scheme - V2": {
  "method": "GET",
  "path": "/v2/mf_scheme_plans/:gateway/:isin?expand=mf_scheme,mf_fund",
  "anchor": "fund-scheme-v2",
  "tables": [
   {
    "caption": "Path Parameters:",
    "fields": [
     {
      "name": "gateway",
      "required": "y",
      "type": "string",
      "help": "The identifier for the order gateway. Example: cybrillapoa"
     },
     {
      "name": "isin",
      "required": "y",
      "type": "string",
      "help": "The ISIN code for the scheme plan. Example: INF789F1AF85"
     }
    ]
   },
   {
    "caption": "Query Parameters:",
    "fields": [
     {
      "name": "expand",
      "required": "y",
      "type": "string",
      "enum": [
       "mf_scheme",
       "mf_fund"
      ],
      "help": "Mandatory Supported values: mf_scheme , mf_fund"
     }
    ]
   }
  ]
 },
 "AMCs": {
  "method": "GET",
  "path": "/api/oms/amcs",
  "anchor": "amcs",
  "tables": []
 },
 "Create a Partner": {
  "method": "POST",
  "path": "/v2/partners",
  "anchor": "create-a-partner",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "name",
      "required": "n",
      "type": "string"
     },
     {
      "name": "license_code",
      "required": "y",
      "type": "string"
     },
     {
      "name": "default_broker_codes",
      "required": "y",
      "type": "hash",
      "help": "Supported keys cams and karvy . Use to populate sub-broker broker code. Once set, this cannot be modified"
     },
     {
      "name": "location",
      "required": "y",
      "type": "string"
     },
     {
      "name": "ref_no",
      "required": "n",
      "type": "string"
     },
     {
      "name": "mobile",
      "required": "n",
      "type": "string"
     },
     {
      "name": "email",
      "required": "n",
      "type": "string"
     },
     {
      "name": "contact_person_name",
      "required": "n",
      "type": "string"
     },
     {
      "name": "expiry_date",
      "required": "n",
      "type": "string"
     },
     {
      "name": "euins",
      "required": "c",
      "type": "string[]",
      "help": "List of EUINs for the partner. Mandatory when partner is an ARN holder"
     }
    ]
   }
  ]
 },
 "Fetch a Partner": {
  "method": "GET",
  "path": "/partners/:id",
  "anchor": "fetch-a-partner",
  "tables": [
   {
    "caption": "Query Parameters",
    "fields": [
     {
      "name": "id",
      "required": "y",
      "type": "string",
      "help": "id of the partner"
     }
    ]
   }
  ]
 },
 "Search a Partner": {
  "method": "GET",
  "path": "/partners",
  "anchor": "search-a-partner",
  "tables": [
   {
    "caption": "Query Parameters",
    "fields": [
     {
      "name": "code",
      "required": "y",
      "type": "string",
      "help": "Licence code of the partner Need some help? Contact our support team : fpsupport@cybrilla.com Files"
     }
    ]
   }
  ]
 },
 "Create a file": {
  "method": "POST",
  "path": "/files",
  "anchor": "create-a-file",
  "tables": []
 },
 "Fetch a file": {
  "method": "GET",
  "path": "/files/{id}",
  "anchor": "fetch-a-file",
  "tables": []
 },
 "List all files": {
  "method": "GET",
  "path": "/files",
  "anchor": "list-all-files",
  "tables": []
 },
 "Create an Investor Profile": {
  "method": "POST",
  "path": "/v2/investor_profiles",
  "anchor": "create-an-investor-profile",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "type",
      "required": "y",
      "type": "enum",
      "enum": [
       "individual"
      ],
      "help": "Allowed values are individual"
     },
     {
      "name": "tax_status",
      "required": "n",
      "type": "enum",
      "enum": [
       "resident_individual",
       "nri"
      ],
      "help": "If type = individual , then allowed values are resident_individual and nri Once set, this cannot be modified"
     },
     {
      "name": "name",
      "required": "n",
      "type": "string",
      "help": "This should not contain any special characters or numbers Max character length is 70"
     },
     {
      "name": "date_of_birth",
      "required": "n",
      "type": "string",
      "help": "This should be in the yyyy-mm-dd format Once set, this cannot be modified"
     },
     {
      "name": "gender",
      "required": "n",
      "type": "enum",
      "enum": [
       "male",
       "female",
       "transgender"
      ],
      "help": "Allowed values are male , female , transgender"
     },
     {
      "name": "occupation",
      "required": "n",
      "type": "enum",
      "enum": [
       "business",
       "professional",
       "retired",
       "house_wife",
       "student",
       "public_sector_service",
       "private_sector_service",
       "government_service",
       "others",
       "agriculture",
       "doctor",
       "forex_dealer",
       "service"
      ],
      "help": "Allowed values are business , professional , retired , house_wife , student , public_sector_service , private_sector_service , government_service , others , agriculture , doctor , "
     },
     {
      "name": "pan",
      "required": "n",
      "type": "string",
      "help": "If type = individual , then the 4th character should always be p To set a PAN, tax_status should be present"
     },
     {
      "name": "guardian_name",
      "required": "n",
      "type": "string",
      "help": "This should not contain any special characters or numbers Can be entered only if the investor's age < 18 Max character length is 80"
     },
     {
      "name": "guardian_date_of_birth",
      "required": "n",
      "type": "string",
      "help": "Can be entered only if guardian_name is present"
     },
     {
      "name": "guardian_pan",
      "required": "n",
      "type": "string",
      "help": "Can be entered only if guardian_name is present"
     },
     {
      "name": "signature",
      "required": "n",
      "type": "string",
      "help": "Not applicable if the order processing gateway is rta"
     },
     {
      "name": "country_of_birth",
      "required": "n",
      "type": "string",
      "help": "ANSI code of the birth country Once set, this cannot be modified"
     },
     {
      "name": "place_of_birth",
      "required": "n",
      "type": "string",
      "help": "If country_of_birth = IN , then by default IN would be passed if no other value is given. This would be a mandatory requirement if country_of_birth != IN . Max character length is "
     },
     {
      "name": "use_default_tax_residences",
      "required": "n",
      "type": "boolean",
      "help": "true - First tax residency [ first_tax_residency ] will be India and the Identification type will be PAN provided that PAN is not empty. Other tax residences will be empty. false -"
     },
     {
      "name": "first_tax_residency",
      "required": "n",
      "type": "hash",
      "help": "Details of the investor's first tax residency"
     },
     {
      "name": "second_tax_residency",
      "required": "n",
      "type": "hash",
      "help": "Details of the investor's second tax residency"
     },
     {
      "name": "third_tax_residency",
      "required": "n",
      "type": "hash",
      "help": "Details of the investor's third tax residency"
     },
     {
      "name": "fourth_tax_residency",
      "required": "n",
      "type": "hash",
      "help": "Details of the investor's fourth tax residency"
     },
     {
      "name": "source_of_wealth",
      "required": "n",
      "type": "enum",
      "enum": [
       "salary",
       "business",
       "gift",
       "ancestral_property",
       "rental_income",
       "prize_money",
       "royalty",
       "others"
      ],
      "help": "Allowed values are - salary , business , gift , ancestral_property , rental_income , prize_money , royalty , others NOTE: If tax_status = resident_minor or tax_status = non_residen"
     },
     {
      "name": "income_slab",
      "required": "n",
      "type": "enum",
      "enum": [
       "upto_1lakh",
       "above_1lakh_upto_5lakh",
       "above_5lakh_upto_10lakh",
       "above_10lakh_upto_25lakh",
       "above_25lakh_upto_1cr",
       "above_1cr"
      ],
      "help": "Investor's income slab. Allowed values are - upto_1lakh , above_1lakh_upto_5lakh , above_5lakh_upto_10lakh , above_10lakh_upto_25lakh , above_25lakh_upto_1cr , above_1cr"
     },
     {
      "name": "pep_details",
      "required": "n",
      "type": "enum",
      "enum": [
       "pep_exposed",
       "pep_related",
       "not_applicable"
      ],
      "help": "To determine if the investor is politically exposed or related to a politically exposed person. Allowed values are - pep_exposed , pep_related , not_applicable"
     },
     {
      "name": "ip_address",
      "required": "n",
      "type": "string",
      "help": "Provide IP address of the server through which the request to create this investor profile was made Tax residency hash attributes This hash will contain the details of an investor'"
     }
    ]
   },
   {
    "caption": "This hash will contain the details of an investor's tax residency. An investor c",
    "fields": [
     {
      "name": "country",
      "required": "y",
      "type": "string",
      "help": "ANSI code of the tax residency country"
     },
     {
      "name": "taxid_type",
      "required": "y",
      "type": "enum",
      "enum": [
       "passport",
       "election_id",
       "pan",
       "id_card",
       "driving_license",
       "aadhaar_letter",
       "nrega_job_card",
       "others",
       "not_categorized",
       "tin"
      ],
      "help": "Tax Identification type. If country is IN , then allowed values are - passport , election_id , pan , id_card , driving_license , aadhaar_letter , nrega_job_card , others , not_cate"
     },
     {
      "name": "taxid_number",
      "required": "y",
      "type": "string",
      "help": "Tax Identification number issued against ID mentioned in taxid_type NOTE: use_default_tax_residences is only an input parameter and not a part of the investor_profile object A note"
     }
    ]
   }
  ]
 },
 "Modify an Investor Profile": {
  "method": "PATCH",
  "path": "/v2/investor_profiles",
  "anchor": "modify-an-investor-profile",
  "tables": [
   {
    "caption": "Body parameters",
    "fields": [
     {
      "name": "id",
      "required": "y",
      "type": "string",
      "help": "ID of an investor_profile object Other input parameters and response are same as Create an Investor Profile API NOTE: You cannot modify the attribute type that is present in the in"
     }
    ]
   }
  ]
 },
 "Fetch an Investor Profile": {
  "method": "GET",
  "path": "/v2/investor_profiles/:id",
  "anchor": "fetch-an-investor-profile",
  "tables": [
   {
    "caption": "Query parameters",
    "fields": [
     {
      "name": "id",
      "required": "y",
      "type": "string",
      "help": "ID of an investor profile"
     }
    ]
   }
  ]
 },
 "List all Investor Profiles": {
  "method": "GET",
  "path": "/v2/investor_profiles",
  "anchor": "list-all-investor-profiles",
  "tables": [
   {
    "caption": "Query parameters",
    "fields": [
     {
      "name": "pan",
      "required": "n",
      "type": "string",
      "help": "pan stored in the investor profile"
     },
     {
      "name": "type",
      "required": "n",
      "type": "string",
      "help": "Type of the investor profile. It can be individual NOTE: Either pan or type should be given as an input to retrieve a list of investor profiles. Bank Accounts Endpoints:"
     }
    ]
   }
  ]
 },
 "Create a Bank Account": {
  "method": "POST",
  "path": "/v2/bank_accounts",
  "anchor": "create-a-bank-account",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "profile",
      "required": "y",
      "type": "string",
      "help": "ID of the Investor profile to which this bank account belongs to. Once set, this cannot be modified."
     },
     {
      "name": "account_number",
      "required": "y",
      "type": "string",
      "help": "Bank account number This should only contain integer Min and Max character length is 9 and 18 Once set, this cannot be modified."
     },
     {
      "name": "primary_account_holder_name",
      "required": "y",
      "type": "string",
      "help": "Primary account holder name Once set, this cannot be modified."
     },
     {
      "name": "type",
      "required": "y",
      "type": "string",
      "enum": [
       "savings",
       "current",
       "nre",
       "nro"
      ],
      "help": "Allowed values are - savings , current , nre , nro Once set, this cannot be modified."
     },
     {
      "name": "ifsc_code",
      "required": "y",
      "type": "string",
      "help": "IFSC code of the branch in which this bank account is present. Once set, this cannot be modified."
     },
     {
      "name": "cancelled_cheque",
      "required": "n",
      "type": "string",
      "help": "File ID of the cancelled cheque"
     },
     {
      "name": "sole_proprietorship",
      "required": "n",
      "type": "string",
      "help": "ID of a sole_proprietorship object"
     }
    ]
   }
  ]
 },
 "Modify a Bank Account": {
  "method": "PATCH",
  "path": "/v2/bank_accounts",
  "anchor": "modify-a-bank-account",
  "tables": [
   {
    "caption": "Body parameters",
    "fields": [
     {
      "name": "id",
      "required": "y",
      "type": "string",
      "help": "ID of a bank_account object"
     },
     {
      "name": "cancelled_cheque",
      "required": "y",
      "type": "string",
      "help": "File ID of the cancelled cheque NOTE: For a given bank_account object, at any given time you cannot modify any other attributes other than cancelled_cheque"
     }
    ]
   }
  ]
 },
 "Fetch a Bank Account": {
  "method": "GET",
  "path": "/v2/bank_accounts/:id",
  "anchor": "fetch-a-bank-account",
  "tables": [
   {
    "caption": "Query parameters",
    "fields": [
     {
      "name": "id",
      "required": "y",
      "type": "string",
      "help": "ID of a bank_account object"
     }
    ]
   }
  ]
 },
 "List all Bank Accounts": {
  "method": "GET",
  "path": "/v2/bank_accounts",
  "anchor": "list-all-bank-accounts",
  "tables": [
   {
    "caption": "Query parameters",
    "fields": [
     {
      "name": "profile",
      "required": "y",
      "type": "string",
      "help": "id of an investor profile Addresses Endpoints:"
     }
    ]
   }
  ]
 },
 "Create an Address": {
  "method": "POST",
  "path": "/v2/addresses",
  "anchor": "create-an-address",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "profile",
      "required": "y",
      "type": "string",
      "help": "ID of the Investor profile to which this address belongs to. Once set, this cannot be modified."
     },
     {
      "name": "line1",
      "required": "y",
      "type": "string",
      "help": "Address line 1 Once set, this cannot be modified."
     },
     {
      "name": "line2",
      "required": "n",
      "type": "string",
      "help": "Address line 2 Once set, this cannot be modified."
     },
     {
      "name": "line3",
      "required": "n",
      "type": "string",
      "help": "Address line 3 Once set, this cannot be modified."
     },
     {
      "name": "city",
      "required": "n",
      "type": "string",
      "help": "City Once set, this cannot be modified."
     },
     {
      "name": "state",
      "required": "n",
      "type": "string",
      "help": "State Once set, this cannot be modified."
     },
     {
      "name": "postal_code",
      "required": "y",
      "type": "string"
     }
    ]
   }
  ]
 },
 "Modify an Address": {
  "method": "PATCH",
  "path": "/v2/addresses",
  "anchor": "modify-an-address",
  "tables": [
   {
    "caption": "Body parameters",
    "fields": [
     {
      "name": "id",
      "required": "y",
      "type": "string",
      "help": "ID of an address object Other input parameters are same as Create an Address API"
     }
    ]
   }
  ]
 },
 "Fetch an Address": {
  "method": "GET",
  "path": "/v2/addresses/:id",
  "anchor": "fetch-an-address",
  "tables": [
   {
    "caption": "Query parameters",
    "fields": [
     {
      "name": "id",
      "required": "y",
      "type": "string",
      "help": "ID of an address object"
     }
    ]
   }
  ]
 },
 "List all Addresses": {
  "method": "GET",
  "path": "/v2/addresses",
  "anchor": "list-all-addresses",
  "tables": [
   {
    "caption": "Query parameters",
    "fields": [
     {
      "name": "profile",
      "required": "y",
      "type": "string",
      "help": "id of an investor profile Phone Numbers Endpoints:"
     }
    ]
   }
  ]
 },
 "Create a Phone Number": {
  "method": "POST",
  "path": "/v2/phone_numbers",
  "anchor": "create-a-phone-number",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "profile",
      "required": "y",
      "type": "string",
      "help": "ID of the Investor profile to which this phone number is linked to. Once set, this cannot be modified."
     },
     {
      "name": "isd",
      "required": "y",
      "type": "string",
      "help": "ISD code of the phone number. Only integers are allowed, also + can be added at the start. Max character length is 4 including + Once set, this cannot be modified."
     },
     {
      "name": "number",
      "required": "y",
      "type": "string",
      "help": "Phone number Only integers and - are allowed Min and Max character length is 7 and 20 Once set, this cannot be modified."
     },
     {
      "name": "belongs_to",
      "required": "n",
      "type": "enum",
      "enum": [
       "self",
       "spouse",
       "dependent_children",
       "dependent_siblings",
       "dependent_parents",
       "guardian",
       "pms",
       "custodian",
       "poa"
      ],
      "help": "Indicates to whom this phone number belongs to. Once set, this cannot be modified. Allowed values are self , spouse , dependent_children , dependent_siblings , dependent_parents , "
     }
    ]
   }
  ]
 },
 "Modify a Phone Number": {
  "method": "PATCH",
  "path": "/v2/phone_numbers",
  "anchor": "modify-a-phone-number",
  "tables": [
   {
    "caption": "Body parameters",
    "fields": [
     {
      "name": "id",
      "required": "y",
      "type": "string",
      "help": "ID of a phone_number object"
     },
     {
      "name": "belongs_to",
      "required": "y",
      "type": "string",
      "enum": [
       "self",
       "spouse",
       "dependent_children",
       "dependent_siblings",
       "dependent_parents",
       "guardian",
       "pms",
       "custodian",
       "poa"
      ],
      "help": "Indicates to whom this phone number belongs to. Once set, this cannot be modified. Allowed values are self , spouse , dependent_children , dependent_siblings , dependent_parents , "
     }
    ]
   }
  ]
 },
 "Fetch a Phone Number": {
  "method": "GET",
  "path": "/v2/phone_numbers/:id",
  "anchor": "fetch-a-phone-number",
  "tables": [
   {
    "caption": "Query parameters",
    "fields": [
     {
      "name": "id",
      "required": "y",
      "type": "string",
      "help": "ID of a phone_number object"
     }
    ]
   }
  ]
 },
 "List all Phone Numbers": {
  "method": "GET",
  "path": "/v2/phone_numbers",
  "anchor": "list-all-phone-numbers",
  "tables": [
   {
    "caption": "Query parameters",
    "fields": [
     {
      "name": "profile",
      "required": "y",
      "type": "string",
      "help": "id of an investor profile Email Addresses Endpoints:"
     }
    ]
   }
  ]
 },
 "Create an Email Address": {
  "method": "POST",
  "path": "/v2/email_addresses",
  "anchor": "create-an-email-address",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "profile",
      "required": "y",
      "type": "string",
      "help": "ID of the Investor profile to which this email address is linked to. Once set, this cannot be modified."
     },
     {
      "name": "email",
      "required": "y",
      "type": "string",
      "help": "Email address Once set, this cannot be modified."
     },
     {
      "name": "belongs_to",
      "required": "n",
      "type": "enum",
      "enum": [
       "self",
       "spouse",
       "dependent_children",
       "dependent_siblings",
       "dependent_parents",
       "guardian",
       "pms",
       "custodian",
       "poa"
      ],
      "help": "Indicates to whom this email address belongs to. Once set, this cannot be modified. Allowed values are self , spouse , dependent_children , dependent_siblings , dependent_parents ,"
     }
    ]
   }
  ]
 },
 "Modify an Email Address": {
  "method": "PATCH",
  "path": "/v2/email_addresses",
  "anchor": "modify-an-email-address",
  "tables": [
   {
    "caption": "Body parameters",
    "fields": [
     {
      "name": "id",
      "required": "y",
      "type": "string",
      "help": "ID of an email_address object"
     },
     {
      "name": "belongs_to",
      "required": "y",
      "type": "string",
      "enum": [
       "self",
       "spouse",
       "dependent_children",
       "dependent_siblings",
       "dependent_parents",
       "guardian",
       "pms",
       "custodian",
       "poa"
      ],
      "help": "Indicates to whom this email address belongs to. Once set, this cannot be modified. Allowed values are self , spouse , dependent_children , dependent_siblings , dependent_parents ,"
     }
    ]
   }
  ]
 },
 "Fetch an Email Address": {
  "method": "GET",
  "path": "/v2/email_addresses/:id",
  "anchor": "fetch-an-email-address",
  "tables": [
   {
    "caption": "Query parameters",
    "fields": [
     {
      "name": "id",
      "required": "y",
      "type": "string",
      "help": "ID of an email_address object"
     }
    ]
   }
  ]
 },
 "List all Email Addresses": {
  "method": "GET",
  "path": "/v2/email_addresses",
  "anchor": "list-all-email-addresses",
  "tables": [
   {
    "caption": "Query parameters",
    "fields": [
     {
      "name": "profile",
      "required": "y",
      "type": "string",
      "help": "id of an investor profile Related Parties Endpoints:"
     }
    ]
   }
  ]
 },
 "Create a Related Party": {
  "method": "POST",
  "path": "/v2/related_parties",
  "anchor": "create-a-related-party",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "profile",
      "required": "y",
      "type": "string",
      "help": "ID of the Investor profile to which this party is related to. Once set, this cannot be modified."
     },
     {
      "name": "name",
      "required": "y",
      "type": "string",
      "help": "Name of the related party. This should not contain any special characters or numbers. Max character length is 40 Once set, this cannot be modified."
     },
     {
      "name": "relationship",
      "required": "y",
      "type": "enum",
      "enum": [
       "father",
       "mother",
       "court_appointed_legal_guardian",
       "aunt",
       "brother_in_law",
       "brother",
       "daughter",
       "daughter_in_law",
       "father_in_law",
       "grand_daughter",
       "grand_father",
       "grand_mother",
       "grand_son",
       "mother_in_law",
       "nephew",
       "niece",
       "sister",
       "sister_in_law",
       "son",
       "son_in_law",
       "spouse",
       "uncle",
       "others"
      ],
      "help": "Relation of this party with the investor. Allowed values are father , mother , court_appointed_legal_guardian , aunt , brother_in_law , brother , daughter , daughter_in_law , fathe"
     },
     {
      "name": "date_of_birth",
      "required": "n",
      "type": "date",
      "help": "Date of birth of the related party. This should be given in the format yyyy-mm-dd Once set, this cannot be modified."
     },
     {
      "name": "pan",
      "required": "n",
      "type": "string",
      "help": "PAN of the related party. Can be given only if related party age > 18 years Once set, this cannot be modified."
     },
     {
      "name": "guardian_name",
      "required": "n",
      "type": "string",
      "help": "Name of the related party's guardian. Can be given only if related party age < 18 years. This should not contain any special characters or numbers. Max character length is 35 Once "
     },
     {
      "name": "guardian_pan",
      "required": "n",
      "type": "string",
      "help": "PAN of the Guardian. Can be given only if related party age < 18 years. Once set, this cannot be modified."
     },
     {
      "name": "aadhaar_number",
      "required": "n",
      "type": "string",
      "help": "Last 4 digits of related party's Aadhaar number. Can be given only if relatedparty age > 18 years Once set, this cannot be modified."
     },
     {
      "name": "passport_number",
      "required": "n",
      "type": "string",
      "help": "Passport number of the related party. Can be given only if related party age > 18 years Once set, this cannot be modified."
     },
     {
      "name": "driving_licence_number",
      "required": "n",
      "type": "string",
      "help": "Driving Licence number of the related party. Can be given only if related party age > 18 years Once set, this cannot be modified."
     },
     {
      "name": "email_address",
      "required": "n",
      "type": "string",
      "help": "Email address of the related party. Can be given only if related party age > 18 years Once set, this cannot be modified."
     },
     {
      "name": "phone_number",
      "required": "n",
      "type": "hash",
      "help": "Phone number of the related party. Can be given only if related party age > 18 years Once set, this cannot be modified."
     },
     {
      "name": "address",
      "required": "n",
      "type": "hash",
      "help": "Address of the related party. Can be given only if related party age > 18 years Once set, this cannot be modified."
     },
     {
      "name": "guardian_aadhaar_number",
      "required": "n",
      "type": "string",
      "help": "Last 4 digits of guardian's Aadhaar number. Can be given only if related party age < 18 years. Once set, this cannot be modified."
     },
     {
      "name": "guardian_passport_number",
      "required": "n",
      "type": "string",
      "help": "Passport number of the Guardian. Can be given only if related party age < 18 years. Once set, this cannot be modified."
     },
     {
      "name": "guardian_driving_licence_number",
      "required": "n",
      "type": "string",
      "help": "Driving Licence number of the Guardian. Can be given only if related party age < 18 years. Once set, this cannot be modified."
     },
     {
      "name": "guardian_email_address",
      "required": "n",
      "type": "string",
      "help": "Email address of the Guardian. Can be given only if related party age < 18 years. Once set, this cannot be modified."
     },
     {
      "name": "guardian_phone_number",
      "required": "n",
      "type": "hash",
      "help": "Phone number of the Guardian. Can be given only if related party age < 18 years. Once set, this cannot be modified."
     },
     {
      "name": "guardian_address",
      "required": "n",
      "type": "hash",
      "help": "Address of the Guardian. Can be given only if related party age < 18 years. Once set, this cannot be modified. Phone Number / Guardian Phone Number hash attributes"
     }
    ]
   },
   {
    "caption": "Phone Number / Guardian Phone Number hash attributes",
    "fields": [
     {
      "name": "isd",
      "required": "y",
      "type": "string",
      "help": "ISD code of the phone number. Only integers are allowed, also + can be added at the start"
     },
     {
      "name": "number",
      "required": "y",
      "type": "string",
      "help": "Phone number. Only integers and - are allowed Address / Guardian Address hash attributes"
     }
    ]
   },
   {
    "caption": "Address / Guardian Address hash attributes",
    "fields": [
     {
      "name": "line1",
      "required": "y",
      "type": "string",
      "help": "Address line 1. Mandatory"
     },
     {
      "name": "line2",
      "required": "n",
      "type": "string",
      "help": "Address line 2"
     },
     {
      "name": "line3",
      "required": "n",
      "type": "string",
      "help": "Address line 3"
     },
     {
      "name": "city",
      "required": "n",
      "type": "string",
      "help": "City"
     },
     {
      "name": "state",
      "required": "n",
      "type": "string",
      "help": "State"
     },
     {
      "name": "postal_code",
      "required": "y",
      "type": "string",
      "help": "Pincode. Mandatory"
     },
     {
      "name": "country",
      "required": "y",
      "type": "string",
      "help": "Country ANSI Code. Mandatory NOTE: Any one among the supported identity proofs should be collected for a related party (or guardian in case of minor related party) before attemptin"
     }
    ]
   }
  ]
 },
 "Modify a Related Party": {
  "method": "PATCH",
  "path": "/v2/related_parties",
  "anchor": "modify-a-related-party",
  "tables": [
   {
    "caption": "Body parameters",
    "fields": [
     {
      "name": "id",
      "required": "y",
      "type": "string",
      "help": "ID of a related_party object Other input parameters and the response are same as Create a Related Party API"
     }
    ]
   }
  ]
 },
 "Fetch a Related Party": {
  "method": "GET",
  "path": "/v2/related_parties/:id",
  "anchor": "fetch-a-related-party",
  "tables": [
   {
    "caption": "Query parameters",
    "fields": [
     {
      "name": "id",
      "required": "y",
      "type": "string",
      "help": "ID of a related_party object"
     }
    ]
   }
  ]
 },
 "List all Related Parties": {
  "method": "GET",
  "path": "/v2/related_parties",
  "anchor": "list-all-related-parties",
  "tables": [
   {
    "caption": "Query parameters",
    "fields": [
     {
      "name": "profile",
      "required": "y",
      "type": "string",
      "help": "id of an investor profile MF Investment Accounts You need to create an investment account for your investors before you can start accepting orders. Any orders placed via an investm"
     }
    ]
   }
  ]
 },
 "Create an MF Investment Account": {
  "method": "POST",
  "path": "/v2/mf_investment_accounts",
  "anchor": "create-an-mf-investment-account",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "primary_investor",
      "required": "y",
      "type": "string",
      "help": "Investor profile ID of the first holder."
     },
     {
      "name": "holding_pattern",
      "required": "n",
      "type": "string",
      "enum": [
       "single"
      ],
      "help": "Provide holding pattern for the investment account. Default value = single Supported values: single"
     },
     {
      "name": "folio_defaults",
      "required": "n",
      "type": "hash",
      "help": "This hash contains the transaction data preferences that can be set. This can be set only if primary_investor is given Folio Defaults hash"
     }
    ]
   },
   {
    "caption": "Folio Defaults hash",
    "fields": [
     {
      "name": "communication_email_address",
      "required": "n",
      "type": "string",
      "help": "email_address object ID that contains a valid email address to which all the communications would be sent to."
     },
     {
      "name": "communication_mobile_number",
      "required": "n",
      "type": "string",
      "help": "phone_number object ID that contains a valid mobile number to which all the communications would be sent to."
     },
     {
      "name": "communication_address",
      "required": "n",
      "type": "string",
      "help": "address object ID that contains a valid address to which all the communications would be sent to."
     },
     {
      "name": "overseas_communication_address",
      "required": "n",
      "type": "string",
      "help": "address object ID that contains a valid overseas communication address if any present"
     },
     {
      "name": "payout_bank_account",
      "required": "n",
      "type": "string",
      "help": "bank_account object ID that contains a valid bank account to which payouts will be made"
     },
     {
      "name": "nominee1",
      "required": "n",
      "type": "string",
      "help": "related_party object ID that contains nominee information"
     },
     {
      "name": "nominee1_allocation_percentage",
      "required": "n",
      "type": "numeric",
      "help": "Allocation percentage for Nominee 1"
     },
     {
      "name": "nominee2",
      "required": "n",
      "type": "string",
      "help": "related_party object ID that contains nominee information"
     },
     {
      "name": "nominee2_allocation_percentage",
      "required": "n",
      "type": "numeric",
      "help": "Allocation percentage for Nominee 2"
     },
     {
      "name": "nominee3",
      "required": "n",
      "type": "string",
      "help": "related_party object ID that contains nominee information"
     },
     {
      "name": "nominee3_allocation_percentage",
      "required": "n",
      "type": "numeric",
      "help": "Allocation percentage for Nominee 3"
     },
     {
      "name": "demat_account",
      "required": "n",
      "type": "string",
      "help": "demat_account object ID that contains the demat account details of the investor. If this attribute has demat_account object ID, then any new folio and respective orders using the i"
     },
     {
      "name": "nominee1_identity_proof_type",
      "required": "n",
      "type": "enum",
      "enum": [
       "pan",
       "aadhaar",
       "driving_licence",
       "passport"
      ],
      "help": "Mandatory if the nominee is not a minor. Allowed values are pan / aadhaar / driving_licence / passport . The respective proof number should be specified in the mentioned related_pa"
     },
     {
      "name": "nominee1_guardian_identity_proof_type",
      "required": "n",
      "type": "enum",
      "enum": [
       "pan",
       "aadhaar",
       "driving_licence",
       "passport"
      ],
      "help": "Mandatory if the nominee is a minor. Supported values are pan / aadhaar / driving_licence / passport . The respective proof number should be specified in the mentioned related_part"
     },
     {
      "name": "nominee2_identity_proof_type",
      "required": "n",
      "type": "enum",
      "enum": [
       "pan",
       "aadhaar",
       "driving_licence",
       "passport"
      ],
      "help": "Mandatory if the nominee is not a minor. Allowed values are pan / aadhaar / driving_licence / passport . The respective proof number should be specified in the mentioned related_pa"
     },
     {
      "name": "nominee2_guardian_identity_proof_type",
      "required": "n",
      "type": "enum",
      "enum": [
       "pan",
       "aadhaar",
       "driving_licence",
       "passport"
      ],
      "help": "Mandatory if the nominee is a minor. Supported values are pan / aadhaar / driving_licence / passport . The respective proof number should be specified in the mentioned related_part"
     },
     {
      "name": "nominee3_identity_proof_type",
      "required": "n",
      "type": "enum",
      "enum": [
       "pan",
       "aadhaar",
       "driving_licence",
       "passport"
      ],
      "help": "Mandatory if the nominee is not a minor. Allowed values are pan / aadhaar / driving_licence / passport . The respective proof number should be specified in the mentioned related_pa"
     },
     {
      "name": "nominee3_guardian_identity_proof_type",
      "required": "n",
      "type": "enum",
      "enum": [
       "pan",
       "aadhaar",
       "driving_licence",
       "passport"
      ],
      "help": "Mandatory if the nominee is a minor. Supported values are pan / aadhaar / driving_licence / passport . The respective proof number should be specified in the mentioned related_part"
     },
     {
      "name": "nominations_info_visibility",
      "required": "n",
      "type": "enum",
      "enum": [
       "show_all_nominee_names",
       "show_nomination_status"
      ],
      "help": "Declaration on whether the investor wants to display nomination status or all nominees' names on the statement of accounts. Allowed values are - show_all_nominee_names , show_nomin"
     }
    ]
   }
  ]
 },
 "Update an MF Investment Account": {
  "method": "PATCH",
  "path": "/v2/mf_investment_accounts",
  "anchor": "update-an-mf-investment-account",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "id",
      "required": "y",
      "type": "string",
      "help": "ID of the investment account."
     },
     {
      "name": "primary_investor",
      "required": "n",
      "type": "string",
      "help": "Provide Investor Profile ID of the first holder. The PAN of the investor should match with the primary_investor_pan of the investment account. Once a value is set, this cannot be m"
     },
     {
      "name": "folio_defaults",
      "required": "n",
      "type": "hash",
      "help": "This hash contains the transaction data preferences that can be set. This can be given only if primary_investor is being set or it already has a Investor Profile ID set. You cannot"
     }
    ]
   },
   {
    "caption": "Folio Defaults hash",
    "fields": [
     {
      "name": "communication_email_address",
      "required": "n",
      "type": "string",
      "help": "email_address object ID that contains a valid email address to which all the communications would be sent to."
     },
     {
      "name": "communication_mobile_number",
      "required": "n",
      "type": "string",
      "help": "phone_number object ID that contains a valid mobile number to which all the communications would be sent to."
     },
     {
      "name": "communication_address",
      "required": "n",
      "type": "string",
      "help": "address object ID that contains a valid address to which all the communications would be sent to."
     },
     {
      "name": "overseas_communication_address",
      "required": "n",
      "type": "string",
      "help": "address object ID that contains a valid overseas communication address if any present"
     },
     {
      "name": "payout_bank_account",
      "required": "n",
      "type": "string",
      "help": "bank_account object ID that contains a valid bank account to which payouts will be made"
     },
     {
      "name": "nominee1",
      "required": "n",
      "type": "string",
      "help": "related_party object ID that contains nominee information"
     },
     {
      "name": "nominee1_allocation_percentage",
      "required": "n",
      "type": "numeric",
      "help": "Allocation percentage for Nominee 1"
     },
     {
      "name": "nominee2",
      "required": "n",
      "type": "string",
      "help": "related_party object ID that contains nominee information"
     },
     {
      "name": "nominee2_allocation_percentage",
      "required": "n",
      "type": "numeric",
      "help": "Allocation percentage for Nominee 2"
     },
     {
      "name": "nominee3",
      "required": "n",
      "type": "string",
      "help": "related_party object ID that contains nominee information"
     },
     {
      "name": "nominee3_allocation_percentage",
      "required": "n",
      "type": "numeric",
      "help": "Allocation percentage for Nominee 3"
     },
     {
      "name": "demat_account",
      "required": "n",
      "type": "string",
      "help": "demat_account object ID that contains the demat account details of the investor. If this attribute has demat_account object ID, then any new folio and respective orders using the i"
     },
     {
      "name": "nominee1_identity_proof_type",
      "required": "n",
      "type": "enum",
      "enum": [
       "pan",
       "aadhaar",
       "driving_licence",
       "passport"
      ],
      "help": "Mandatory if the nominee is not a minor. Allowed values are pan / aadhaar / driving_licence / passport . The respective proof number should be specified in the mentioned related_pa"
     },
     {
      "name": "nominee1_guardian_identity_proof_type",
      "required": "n",
      "type": "enum",
      "enum": [
       "pan",
       "aadhaar",
       "driving_licence",
       "passport"
      ],
      "help": "Mandatory if the nominee is a minor. Supported values are pan / aadhaar / driving_licence / passport . The respective proof number should be specified in the mentioned related_part"
     },
     {
      "name": "nominee2_identity_proof_type",
      "required": "n",
      "type": "enum",
      "enum": [
       "pan",
       "aadhaar",
       "driving_licence",
       "passport"
      ],
      "help": "Mandatory if the nominee is not a minor. Allowed values are pan / aadhaar / driving_licence / passport . The respective proof number should be specified in the mentioned related_pa"
     },
     {
      "name": "nominee2_guardian_identity_proof_type",
      "required": "n",
      "type": "enum",
      "enum": [
       "pan",
       "aadhaar",
       "driving_licence",
       "passport"
      ],
      "help": "Mandatory if the nominee is a minor. Supported values are pan / aadhaar / driving_licence / passport . The respective proof number should be specified in the mentioned related_part"
     },
     {
      "name": "nominee3_identity_proof_type",
      "required": "n",
      "type": "enum",
      "enum": [
       "pan",
       "aadhaar",
       "driving_licence",
       "passport"
      ],
      "help": "Mandatory if the nominee is not a minor. Allowed values are pan / aadhaar / driving_licence / passport . The respective proof number should be specified in the mentioned related_pa"
     },
     {
      "name": "nominee3_guardian_identity_proof_type",
      "required": "n",
      "type": "enum",
      "enum": [
       "pan",
       "aadhaar",
       "driving_licence",
       "passport"
      ],
      "help": "Mandatory if the nominee is a minor. Supported values are pan / aadhaar / driving_licence / passport . The respective proof number should be specified in the mentioned related_part"
     },
     {
      "name": "nominations_info_visibility",
      "required": "n",
      "type": "enum",
      "enum": [
       "show_all_nominee_names",
       "show_nomination_status"
      ],
      "help": "Declaration on whether the investor wants to display nomination status or all nominees' names on the statement of accounts. Allowed values are - show_all_nominee_names , show_nomin"
     }
    ]
   }
  ]
 },
 "Fetch an MF Investment Account": {
  "method": "GET",
  "path": "/v2/mf_investment_accounts/:id",
  "anchor": "fetch-an-mf-investment-account",
  "tables": [
   {
    "caption": "Query Parameters",
    "fields": [
     {
      "name": "mf_investment_account_id",
      "required": "y",
      "type": "string",
      "help": "V2 or V1 id of the investment account"
     }
    ]
   }
  ]
 },
 "List all MF Investment Accounts": {
  "method": "GET",
  "path": "/v2/mf_investment_accounts",
  "anchor": "list-all-mf-investment-accounts",
  "tables": [
   {
    "caption": "Query Parameters",
    "fields": [
     {
      "name": "primary_investor_pan",
      "required": "n",
      "type": "string",
      "help": "Filter by primary investor pan."
     },
     {
      "name": "second_investor_pan",
      "required": "n",
      "type": "string",
      "help": "Filter by second investor pan."
     },
     {
      "name": "third_investor_pan",
      "required": "n",
      "type": "string",
      "help": "Filter by third investor pan."
     },
     {
      "name": "holding_pattern",
      "required": "n",
      "type": "string",
      "help": "Filter by holding_pattern of investment account."
     },
     {
      "name": "investor",
      "required": "n",
      "type": "string",
      "help": "Accepts a PAN as a value. Using this option, you can filter all the investment accounts in which this PAN is present either as primary, secondary or third investor Note: The respon"
     }
    ]
   }
  ]
 },
 "Create a MF Purchase": {
  "method": "POST",
  "path": "/v2/mf_purchases",
  "anchor": "create-a-mf-purchase",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "mf_investment_account",
      "required": "y",
      "type": "string",
      "help": "ID of the investment account against which this order must be placed."
     },
     {
      "name": "scheme",
      "required": "y",
      "type": "string",
      "help": "ISIN of the scheme for which this order must be placed."
     },
     {
      "name": "folio_number",
      "required": "n",
      "type": "string",
      "help": "If the folio number is given, the purchase will be made against the given folio. But if folio number is not given, FP requests AMC to create a new folio. In this case, please ensur"
     },
     {
      "name": "amount",
      "required": "y",
      "type": "integer",
      "help": "Provide purchase amount in INR 1"
     },
     {
      "name": "user_ip",
      "required": "y",
      "type": "string",
      "help": "See Details Here"
     },
     {
      "name": "server_ip",
      "required": "n",
      "type": "string",
      "help": "See Details Here"
     },
     {
      "name": "source_ref_id",
      "required": "n",
      "type": "string",
      "help": "See Details Here"
     },
     {
      "name": "euin",
      "required": "n",
      "type": "string",
      "help": "See Details Here"
     },
     {
      "name": "scheduled_on",
      "required": "n",
      "type": "string",
      "help": "See Details Here ."
     },
     {
      "name": "partner",
      "required": "n",
      "type": "string",
      "help": "See Details Here"
     },
     {
      "name": "gateway",
      "required": "n",
      "type": "string",
      "help": "See Details Here 1 Each scheme has different constraints regarding the investment amount. You can fetch scheme details using Fund Scheme API to know the values for such constraints"
     }
    ]
   }
  ]
 },
 "Create batch purchase orders": {
  "method": "POST",
  "path": "/v2/mf_purchases/batch",
  "anchor": "create-batch-purchase-orders",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "mf_purchases",
      "required": "y",
      "type": "list",
      "help": "Provide a list of mf_purchases to be created. Please refer to Create MF Purchase documentation to understand the structure of each mf_purchase request. Maximum of 10 orders can be "
     }
    ]
   }
  ]
 },
 "Create a MF Purchase Plan Installment": {
  "method": "POST",
  "path": "/v2/mf_purchases",
  "anchor": "create-a-mf-purchase-plan-installment",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "plan",
      "required": "y",
      "type": "string",
      "help": "Provide the id of the mf_purchase_plan for which installment must be generated"
     }
    ]
   }
  ]
 },
 "Update a MF Purchase": {
  "method": "PATCH",
  "path": "/v2/mf_purchases",
  "anchor": "update-a-mf-purchase",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "id",
      "required": "y",
      "type": "string",
      "help": "ID of the purchase order."
     },
     {
      "name": "state",
      "required": "c",
      "type": "string",
      "enum": [
       "confirmed"
      ],
      "help": "New state of the purchase order. Supported values: confirmed ."
     },
     {
      "name": "consent",
      "required": "c",
      "type": "hash",
      "help": "Consent from investor for confirming the purchase order. Once set, this cannot be modified. Note: For ondc order gateway purchase orders, you cannot update state and consent simula"
     }
    ]
   },
   {
    "caption": "While routing the order, either email or mobile or both can be added as a part o",
    "fields": [
     {
      "name": "email",
      "required": "c",
      "type": "string",
      "help": "Mandatory if consent is obtained via email."
     },
     {
      "name": "isd_code",
      "required": "c",
      "type": "string",
      "help": "Mandatory if consent is obtained via mobile. Only integers are allowed, also + can be added at the start. Max character length is 4 including +"
     },
     {
      "name": "mobile",
      "required": "c",
      "type": "string",
      "help": "Mandatory if consent is obtained via mobile. Only integers and - are allowed Min and Max character length is 7 and 20"
     }
    ]
   }
  ]
 },
 "Update batch purchase orders": {
  "method": "PATCH",
  "path": "/v2/mf_purchases/batch",
  "anchor": "update-batch-purchase-orders",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "mf_purchases",
      "required": "y",
      "type": "list",
      "help": "Provide a list of mf_purchases to be confirmed. Please refer to Update a MF Purchase documentation to understand the structure of each mf_purchase request"
     }
    ]
   }
  ]
 },
 "Fetch a MF Purchase": {
  "method": "GET",
  "path": "/v2/mf_purchases/:id",
  "anchor": "fetch-a-mf-purchase",
  "tables": [
   {
    "caption": "Query Parameters",
    "fields": [
     {
      "name": "id",
      "required": "y",
      "type": "string",
      "help": "id or old_id of the purchase order."
     }
    ]
   }
  ]
 },
 "List all MF Purchases": {
  "method": "GET",
  "path": "/v2/mf_purchases",
  "anchor": "list-all-mf-purchases",
  "tables": [
   {
    "caption": "Query Parameters",
    "fields": [
     {
      "name": "mf_investment_account",
      "required": "n",
      "type": "string",
      "help": "The investment account against which the purchases are made."
     },
     {
      "name": "skip_instruction",
      "required": "n",
      "type": "string",
      "help": "Provide skip instruction id to fetch purchase orders that belong to the particular skip instruction."
     },
     {
      "name": "plan",
      "required": "n",
      "type": "string",
      "help": "MF Purchase Plan ID"
     },
     {
      "name": "states",
      "required": "n",
      "type": "string",
      "help": "Comma separated values of purchase states Note The response can contain 100 latest orders at max. MF Redemptions Represents a mutual fund redemption order. The redemption order can"
     }
    ]
   }
  ]
 },
 "Create a MF Redemption": {
  "method": "POST",
  "path": "/v2/mf_redemptions",
  "anchor": "create-a-mf-redemption",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "mf_investment_account",
      "required": "y",
      "type": "string",
      "help": "Provide the id of the investment account against which this order must be placed."
     },
     {
      "name": "scheme",
      "required": "y",
      "type": "string",
      "help": "Provide the isin of the scheme for which this order must be placed"
     },
     {
      "name": "folio_number",
      "required": "y",
      "type": "string",
      "help": "Provide the folio number mapped with the investment account against which order must be placed."
     },
     {
      "name": "amount",
      "required": "n",
      "type": "integer",
      "help": "Provide redemption amount in Rupees. The amount should be between min_withdrawal_amount and max_withdrawal_amount and should be a multiple of withdrawal_multiples If the redemption"
     },
     {
      "name": "units",
      "required": "n",
      "type": "decimal",
      "help": "Provide the number of units that you want to redeem The units should be between min_withdrawal_units and max_withdrawal_units and should be a multiple of withdrawal_multiples_units"
     },
     {
      "name": "user_ip",
      "required": "y",
      "type": "string",
      "help": "IP address of the end user who has initiated the transaction. This should be in IPv4 format. Eg., n.n.n.n where n can have a value between 0 - 255"
     },
     {
      "name": "server_ip",
      "required": "n",
      "type": "string",
      "help": "Provide IP address of the server through which the request to create this order is made."
     },
     {
      "name": "source_ref_id",
      "required": "n",
      "type": "string",
      "help": "An identifier that is unique across orders of all types(purchases, redemptions, and switch). This is not generated by FP and is populated by API consumers for identification purpos"
     },
     {
      "name": "euin",
      "required": "n",
      "type": "string",
      "help": "Provide EUIN associated with the distributor through which the order is being placed."
     },
     {
      "name": "partner",
      "required": "n",
      "type": "string",
      "help": "See Details Here"
     },
     {
      "name": "redemption_mode",
      "required": "n",
      "type": "string",
      "help": "By default, the value will be normal . However, for liquid funds of AMCs for which FP supports instant redemption, you can provide instant for placing an instant redemption order"
     },
     {
      "name": "gateway",
      "required": "n",
      "type": "string",
      "help": "See Details Here"
     }
    ]
   }
  ]
 },
 "Update a MF Redemption": {
  "method": "PATCH",
  "path": "/v2/mf_redemptions",
  "anchor": "update-a-mf-redemption",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "id",
      "required": "y",
      "type": "string",
      "help": "Id of the redemption order"
     },
     {
      "name": "state",
      "required": "y",
      "type": "string",
      "enum": [
       "-"
      ],
      "help": "New state of the redemption order. Possible values: - confirmed"
     },
     {
      "name": "consent",
      "required": "c",
      "type": "hash",
      "help": "Consent from investor for confirming the redemption order Once set, this cannot be modified Consent Detail As per SEBI regulations , investor consent must be obtained by sending a "
     }
    ]
   },
   {
    "caption": "As per SEBI regulations , investor consent must be obtained by sending a One-Tim",
    "fields": [
     {
      "name": "email",
      "required": "c",
      "type": "string",
      "help": "Mandatory if consent is obtained via email. The value must be one of the email addresses registered against the folio."
     },
     {
      "name": "isd_code",
      "required": "c",
      "type": "string",
      "help": "Mandatory if consent is obtained via mobile. Only integers are allowed, also + can be added at the start. Max character length is 4 including +"
     },
     {
      "name": "mobile",
      "required": "c",
      "type": "string",
      "help": "Mandatory if consent is obtained via mobile. The value must be one of the mobile numbers registered against the folio. Only integers and - are allowed Min and Max character length "
     },
     {
      "name": "otp",
      "required": "c",
      "type": "string",
      "help": "Mandatory if redemption_mode is instant . The value must be one used for consent. Only integers are allowed Min and Max character length is 4 and 20 Use mf_folios to fetch details "
     }
    ]
   }
  ]
 },
 "Fetch a MF Redemption": {
  "method": "GET",
  "path": "/v2/mf_redemptions/:id",
  "anchor": "fetch-a-mf-redemption",
  "tables": [
   {
    "caption": "Query Parameters",
    "fields": [
     {
      "name": "id",
      "required": "y",
      "type": "string",
      "help": "id or old_id of the redemption order."
     }
    ]
   }
  ]
 },
 "List all MF Redemptions": {
  "method": "GET",
  "path": "/v2/mf_redemptions",
  "anchor": "list-all-mf-redemptions",
  "tables": [
   {
    "caption": "Query Parameters",
    "fields": [
     {
      "name": "mf_investment_account",
      "required": "n",
      "type": "string",
      "help": "The investment account against which the redemptions are made."
     },
     {
      "name": "states",
      "required": "n",
      "type": "string",
      "help": "Comma separated values of redemption states Note: The response can contain 100 latest orders at max."
     }
    ]
   }
  ]
 },
 "Pre redemption summary": {
  "method": "POST",
  "path": "/v2/mf_redemptions/summary",
  "anchor": "pre-redemption-summary",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "mf_investment_account",
      "required": "y",
      "type": "string",
      "help": "The investment account against which the redemption must be made"
     },
     {
      "name": "folio",
      "required": "y",
      "type": "string",
      "help": "The folio number against which the redemption must be made."
     },
     {
      "name": "scheme",
      "required": "y",
      "type": "string",
      "help": "ISIN of the scheme against which the redemption must be made"
     },
     {
      "name": "gateway",
      "required": "c",
      "type": "string",
      "help": "Required for UTI, Axis and Nippon AMC schemes, this value must be set to ondc ."
     },
     {
      "name": "mobile",
      "required": "c",
      "type": "string",
      "help": "Required for UTI, Axis and Nippon AMC schemes, the value must be the mobile number registered against the folio. Need some help? Contact our support team : fpsupport@cybrilla.com L"
     }
    ]
   },
   {
    "caption": "Query Parameters",
    "fields": [
     {
      "name": "mf_investment_account",
      "required": "y",
      "type": "string",
      "help": "The investment account against which the redemption must be made"
     },
     {
      "name": "folio",
      "required": "y",
      "type": "string",
      "help": "The folio number against which the redemption must be made."
     },
     {
      "name": "scheme",
      "required": "y",
      "type": "string",
      "help": "ISIN of the scheme against which the redemption must be made"
     },
     {
      "name": "gateway",
      "required": "c",
      "type": "string",
      "help": "Required for UTI, Axis and Nippon AMC schemes, this value must be set to ondc ."
     },
     {
      "name": "mobile",
      "required": "c",
      "type": "string",
      "help": "Required for UTI, Axis and Nippon AMC schemes, the value must be the mobile number registered against the folio. MF Switches Represents a mutual fund switch order. The switch order"
     }
    ]
   }
  ]
 },
 "Create a MF Switch": {
  "method": "POST",
  "path": "/v2/mf_switches",
  "anchor": "create-a-mf-switch",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "mf_investment_account",
      "required": "y",
      "type": "string",
      "help": "Provide the id of the investment account against which this order must be placed."
     },
     {
      "name": "folio_number",
      "required": "y",
      "type": "string",
      "help": "Provide the folio number mapped against the investment account if you want to make an additional switch against a folio."
     },
     {
      "name": "switch_out_scheme",
      "required": "y",
      "type": "string",
      "help": "Provide the isin of the source scheme from which the switch must be made."
     },
     {
      "name": "switch_in_scheme",
      "required": "y",
      "type": "string",
      "help": "Provide the isin of the destination scheme to which the switch must be made."
     },
     {
      "name": "amount",
      "required": "n",
      "type": "integer",
      "help": "Provide redemption amount in Rupees. The amount should be greater than or equals to min_switch_out_amount and should be a multiple of switch_out_amount_multiples If the switch amou"
     },
     {
      "name": "units",
      "required": "n",
      "type": "decimal",
      "help": "Provide the number of units that you want to switch The units should be greater than or equals to min_switch_out_units and should be a multiple of switch_out_unit_multiples If the "
     },
     {
      "name": "user_ip",
      "required": "y",
      "type": "string",
      "help": "IP address of the end user who has initiated the transaction. This should be in IPv4 format. Eg., n.n.n.n where n can have a value between 0 - 255"
     },
     {
      "name": "server_ip",
      "required": "n",
      "type": "string",
      "help": "Provide IP address of the server through which the request to create this order is made."
     },
     {
      "name": "source_ref_id",
      "required": "n",
      "type": "string",
      "help": "An identifier that is unique across orders of all types(switches, redemptions, and switch). This is not generated by FP and is populated by API consumers for identification purpose"
     },
     {
      "name": "euin",
      "required": "n",
      "type": "string",
      "help": "Provide EUIN associated with the distributor through which the order is being placed."
     },
     {
      "name": "partner",
      "required": "n",
      "type": "string",
      "help": "See Details Here"
     }
    ]
   }
  ]
 },
 "Create a MF Switch Plan Installment": {
  "method": "POST",
  "path": "/v2/mf_switches",
  "anchor": "create-a-mf-switch-plan-installment",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "plan",
      "required": "y",
      "type": "string",
      "help": "Provide the id of the mf_switch_plan for which installment must be generated"
     }
    ]
   }
  ]
 },
 "Update a MF Switch": {
  "method": "PATCH",
  "path": "/v2/mf_switches",
  "anchor": "update-a-mf-switch",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "id",
      "required": "y",
      "type": "string",
      "help": "Id of the switch order."
     },
     {
      "name": "state",
      "required": "y",
      "type": "string",
      "enum": [
       "confirmed"
      ],
      "help": "New state of the switch order. Supported values: confirmed"
     },
     {
      "name": "consent",
      "required": "y",
      "type": "hash",
      "help": "Consent from investor for confirming the redemption Once set, this cannot be modified Consent Detail As per SEBI regulations , investor consent must be obtained by sending a One-Ti"
     }
    ]
   },
   {
    "caption": "As per SEBI regulations , investor consent must be obtained by sending a One-Tim",
    "fields": [
     {
      "name": "email",
      "required": "c",
      "type": "string",
      "help": "Mandatory if consent is obtained via email. The value must be one of the email addresses registered against the folio."
     },
     {
      "name": "isd_code",
      "required": "c",
      "type": "string",
      "help": "Mandatory if consent is obtained via mobile. Only integers are allowed, also + can be added at the start. Max character length is 4 including +"
     },
     {
      "name": "mobile",
      "required": "c",
      "type": "string",
      "help": "Mandatory if consent is obtained via mobile. The value must be one of the mobile numbers registered against the folio. Only integers and - are allowed Min and Max character length "
     }
    ]
   }
  ]
 },
 "Fetch a MF Switch": {
  "method": "GET",
  "path": "/v2/mf_switches/:id",
  "anchor": "fetch-a-mf-switch",
  "tables": [
   {
    "caption": "Query Parameters",
    "fields": [
     {
      "name": "id",
      "required": "y",
      "type": "string",
      "help": "id or old_id of the switch order."
     }
    ]
   }
  ]
 },
 "List all MF Switches": {
  "method": "GET",
  "path": "/v2/mf_switches",
  "anchor": "list-all-mf-switches",
  "tables": [
   {
    "caption": "Query Parameters",
    "fields": [
     {
      "name": "mf_investment_account",
      "required": "n",
      "type": "string",
      "help": "The investment account against which the switch orders are made."
     },
     {
      "name": "skip_instruction",
      "required": "n",
      "type": "string",
      "help": "Provide skip instruction id to fetch switch orders that belong to the particular skip instruction."
     },
     {
      "name": "plan",
      "required": "n",
      "type": "string",
      "help": "MF Switch Plan ID"
     },
     {
      "name": "states",
      "required": "n",
      "type": "string",
      "help": "Comma separated values of switch states Note: The response can contain 100 latest orders at max. Need some help? Contact our support team : fpsupport@cybrilla.com MF Purchase Plans"
     }
    ]
   }
  ]
 },
 "Create a purchase plan": {
  "method": "POST",
  "path": "/v2/mf_purchase_plans",
  "anchor": "create-a-purchase-plan",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "mf_investment_account",
      "required": "y",
      "type": "string",
      "help": "The id of the investment account against which the plan must be created."
     },
     {
      "name": "scheme",
      "required": "y",
      "type": "string",
      "help": "The isin of the scheme against which purchases must be made."
     },
     {
      "name": "frequency",
      "required": "y",
      "type": "string",
      "help": "See details here"
     },
     {
      "name": "folio_number",
      "required": "n",
      "type": "string",
      "help": "If the folio number is given, purchases will be made against the given folio. But if folio number is not given, FP requests AMC to create a new folio. In this case, please ensure t"
     },
     {
      "name": "amount",
      "required": "y",
      "type": "decimal",
      "help": "The installment amount. 1) If systematic = true , amount should be in multiples of sip_multiples and between min_sip_amount and max_sip_amount 2) If systematic = false and folio nu"
     },
     {
      "name": "installment_day",
      "required": "c",
      "type": "integer",
      "help": "Should be null for frequency = daily See details here"
     },
     {
      "name": "number_of_installments",
      "required": "y",
      "type": "integer",
      "help": "See details here"
     },
     {
      "name": "systematic",
      "required": "y",
      "type": "string",
      "help": "See Details Here"
     },
     {
      "name": "payment_method",
      "required": "n",
      "type": "string",
      "enum": [
       "mandate"
      ],
      "help": "The payment method that must be used for collecting payments against the installments.Possible value: mandate . Mandatory if payment_source is not null."
     },
     {
      "name": "payment_source",
      "required": "n",
      "type": "string",
      "help": "Unique identifier identifying the payment collection instrument. For example, If payment_method is mandate , payment_source will be the mandate id. Mandatory if payment_method is n"
     },
     {
      "name": "purpose",
      "required": "n",
      "type": "string",
      "enum": [
       "children_education",
       "children_marriage",
       "house",
       "car",
       "travel",
       "retirement",
       "others"
      ],
      "help": "Why was this purchase plan created? Possible values can be children_education , children_marriage , house , car , travel , retirement , others"
     },
     {
      "name": "generate_first_installment_now",
      "required": "n",
      "type": "boolean",
      "help": "See details here The value is false by default."
     },
     {
      "name": "auto_generate_installments",
      "required": "n",
      "type": "boolean",
      "help": "See details here"
     },
     {
      "name": "initiated_by",
      "required": "n",
      "type": "string",
      "help": "See details here"
     },
     {
      "name": "initiated_via",
      "required": "n",
      "type": "string",
      "help": "See details here"
     },
     {
      "name": "euin",
      "required": "n",
      "type": "string",
      "help": "See details here"
     },
     {
      "name": "user_ip",
      "required": "y",
      "type": "string",
      "help": "See details here"
     },
     {
      "name": "server_ip",
      "required": "n",
      "type": "string",
      "help": "See details here"
     },
     {
      "name": "source_ref_id",
      "required": "n",
      "type": "string",
      "help": "See details here"
     },
     {
      "name": "consent",
      "required": "n",
      "type": "hash",
      "help": "Consent from investor for confirming the order Once set, this cannot be modified."
     },
     {
      "name": "partner",
      "required": "n",
      "type": "string",
      "help": "See Details Here Note:- If consent is not collected in create API then the plan would be in created state. To move it to active state you need to collect consent via update API. Pu"
     }
    ]
   },
   {
    "caption": "While registering for a SIP, either email or mobile or both can be added as a pa",
    "fields": [
     {
      "name": "email",
      "required": "c",
      "type": "string",
      "help": "Mandatory if consent is obtained via email."
     },
     {
      "name": "isd_code",
      "required": "c",
      "type": "string",
      "help": "Mandatory if consent is obtained via mobile. Only integers are allowed, also + can be added at the start. Max character length is 4 including +"
     },
     {
      "name": "mobile",
      "required": "c",
      "type": "string",
      "help": "Mandatory if consent is obtained via mobile. Only integers and - are allowed Min and Max character length is 7 and 20"
     }
    ]
   }
  ]
 },
 "Create batch purchase plans (Early access)": {
  "method": "POST",
  "path": "/v2/mf_purchase_plans/batch",
  "anchor": "create-batch-purchase-plans-early-access",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "mf_purchase_plans",
      "required": "y",
      "type": "list",
      "help": "Provide a list of mf_purchase_plans to be created. Please refer to Create MF Purchase Plan documentation to understand the structure of each mf_purchase_plan request."
     }
    ]
   }
  ]
 },
 "Update a purchase plan": {
  "method": "PATCH",
  "path": "/v2/mf_purchase_plans",
  "anchor": "update-a-purchase-plan",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "id",
      "required": "y",
      "type": "string",
      "help": "V2 plan ID"
     },
     {
      "name": "amount",
      "required": "n",
      "type": "decimal",
      "help": "Installment amount"
     },
     {
      "name": "installment_day",
      "required": "n",
      "type": "integer",
      "help": "See Details Here"
     },
     {
      "name": "number_of_installments",
      "required": "n",
      "type": "integer",
      "help": "See Details Here"
     },
     {
      "name": "payment_method",
      "required": "n",
      "type": "string",
      "enum": [
       "mandate"
      ],
      "help": "Possible values: mandate"
     },
     {
      "name": "payment_source",
      "required": "n",
      "type": "string",
      "help": "If payment_method is mandate, payment_source will be the mandate id. Mandatory input if payment_method is not null."
     },
     {
      "name": "state",
      "required": "n",
      "type": "string",
      "enum": [
       "confirmed"
      ],
      "help": "Applicable only for ondc gateway. Possible values: confirmed"
     },
     {
      "name": "consent",
      "required": "n",
      "type": "hash",
      "help": "Consent from investor for confirming the order Once set, this cannot be modified."
     }
    ]
   }
  ]
 },
 "Update batch purchase plans (Early access)": {
  "method": "PATCH",
  "path": "/v2/mf_purchase_plans/batch",
  "anchor": "update-batch-purchase-plans-early-access",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "mf_purchase_plans",
      "required": "y",
      "type": "list",
      "help": "Provide a list of mf_purchase_plans to be confirmed. Please refer to Update a Purchase Plan documentation to understand the structure of each mf_purchase_plan request"
     }
    ]
   }
  ]
 },
 "Fetch a purchase plan by its id": {
  "method": "GET",
  "path": "/v2/mf_purchase_plans/:id",
  "anchor": "fetch-a-purchase-plan-by-its-id",
  "tables": []
 },
 "List all purchase plans": {
  "method": "GET",
  "path": "/v2/mf_purchase_plans",
  "anchor": "list-all-purchase-plans",
  "tables": [
   {
    "caption": "Query Parameters",
    "fields": [
     {
      "name": "mf_investment_account",
      "required": "n",
      "type": "string",
      "help": "The investment account against which the purchase plans are created."
     },
     {
      "name": "states",
      "required": "n",
      "type": "string-array",
      "help": "Multiple plan states separated by comma."
     }
    ]
   }
  ]
 },
 "Cancel a purchase plan": {
  "method": "POST",
  "path": "/v2/mf_purchase_plans/cancel",
  "anchor": "cancel-a-purchase-plan",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "id",
      "required": "y",
      "type": "string",
      "help": "V2 plan ID"
     },
     {
      "name": "cancellation_code",
      "required": "y",
      "type": "string",
      "help": "Mandatory"
     },
     {
      "name": "cancellation_reason",
      "required": "c",
      "type": "string",
      "help": "Provide custom cancellation reason. Should be accepted only when canellation_code is \"custom_reason\" Allowed cancellation codes to cancel a purchase plan cancellation_code Remarks "
     }
    ]
   },
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "from",
      "required": "y",
      "type": "date",
      "help": "The date from which the installments must be skipped."
     },
     {
      "name": "to",
      "required": "y",
      "type": "date",
      "help": "The date till which the installments must be skipped."
     }
    ]
   },
   {
    "caption": "Query Parameters",
    "fields": [
     {
      "name": "id",
      "required": "y",
      "type": "string",
      "help": "Id of the skip instruction."
     }
    ]
   },
   {
    "caption": "Query Parameters",
    "fields": [
     {
      "name": "statuses",
      "required": "n",
      "type": "string array",
      "help": "Skip instruction statuses. By default, the value will be null i.e. skip instructions of all statuses against a particular plan will be displayed. You can provide status values like"
     }
    ]
   },
   {
    "caption": "As per SEBI regulations, investor consent must be obtained by sending a One-Time",
    "fields": [
     {
      "name": "email",
      "required": "c",
      "type": "string",
      "help": "Mandatory if consent is obtained via email. The value must be one of the email addresses registered against the folio."
     },
     {
      "name": "isd_code",
      "required": "c",
      "type": "string",
      "help": "Mandatory if consent is obtained via mobile. Only integers are allowed, also + can be added at the start. Max character length is 4 including +"
     },
     {
      "name": "mobile",
      "required": "c",
      "type": "string",
      "help": "Mandatory if consent is obtained via mobile. The value must be one of the mobile numbers registered against the folio. Only integers and - are allowed Min and Max character length "
     }
    ]
   }
  ]
 },
 "Create a redemption plan": {
  "method": "POST",
  "path": "/v2/mf_redemption_plans",
  "anchor": "create-a-redemption-plan",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "mf_investment_account",
      "required": "y",
      "type": "string",
      "help": "The id of the investment account against which the plan must be created."
     },
     {
      "name": "scheme",
      "required": "y",
      "type": "string",
      "help": "The isin of the scheme against which redemptions must be made."
     },
     {
      "name": "frequency",
      "required": "y",
      "type": "string",
      "help": "See details here"
     },
     {
      "name": "folio_number",
      "required": "y",
      "type": "string",
      "help": "Folio from which the redemptions must be made"
     },
     {
      "name": "amount",
      "required": "y",
      "type": "decimal",
      "help": "The installment amount. 1) If systematic = true , amount should be in multiples of swp_multiples and between min_swp_amount and max_swp_amount 2) If systematic = false and folio nu"
     },
     {
      "name": "installment_day",
      "required": "c",
      "type": "integer",
      "help": "Should be null for frequency = daily See details here"
     },
     {
      "name": "number_of_installments",
      "required": "y",
      "type": "integer",
      "help": "See details here"
     },
     {
      "name": "systematic",
      "required": "y",
      "type": "string",
      "help": "See Details Here"
     },
     {
      "name": "generate_first_installment_now",
      "required": "n",
      "type": "boolean",
      "help": "See details here The value is false by default."
     },
     {
      "name": "auto_generate_installments",
      "required": "n",
      "type": "boolean",
      "help": "See details here"
     },
     {
      "name": "activate_after",
      "required": "n",
      "type": "string",
      "help": "A date in the future on which the registration of this plan must be initiated. This feature is available for plans created via RTA route only."
     },
     {
      "name": "initiated_by",
      "required": "n",
      "type": "string",
      "help": "See details here"
     },
     {
      "name": "initiated_via",
      "required": "n",
      "type": "string",
      "help": "See details here"
     },
     {
      "name": "euin",
      "required": "n",
      "type": "string",
      "help": "See details here"
     },
     {
      "name": "user_ip",
      "required": "y",
      "type": "string",
      "help": "See details here"
     },
     {
      "name": "server_ip",
      "required": "n",
      "type": "string",
      "help": "See details here"
     },
     {
      "name": "source_ref_id",
      "required": "n",
      "type": "string",
      "help": "See details here"
     },
     {
      "name": "consent",
      "required": "n",
      "type": "hash",
      "help": "Consent from investor for confirming the redemption Once set,this cannot be modified"
     },
     {
      "name": "partner",
      "required": "n",
      "type": "string",
      "help": "See Details Here Note:- If consent is not collected in create API then the plan would be in created state. To move it to active state you need to collect consent via update API."
     }
    ]
   }
  ]
 },
 "Update a redemption plan": {
  "method": "PATCH",
  "path": "/v2/mf_redemption_plans",
  "anchor": "update-a-redemption-plan",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "id",
      "required": "y",
      "type": "string",
      "help": "V2 plan ID"
     },
     {
      "name": "state",
      "required": "n",
      "type": "string",
      "enum": [
       "confirmed"
      ],
      "help": "Applicable only for ondc gateway. Possible values: confirmed"
     },
     {
      "name": "consent",
      "required": "n",
      "type": "hash",
      "help": "Consent from investor for confirming the redemption Once set,this cannot be modified"
     }
    ]
   }
  ]
 },
 "Fetch a redemption plan by its id": {
  "method": "GET",
  "path": "/v2/mf_redemption_plans/:id",
  "anchor": "fetch-a-redemption-plan-by-its-id",
  "tables": []
 },
 "List all redemption plans": {
  "method": "GET",
  "path": "/v2/mf_redemption_plans",
  "anchor": "list-all-redemption-plans",
  "tables": [
   {
    "caption": "Query Parameters",
    "fields": [
     {
      "name": "mf_investment_account",
      "required": "n",
      "type": "string",
      "help": "The investment account against which the redemption plans are created."
     },
     {
      "name": "states",
      "required": "n",
      "type": "string-array",
      "help": "Multiple plan states separated by comma."
     }
    ]
   }
  ]
 },
 "Cancel a redemption plan": {
  "method": "POST",
  "path": "/v2/mf_redemption_plans/:id/cancel",
  "anchor": "cancel-a-redemption-plan",
  "tables": [
   {
    "caption": "As per SEBI regulations, investor consent must be obtained by sending a One-Time",
    "fields": [
     {
      "name": "email",
      "required": "c",
      "type": "string",
      "help": "Mandatory if consent is obtained via email. The value must be one of the email addresses registered against the folio."
     },
     {
      "name": "isd_code",
      "required": "c",
      "type": "string",
      "help": "Mandatory if consent is obtained via mobile. Only integers are allowed, also + can be added at the start. Max character length is 4 including +"
     },
     {
      "name": "mobile",
      "required": "c",
      "type": "string",
      "help": "Mandatory if consent is obtained via mobile. The value must be one of the mobile numbers registered against the folio. Only integers and - are allowed Min and Max character length "
     }
    ]
   }
  ]
 },
 "Create a switch plan": {
  "method": "POST",
  "path": "/v2/mf_switch_plans",
  "anchor": "create-a-switch-plan",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "mf_investment_account",
      "required": "y",
      "type": "string",
      "help": "The id of the investment account against which the plan must be created."
     },
     {
      "name": "switch_out_scheme",
      "required": "y",
      "type": "string",
      "help": "The isin of the scheme from which switches must be made."
     },
     {
      "name": "switch_in_scheme",
      "required": "y",
      "type": "string",
      "help": "The isin of the scheme to which switches must be made."
     },
     {
      "name": "frequency",
      "required": "y",
      "type": "string",
      "help": "See details here"
     },
     {
      "name": "folio_number",
      "required": "y",
      "type": "string",
      "help": "Folio from which the switches must be made"
     },
     {
      "name": "amount",
      "required": "y",
      "type": "decimal",
      "help": "The installment amount. 1) If systematic = true , amount should be in multiples of stp_multiples and between min_stp_amount and max_stp_amount 2) If systematic = false and folio nu"
     },
     {
      "name": "installment_day",
      "required": "c",
      "type": "integer",
      "help": "Should be null for frequency = daily See details here"
     },
     {
      "name": "number_of_installments",
      "required": "y",
      "type": "integer",
      "help": "See details here"
     },
     {
      "name": "systematic",
      "required": "y",
      "type": "string",
      "help": "See Details Here"
     },
     {
      "name": "generate_first_installment_now",
      "required": "n",
      "type": "boolean",
      "help": "See details here The value is false by default."
     },
     {
      "name": "auto_generate_installments",
      "required": "n",
      "type": "boolean",
      "help": "See details here"
     },
     {
      "name": "activate_after",
      "required": "n",
      "type": "string",
      "help": "A date in the future on which the registration of this plan must be initiated. This feature is available for plans created via RTA route only."
     },
     {
      "name": "initiated_by",
      "required": "n",
      "type": "string",
      "help": "See details here"
     },
     {
      "name": "initiated_via",
      "required": "n",
      "type": "string",
      "help": "See details here"
     },
     {
      "name": "euin",
      "required": "n",
      "type": "string",
      "help": "See details here"
     },
     {
      "name": "user_ip",
      "required": "y",
      "type": "string",
      "help": "See details here"
     },
     {
      "name": "server_ip",
      "required": "n",
      "type": "string",
      "help": "See details here"
     },
     {
      "name": "source_ref_id",
      "required": "n",
      "type": "string",
      "help": "See details here"
     },
     {
      "name": "consent",
      "required": "n",
      "type": "hash",
      "help": "Consent from investor for confirming the redemption Once set, this cannot be modified"
     },
     {
      "name": "partner",
      "required": "n",
      "type": "string",
      "help": "See Details Here Note:- If consent is not collected in create API then the plan would be in created state. To move it to active state you need to collect consent via update API."
     }
    ]
   }
  ]
 },
 "Update a switch plan": {
  "method": "PATCH",
  "path": "/v2/mf_switch_plans",
  "anchor": "update-a-switch-plan",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "id",
      "required": "y",
      "type": "string",
      "help": "V2 plan ID"
     },
     {
      "name": "state",
      "required": "n",
      "type": "string",
      "enum": [
       "confirmed"
      ],
      "help": "Applicable only for ondc gateway. Possible values: confirmed"
     },
     {
      "name": "consent",
      "required": "n",
      "type": "hash",
      "help": "Consent from investor for confirming the switch Once set, this cannot be modified"
     }
    ]
   }
  ]
 },
 "Fetch a switch plan by its id": {
  "method": "GET",
  "path": "/v2/mf_switch_plans/:id",
  "anchor": "fetch-a-switch-plan-by-its-id",
  "tables": []
 },
 "List all switch plans": {
  "method": "GET",
  "path": "/v2/mf_switch_plans",
  "anchor": "list-all-switch-plans",
  "tables": [
   {
    "caption": "Query Parameters",
    "fields": [
     {
      "name": "mf_investment_account",
      "required": "n",
      "type": "string",
      "help": "The investment account against which the switch plans are created."
     },
     {
      "name": "states",
      "required": "n",
      "type": "string-array",
      "help": "Multiple plan states separated by comma."
     }
    ]
   }
  ]
 },
 "Cancel a switch plan": {
  "method": "POST",
  "path": "/v2/mf_switch_plans/:id/cancel",
  "anchor": "cancel-a-switch-plan",
  "tables": [
   {
    "caption": "Amount change — captured under amount",
    "fields": [
     {
      "name": "amount.to",
      "required": "y",
      "type": "decimal",
      "help": "The revised amount that was requested to be applied to future installments of the plan through this modification instruction. If the instruction is successfully completed, this bec"
     },
     {
      "name": "amount.from",
      "required": "y",
      "type": "decimal",
      "help": "The installment amount that was active in the plan before this modification instruction was created. This value is recorded to provide context for the requested change and remains "
     }
    ]
   },
   {
    "caption": "Mandate change — captured under payment_source",
    "fields": [
     {
      "name": "payment_source.to",
      "required": "y",
      "type": "integer",
      "help": "The new mandate requested. Once the instruction completes, this mandate is used for all future installments. This change does not affect any past or already scheduled installments."
     },
     {
      "name": "payment_source.from",
      "required": "y",
      "type": "integer",
      "help": "The mandate that was linked to the plan before this change. This value is recorded to provide context for the requested change and remains unchanged regardless of whether the instr"
     }
    ]
   }
  ]
 },
 "Create a modification instruction": {
  "method": "POST",
  "path": "/v2/mf_plan_modification_instructions",
  "anchor": "create-a-modification-instruction",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "plan",
      "required": "y",
      "type": "string",
      "help": "V2 plan ID"
     },
     {
      "name": "amount",
      "required": "c",
      "type": "decimal",
      "help": "The revised amount to be applied to future installments of the plan through this modification instruction. Mandatory for an amount change instruction."
     },
     {
      "name": "payment_method",
      "required": "c",
      "type": "string",
      "help": "Set as mandate for a mandate change instruction. Mandatory for a mandate change instruction."
     },
     {
      "name": "payment_source",
      "required": "c",
      "type": "integer",
      "help": "Reference to the new mandate to be linked to the plan. Mandatory for a mandate change instruction."
     },
     {
      "name": "consent",
      "required": "y",
      "type": "hash",
      "help": "Consent from investor for confirming the plan modification instruction Once set, this cannot be modified. Plan Modification Consent Details While modifying for a plan, either email"
     }
    ]
   },
   {
    "caption": "While modifying for a plan, either email or mobile or both can be added as a par",
    "fields": [
     {
      "name": "email",
      "required": "c",
      "type": "string",
      "help": "Mandatory if consent is obtained via email."
     },
     {
      "name": "isd_code",
      "required": "c",
      "type": "string",
      "help": "Mandatory if consent is obtained via mobile. Only integers are allowed, also + can be added at the start. Max character length is 4 including +"
     },
     {
      "name": "mobile",
      "required": "c",
      "type": "string",
      "help": "Mandatory if consent is obtained via mobile. Only integers and - are allowed Min and Max character length is 7 and 20"
     }
    ]
   }
  ]
 },
 "Fetch a modification instruction": {
  "method": "GET",
  "path": "/v2/mf_plan_modification_instructions/:id",
  "anchor": "fetch-a-modification-instruction",
  "tables": []
 },
 "Create a MF Folio Input Detail": {
  "method": "POST",
  "path": "/v2/mf_folio_input_details",
  "anchor": "create-a-mf-folio-input-detail",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "mf_investment_account",
      "required": "y",
      "type": "string",
      "help": "Reference to the MF investment account against which the folio input detail is created"
     },
     {
      "name": "primary_investor_name",
      "required": "y",
      "type": "string",
      "help": "Name of the primary investor for the folio"
     },
     {
      "name": "tax_status",
      "required": "y",
      "type": "string",
      "help": "Tax status of the primary investor. e.g. resident_individual"
     },
     {
      "name": "date_of_birth",
      "required": "n",
      "type": "string",
      "help": "Date of birth of the primary investor. e.g. 2002-01-30"
     },
     {
      "name": "dp_id",
      "required": "n",
      "type": "string",
      "help": "Depository participant ID"
     },
     {
      "name": "client_id",
      "required": "n",
      "type": "string",
      "help": "Client ID Note - dp_id and client_id to be only provided in case of demat folios. Currently, demat folios are not supported over FP-ONDC MF Settlement Details MF Settlement object "
     }
    ]
   }
  ]
 },
 "Create a MF Settlement Detail": {
  "method": "POST",
  "path": "/v2/mf_settlement_details",
  "anchor": "create-a-mf-settlement-detail",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "mf_purchase",
      "required": "y",
      "type": "string",
      "help": "Provide the id of the purchase for which this settlement was made"
     },
     {
      "name": "payment_type",
      "required": "y",
      "type": "string",
      "enum": [
       "netbanking",
       "nach",
       "neft",
       "rtgs"
      ],
      "help": "Provide the payment mode using which the investor made the payment. Possible values: netbanking , nach , neft , rtgs"
     },
     {
      "name": "utr_number",
      "required": "n",
      "type": "string",
      "help": "Provide the unique transaction reference of the transfer made to the AMC"
     },
     {
      "name": "bank_account_number",
      "required": "y",
      "type": "string",
      "help": "Provide the account number of the investor's bank account from which the payment originated"
     },
     {
      "name": "bank_ifsc",
      "required": "y",
      "type": "string",
      "help": "Provide the ifsc of the investor's bank account from which the payment originated"
     },
     {
      "name": "beneficiary_account_number",
      "required": "y",
      "type": "string",
      "help": "Provide the AMC's bank account number to which the transfer was made"
     },
     {
      "name": "beneficiary_account_title",
      "required": "y",
      "type": "string",
      "help": "Provide the bank account name of the AMC's bank account to which the transfer was made"
     },
     {
      "name": "beneficiary_bank_name",
      "required": "y",
      "type": "string",
      "help": "Provide the bank name of the AMC's bank account to which the transfer was made"
     },
     {
      "name": "settlement_processed_at",
      "required": "n",
      "type": "string",
      "help": "Provide the settlement timestamp in ISO Local Date Time yyyy-MM-ddThh:mm:ss format"
     }
    ]
   }
  ]
 },
 "Update a MF Settlement Detail": {
  "method": "PATCH",
  "path": "/v2/mf_settlement_details",
  "anchor": "update-a-mf-settlement-detail",
  "tables": [
   {
    "caption": "Request Parameters",
    "fields": [
     {
      "name": "id",
      "required": "y",
      "type": "string",
      "help": "id of the settlement detail"
     },
     {
      "name": "utr_number",
      "required": "y",
      "type": "string",
      "help": "Provide the unique transaction reference of the transfer made to the AMC"
     },
     {
      "name": "settlement_processed_at",
      "required": "y",
      "type": "string",
      "help": "Provide the settlement timestamp in ISO Local Date Time yyyy-MM-ddThh:mm:ss format"
     }
    ]
   }
  ]
 },
 "Fetch a MF Settlement Detail": {
  "method": "GET",
  "path": "/v2/mf_settlement_details/:id",
  "anchor": "fetch-a-mf-settlement-detail",
  "tables": [
   {
    "caption": "Query Parameters",
    "fields": [
     {
      "name": "id",
      "required": "y",
      "type": "string",
      "help": "id of the settlement detail."
     }
    ]
   }
  ]
 },
 "Search MF Settlement Details": {
  "method": "GET",
  "path": "/v2/mf_settlement_details",
  "anchor": "search-mf-settlement-details",
  "tables": [
   {
    "caption": "Query Parameters",
    "fields": [
     {
      "name": "mf_purchase",
      "required": "y",
      "type": "string",
      "help": "V2 id of the purchase order."
     }
    ]
   }
  ]
 },
 "Create a mandate (eNACH & UPI Autopay)": {
  "method": "POST",
  "path": "/api/pg/mandates",
  "anchor": "create-a-mandate-enach-upi-autopay",
  "tables": [
   {
    "caption": "Parameters",
    "fields": [
     {
      "name": "mandate_type",
      "required": "y",
      "type": "string",
      "enum": [
       "E_MANDATE"
      ],
      "help": "Possible values: E_MANDATE (or) UPI E_MANDATE for NACH mandate and UPI for UPI Autopay."
     },
     {
      "name": "bank_account_id",
      "required": "y",
      "type": "long",
      "help": "FP bank account old_id generated using Create Bank Account API"
     },
     {
      "name": "mandate_limit",
      "required": "y",
      "type": "integer",
      "help": "mandate limit For E_MANDATE , the maximum limit is ₹1 Cr. For UPI , the limits are ₹1 Lakh max and ₹1 min. limits are for per day."
     },
     {
      "name": "provider_name",
      "required": "y",
      "type": "string",
      "enum": [
       "CYBRILLAPOA"
      ],
      "help": "Possible values is CYBRILLAPOA"
     },
     {
      "name": "valid_from",
      "required": "n",
      "type": "string",
      "help": "valid_from in yyyy-mm-dd format. Default value is date of mandate authorisation. If valid_from date passed is lesser than authorisation date, then it will be changed to authorisati"
     },
     {
      "name": "valid_to",
      "required": "n",
      "type": "string",
      "help": "valid_to in yyyy-mm-dd format. Default value is ( valid_from date + 30 years) and must be lower than ( valid_from date + 30 years)."
     }
    ]
   }
  ]
 },
 "Authorize a mandate (eNACH and UPI Autopay)": {
  "method": "POST",
  "path": "/api/pg/payments/emandate/auth",
  "anchor": "authorize-a-mandate-enach-and-upi-autopay",
  "tables": [
   {
    "caption": "Parameters",
    "fields": [
     {
      "name": "mandate_id",
      "required": "y",
      "type": "integer",
      "help": "ID of created e-mandate"
     },
     {
      "name": "payment_postback_url",
      "required": "n",
      "type": "string",
      "help": "Application url where the investor will be redirected back after emandate auth transaction (https://example.com/payment_confirmation).] Multiple authorisations can be created again"
     }
    ]
   }
  ]
 },
 "Fetch a mandate": {
  "method": "GET",
  "path": "/api/pg/mandates/:id",
  "anchor": "fetch-a-mandate",
  "tables": []
 },
 "List all mandates": {
  "method": "GET",
  "path": "/api/pg/mandates",
  "anchor": "list-all-mandates",
  "tables": []
 },
 "Create a payment": {
  "method": "POST",
  "path": "/api/pg/payments/netbanking",
  "anchor": "create-a-payment",
  "tables": [
   {
    "caption": "Parameters",
    "fields": [
     {
      "name": "amc_order_ids",
      "required": "y",
      "type": "array",
      "help": "contains the list of amc order ids. These are the old_id of purchase orders."
     },
     {
      "name": "method",
      "required": "y",
      "type": "string",
      "help": "NETBANKING or UPI"
     },
     {
      "name": "bank_account_id",
      "required": "y",
      "type": "integer",
      "help": "FP bank account old_id generated using Create Bank Account API . TPV is done based on these bank account details."
     },
     {
      "name": "payment_postback_url",
      "required": "n",
      "type": "string",
      "help": "Application url where the investor will be redirected back after payment operation (http://example.com/payment_confirmation)"
     },
     {
      "name": "provider_name",
      "required": "n",
      "type": "string",
      "enum": [
       "ONDC"
      ],
      "help": "Possible value ONDC"
     }
    ]
   }
  ]
 },
 "Fetch a payment": {
  "method": "GET",
  "path": "/api/pg/payments/:id",
  "anchor": "fetch-a-payment",
  "tables": []
 },
 "List all payments": {
  "method": "GET",
  "path": "/api/pg/payments",
  "anchor": "list-all-payments",
  "tables": []
 },
 "Fetch all folios": {
  "method": "GET",
  "path": "/v2/mf_folios",
  "anchor": "fetch-all-folios",
  "tables": [
   {
    "caption": "Query Parameters",
    "fields": [
     {
      "name": "folio_number",
      "required": "n",
      "type": "string",
      "help": "Folio number to be filtered"
     },
     {
      "name": "mf_investment_account",
      "required": "n",
      "type": "string",
      "help": "Investment Account ID Note: The response can contain 100 latest folios at max."
     }
    ]
   }
  ]
 },
 "Generate holdings report": {
  "method": "GET",
  "path": "/api/oms/reports/holdings",
  "anchor": "generate-holdings-report",
  "tables": []
 },
 "Capital gains report": {
  "method": "POST",
  "path": "/v2/transactions/reports/capital_gains",
  "anchor": "capital-gains-report",
  "tables": []
 },
 "Scheme wise returns": {
  "method": "POST",
  "path": "/v2/transactions/reports/scheme_wise_returns",
  "anchor": "scheme-wise-returns",
  "tables": []
 },
 "Investment account wise returns": {
  "method": "POST",
  "path": "/v2/transactions/reports/investment_account_wise_returns",
  "anchor": "investment-account-wise-returns",
  "tables": []
 },
 "Transaction type wise amount summary report": {
  "method": "POST",
  "path": "/v2/transactions/reports/transaction_type_wise_amount_summary",
  "anchor": "transaction-type-wise-amount-summary-report",
  "tables": [
   {
    "caption": "Filter parameters",
    "fields": [
     {
      "name": "partner",
      "required": "n",
      "type": "string",
      "help": "ARN code or RIA code as it appears against the transaction"
     },
     {
      "name": "traded_on_from",
      "required": "n",
      "type": "string",
      "help": "Default value is traded_on_to - 30 days. Date must be in yyyy-mm-dd format. All transactions processed by RTAs on or after the traded_on_from would be considered for creating this "
     },
     {
      "name": "traded_on_to",
      "required": "n",
      "type": "string",
      "help": "Default value is current date. Date must be in yyyy-mm-dd format. All transactions processed by RTAs on or before the traded_on_to would be considered for creating this report. Col"
     }
    ]
   }
  ]
 },
 "Fund scheme category wise AUM summary report": {
  "method": "POST",
  "path": "/v2/transactions/reports/fund_scheme_category_wise_aum_summary",
  "anchor": "fund-scheme-category-wise-aum-summary-report",
  "tables": [
   {
    "caption": "Filter parameters",
    "fields": [
     {
      "name": "partner",
      "required": "n",
      "type": "string",
      "help": "ARN code or RIA code as it appears against the transaction"
     },
     {
      "name": "traded_on_from",
      "required": "n",
      "type": "string",
      "help": "If traded_on_from is not specified, all transactions since inception are considered. Date must be in yyyy-mm-dd format. All transactions processed by RTAs on or after the traded_on"
     },
     {
      "name": "traded_on_to",
      "required": "n",
      "type": "string",
      "enum": [
       "equity"
      ],
      "help": "Default value is current date. The date must be in yyyy-mm-dd format. All transactions processed by RTAs on or before the traded_on_to would be considered for creating this report."
     }
    ]
   }
  ]
 },
 "Transaction list report": {
  "method": "POST",
  "path": "/v2/transactions/reports/transaction_list",
  "anchor": "transaction-list-report",
  "tables": [
   {
    "caption": "Filter parameters",
    "fields": [
     {
      "name": "partner",
      "required": "n",
      "type": "string",
      "help": "ARN code or RIA code as it appears against the transaction"
     },
     {
      "name": "traded_on_from",
      "required": "n",
      "type": "string",
      "help": "If traded_on_from is not specified, the latest 2000 transactions are considered. The date must be in yyyy-mm-dd format. All transactions processed by RTAs on or after the traded_on"
     },
     {
      "name": "traded_on_to",
      "required": "n",
      "type": "string",
      "help": "Default value is current date. The date must be in yyyy-mm-dd format. All transactions processed by RTAs on or before the traded_on_to would be considered for creating this report."
     },
     {
      "name": "primary_investor_name",
      "required": "n",
      "type": "string",
      "help": "Name of the primary investor. Any transactions are done by investors having names that contain primary_investor_name as a substring will be considered in this report. Name matching"
     },
     {
      "name": "folio_number",
      "required": "n",
      "type": "string",
      "help": "Filter transactions by folio number. The folio number should match exactly as it appears against the transaction"
     },
     {
      "name": "pan_number",
      "required": "n",
      "type": "string",
      "help": "Pan number of the primary investor. An exact case-insensitive match must happen. Columns Column Type folio_number string primary_investor_name string isin string type string amount"
     }
    ]
   }
  ]
 },
 "Investor list report": {
  "method": "POST",
  "path": "/v2/investors/reports/investor_list",
  "anchor": "investor-list-report",
  "tables": [
   {
    "caption": "Filter parameters",
    "fields": [
     {
      "name": "partner",
      "required": "y",
      "type": "string",
      "help": "ARN code or RIA of the partner Columns Column Type Description email string Email id of the investor. mobile string Mobile number of the investor. investor_name string Primary inve"
     }
    ]
   }
  ]
 },
 "Mf Purchase list report": {
  "method": "POST",
  "path": "/v2/mf_purchases/reports/mf_purchase_list",
  "anchor": "mf-purchase-list-report",
  "tables": [
   {
    "caption": "Filter parameters",
    "fields": [
     {
      "name": "ids",
      "required": "n",
      "type": "string[]",
      "help": "IDs of mf purchases."
     },
     {
      "name": "states",
      "required": "n",
      "type": "string[]",
      "help": "Supportes states are pending , confirmed , submitted , successful , failed , cancelled , refunded and reversed ."
     },
     {
      "name": "plans",
      "required": "n",
      "type": "string[]",
      "help": "Id of mf purchase plans."
     },
     {
      "name": "plan_old_ids",
      "required": "n",
      "type": "string[]",
      "help": "Old IDs of plans. Columns Column Type Description object string See details here id string See details here old_id integer See details here mf_investment_account string See details"
     }
    ]
   }
  ]
 },
 "Mf Redemption list report": {
  "method": "POST",
  "path": "/v2/mf_redemptions/reports/mf_redemption_list",
  "anchor": "mf-redemption-list-report",
  "tables": [
   {
    "caption": "Filter parameters",
    "fields": [
     {
      "name": "ids",
      "required": "n",
      "type": "string[]",
      "help": "IDs of mf redemptions."
     },
     {
      "name": "states",
      "required": "n",
      "type": "string[]",
      "help": "Supportes states are pending , confirmed , submitted , successful , failed , cancelled , refunded and reversed ."
     },
     {
      "name": "plans",
      "required": "n",
      "type": "string[]",
      "help": "Id of mf redemption plans."
     },
     {
      "name": "plan_old_ids",
      "required": "n",
      "type": "string[]",
      "help": "Old IDs of plans. Columns Column Type object string id string old_id integer mf_investment_account string folio_number string state string amount decimal redeemed_units decimal red"
     }
    ]
   }
  ]
 },
 "List all schedule queries": {
  "method": "GET",
  "path": "/v2/reports/scheduled_queries",
  "anchor": "list-all-schedule-queries",
  "tables": []
 },
 "Fetch a schedule query object": {
  "method": "GET",
  "path": "/v2/reports/scheduled_queries/:id",
  "anchor": "fetch-a-schedule-query-object",
  "tables": []
 },
 "List all schedule query runs": {
  "method": "GET",
  "path": "/v2/reports/scheduled_query_runs",
  "anchor": "list-all-schedule-query-runs",
  "tables": []
 },
 "Fetch a schedule query run object": {
  "method": "GET",
  "path": "/v2/reports/scheduled_query_runs/:id",
  "anchor": "fetch-a-schedule-query-run-object",
  "tables": []
 },
 "Order Simulation": {
  "method": "POST",
  "path": "/api/oms/simulate/orders/{amc_order_id}",
  "anchor": "order-simulation",
  "tables": [
   {
    "caption": "Simulate Order Request Params",
    "fields": [
     {
      "name": "amc_order_id",
      "required": "y",
      "type": "integer",
      "help": "valid order id . You can use any of the id from the order object( old_id or id )"
     },
     {
      "name": "status",
      "required": "y",
      "type": "string",
      "help": "PAYMENT_CONFIRMED, SUBMITTED, SUCCESSFUL, FAILED and REVERSED are only allowed"
     }
    ]
   }
  ]
 },
 "Payment Simulation": {
  "method": "POST",
  "path": "/api/pg/simulate/payments/{payment_id}",
  "anchor": "payment-simulation",
  "tables": [
   {
    "caption": "Simulate Payment Request Params",
    "fields": [
     {
      "name": "payment_id",
      "required": "y",
      "type": "integer",
      "help": "valid payment id"
     },
     {
      "name": "status",
      "required": "y",
      "type": "string",
      "help": "SUBMITTED, APPROVED, REJECTED, INITIATED, PENDING, TIMEDOUT, SUCCESS and FAILED are only allowed"
     }
    ]
   }
  ]
 },
 "Mandate Simulation": {
  "method": "POST",
  "path": "/api/pg/simulate/mandates/{mandate_id}",
  "anchor": "mandate-simulation",
  "tables": [
   {
    "caption": "Simulate Mandate Request Params",
    "fields": [
     {
      "name": "mandate_id",
      "required": "y",
      "type": "integer",
      "help": "valid mandate id"
     },
     {
      "name": "status",
      "required": "y",
      "type": "string",
      "help": "CREATED, SUBMITTED, APPROVED, RECEIVED and REJECTED are only allowed Transactions Representation of transactions populated and processed from the RTA reverse feeds which have been "
     }
    ]
   }
  ]
 },
 "List all transactions": {
  "method": "GET",
  "path": "/transactions",
  "anchor": "list-all-transactions",
  "tables": [
   {
    "caption": "ARGUMENTS",
    "fields": [
     {
      "name": "folios",
      "required": "y",
      "type": "list",
      "help": "multiple folio_numbers separated by a comma"
     },
     {
      "name": "types",
      "required": "n",
      "type": "list",
      "help": "valid transaction types separated by a comma"
     },
     {
      "name": "from",
      "required": "n",
      "type": "string",
      "help": "from date in yyyy-MM-dd"
     },
     {
      "name": "to",
      "required": "n",
      "type": "string",
      "help": "to date in yyyy-MM-dd Note: Following table describes the behavior of API depending on the values of from and to date. from to Behavior Null Null All transactions of the given foli"
     }
    ]
   }
  ]
 },
 "Fetch an event": {
  "method": "GET",
  "path": "/v2/events/:id",
  "anchor": "fetch-an-event",
  "tables": [
   {
    "caption": "ARGUMENTS",
    "fields": [
     {
      "name": "id",
      "required": "y",
      "type": "string",
      "help": "ID of an event RESPONSE Single event object (The example response contains event of kyc_request object, though in actual response you will get the complete object of kyc_request, w"
     }
    ]
   }
  ]
 },
 "List all Events": {
  "method": "GET",
  "path": "/v2/events",
  "anchor": "list-all-events",
  "tables": [
   {
    "caption": "Query parameters",
    "fields": [
     {
      "name": "type",
      "required": "n",
      "type": "string",
      "help": "Type of the event. Valid values: kyc_request.pending , kyc_request.esign_required , kyc_request.submitted , kyc_request.successful , kyc_request.rejected , kyc_request.expired mf_p"
     }
    ]
   }
  ]
 },
 "Create a notification webhook": {
  "method": "POST",
  "path": "/v2/notification_webhooks",
  "anchor": "create-a-notification-webhook",
  "tables": [
   {
    "caption": "Query Parameters",
    "fields": [
     {
      "name": "url",
      "required": "y",
      "type": "string",
      "help": "Valid HTTP url to which we can POST"
     },
     {
      "name": "event",
      "required": "y",
      "type": "string",
      "help": "Valid values: Refer to Event Object -> \"type\" for valid values"
     },
     {
      "name": "status",
      "required": "y",
      "type": "string",
      "help": "Valid values: enabled , disabled"
     }
    ]
   }
  ]
 },
 "List all Notification Webhooks": {
  "method": "GET",
  "path": "/v2/notification_webhooks",
  "anchor": "list-all-notification-webhooks",
  "tables": [
   {
    "caption": "Query parameters",
    "fields": [
     {
      "name": "event",
      "required": "n",
      "type": "string",
      "help": "Type of the event. Refer to Event Object -> \"type\" for valid values` RESPONSE List of notification_webhook objects"
     }
    ]
   }
  ]
 },
 "Fetch a notification webhook": {
  "method": "GET",
  "path": "/v2/notification_webhooks/ntwh_1ba0cef477784cc98385a80a6fc862de",
  "anchor": "fetch-a-notification-webhook",
  "tables": [
   {
    "caption": "ARGUMENTS",
    "fields": [
     {
      "name": "id",
      "required": "y",
      "type": "string",
      "help": "ID of an notification_webhook RESPONSE Single notification_webhook object"
     }
    ]
   }
  ]
 },
 "Update a notification webhook": {
  "method": "PUT",
  "path": "/v2/notification_webhooks/:id",
  "anchor": "update-a-notification-webhook",
  "tables": [
   {
    "caption": "Query Parameters",
    "fields": [
     {
      "name": "url",
      "required": "y",
      "type": "string",
      "help": "Valid HTTP url to which we can POST"
     },
     {
      "name": "status",
      "required": "y",
      "type": "string",
      "help": "Valid values: enabled , disabled Errors Validation Error: { \"error\" : { \"status\" : 400 , \"code\" : null , \"message\" : \"some description message\" , \"errors\" : [ { \"field\" : \"name\" , "
     }
    ]
   }
  ]
 }
}
