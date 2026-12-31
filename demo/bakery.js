// The made-up bakery that comes with Stella Books (accounting-engine/app/services/example_client.py), as the engine has it. Amounts in cents.
// accounting-engine/tests/test_website_demo.py works every figure out again in the engine and fails when one here is another.
export default {
  "year": 2026,
  "entries": 170,
  "accounts": {
    "1010": {"name": "Checking Account", "kind": "own", "amount": 1477661},
    "1100": {"name": "Accounts Receivable", "kind": "own", "amount": 457000},
    "1200": {"name": "Inventory", "kind": "own", "amount": 360000},
    "1500": {"name": "Equipment", "kind": "own", "amount": 4200000},
    "1510": {"name": "Accumulated Depreciation", "kind": "own", "amount": -2100000},
    "2000": {"name": "Accounts Payable", "kind": "owe", "amount": 894050},
    "2300": {"name": "Loan Payable", "kind": "owe", "amount": 1665000},
    "3000": {"name": "Owner Equity", "kind": "equity", "amount": 100000},
    "3100": {"name": "Owner Draws", "kind": "equity", "amount": -1800000},
    "3900": {"name": "Retained Earnings", "kind": "equity", "amount": 1800000},
    "4000": {"name": "Sales Revenue", "kind": "income", "amount": 28336620},
    "4100": {"name": "Service Revenue", "kind": "income", "amount": 801000},
    "5000": {"name": "Cost of Goods Sold", "kind": "cost", "amount": 6840525},
    "6000": {"name": "Payroll Expense", "kind": "cost", "amount": 6768000},
    "6010": {"name": "Officer Compensation", "kind": "cost", "amount": 5400000},
    "6020": {"name": "Payroll Taxes", "kind": "cost", "amount": 930852},
    "6100": {"name": "Rent Expense", "kind": "cost", "amount": 3180000},
    "6110": {"name": "Repairs and Maintenance", "kind": "cost", "amount": 1006840},
    "6200": {"name": "Utilities Expense", "kind": "cost", "amount": 497896},
    "6310": {"name": "Card Processing Fees", "kind": "cost", "amount": 763361},
    "6600": {"name": "Insurance", "kind": "cost", "amount": 1110000},
    "6610": {"name": "Meals", "kind": "cost", "amount": 29735},
    "6620": {"name": "Travel", "kind": "cost", "amount": 68400},
    "6630": {"name": "Software and Subscriptions", "kind": "cost", "amount": 81400},
    "6640": {"name": "Contract Labor", "kind": "cost", "amount": 630000},
    "6650": {"name": "Professional Fees", "kind": "cost", "amount": 95000},
    "8000": {"name": "Interest Expense", "kind": "cost", "amount": 0}
  },
  "rows": [
    {"id": "health", "entry": "JE-00006", "date": "2026-01-06", "text": "Health plan, M. Torres", "account": "6600", "amount": 64000, "times": 12},
    {"id": "interest", "entry": "JE-00007", "date": "2026-01-15", "text": "Loan payment, Poudre Valley Community Bank", "account": "2300", "amount": 61250, "times": 12},
    {"id": "w9", "entry": "JE-00009", "date": "2026-01-25", "text": "Bill LO-01 - Luis Ortega", "account": "6640", "amount": 52500, "times": 12},
    {"id": "ski", "entry": "JE-00156", "date": "2026-02-16", "text": "VAIL RESORTS LODGING", "account": "6620", "amount": 68400, "times": 1},
    {"id": "hartwell", "entry": "JE-00159", "date": "2026-03-11", "text": "Hartwell CPA, last year's return", "account": "6650", "amount": 95000, "times": 1},
    {"id": "seal", "entry": "JE-00158", "date": "2026-04-09", "text": "Oven door seal and labor, Rocky Mountain Repair", "account": "6110", "amount": 26840, "times": 1},
    {"id": "oven", "entry": "JE-00157", "date": "2026-06-14", "text": "Peak Restaurant Equipment, oven", "account": "6110", "amount": 980000, "times": 1},
    {"id": "dinner", "entry": "JE-00161", "date": "2026-07-19", "text": "Dinner with Mesa Coffee's buyer", "account": "6610", "amount": 14275, "times": 1},
    {"id": "flour1", "entry": "JE-00117", "date": "2026-09-12", "text": "Bill FR-2091 - Front Range Flour Co", "account": "5000", "amount": 128460, "times": 1},
    {"id": "flour", "entry": "JE-00155", "date": "2026-09-15", "text": "Bill 2091 - Front Range Flour Co", "account": "5000", "amount": 128460, "times": 1},
    {"id": "pta", "entry": "JE-00168", "date": "2026-10-02", "text": "Deposit, Linden Elementary PTA", "account": "4000", "amount": 64000, "times": 1},
    {"id": "payroll", "entry": "JE-00120", "date": "2026-10-28", "text": "Payroll, October", "account": "6010", "amount": 1106642, "times": 1}
  ],
  "fixes": {
    "oven": {"month": 6, "lines": [["1500", 980000], ["6110", -980000]]},
    "interest": {"month": 12, "lines": [["8000", 153872], ["2300", -153872]]},
    "flour": {"month": 12, "lines": [["2000", 128460], ["5000", -128460]]},
    "ski": {"month": 2, "lines": [["3100", 68400], ["6620", -68400]]},
    "pta": {"month": 10, "lines": [["4000", 64000], ["1100", -64000]], "entries": 2},
    "health": {"month": 12, "lines": [["6010", 768000], ["6600", -768000]]}
  },
  "form": [
    ["1a", "Gross receipts or sales", ["4000", "4100"]],
    ["2", "Cost of goods sold", ["5000"]],
    ["7", "Compensation of officers", ["6010"]],
    ["8", "Salaries and wages", ["6000"]],
    ["9", "Repairs and maintenance", ["6110"]],
    ["11", "Rents", ["6100"]],
    ["12", "Taxes and licenses", ["6020"]],
    ["13", "Interest", ["8000"]],
    ["20", "Other deductions (attach statement)", ["6200", "6310", "6600", "6610", "6620", "6630", "6640", "6650"]]
  ],
  "months": [["2026-01", 1984015, 2102126], ["2026-02", 1939040, 2125852], ["2026-03", 2145580, 2255371], ["2026-04", 2201825, 2194996], ["2026-05", 2695075, 2237007], ["2026-06", 2387760, 3197358], ["2026-07", 2214030, 2193310], ["2026-08", 2196285, 2175943], ["2026-09", 2374545, 1882218], ["2026-10", 2750890, 2273793], ["2026-11", 3124520, 2388842], ["2026-12", 3124055, 2375193]],
  "steps": [["before", 1735611, 1665000], ["oven", 2715611, 1665000], ["loan_interest", 2561739, 1818872], ["duplicate_bill", 2690199, 1818872], ["ski", 2758599, 1818872], ["paid_invoice", 2694599, 1818872], ["health", 2694599, 1818872]],
  "printed": {
    "before": {"1a": 291376, "2": 68405, "3": 222971, "6": 222971, "7": 54000, "8": 67680, "9": 10068, "11": 31800, "12": 9309, "20": 32758, "21": 205615, "22": 17356},
    "after": {"1a": 290736, "2": 67121, "3": 223615, "6": 223615, "7": 61680, "8": 67680, "9": 268, "11": 31800, "12": 9309, "13": 1539, "20": 24394, "21": 196670, "22": 26945}
  },
  "k1": {
    "before": {"1": 17356, "16D": 18000},
    "after": {"1": 26945, "16D": 18684}
  },
  "refused": {
    "post": [403, "Role 'ai_agent' is not permitted to 'post_entry'."],
    "pay_bill": [403, "Role 'ai_agent' is not permitted to 'manage_parties'."],
    "delete_entry": [405, "Method Not Allowed"],
    "send_email": [403, "Role 'ai_agent' is not permitted to 'send_communication'."],
    "unbalanced": [422, "Unbalanced entry: total debits 100.00 must equal total credits 90.00."],
    "sign_off": [403, "Practices belong to signed-in people."]
  },
  "papers": {
    "oven": ["Peak Restaurant Equipment, Denver", "Invoice 30418, June 14, 2026", "", "Sold to: Juniper Street Bakery, Inc.", "1 double deck oven, model PD-60, new", "Delivered and in use June 14", "Price, delivery and setup: 9,800.00", "Paid by check"],
    "loan": ["Poudre Valley Community Bank", "Year-end statement for 2026, equipment loan 20-1187", "", "Borrower: Juniper Street Bakery, Inc.", "Principal owed on January 1: 24,000.00", "Payments received, 12 of 612.50: 7,350.00", "Of these, interest: 1,538.72", "Of these, principal: 5,811.28", "Principal owed on December 31: 18,188.72"],
    "payroll": ["Payroll summary by employee", "Juniper Street Bakery, Inc., 2026", "", "Maya Torres, president: 54,000.00", "Four other employees together: 67,680.00", "Health premiums the company paid for Maya Torres, not included above: 7,680.00"],
    "letter": ["EXAMPLE. A made-up letter in the style of an IRS notice, for practice only.", "", "Notice CP161 (example)", "Date of the letter: 2026-11-07", "Juniper Street Bakery, Inc.", "Form 941, period ending June 30, 2026", "", "Our records show an amount due of 412.17:", "  Tax you owe: 384.60", "  Failure-to-deposit penalty: 19.23", "  Interest: 8.34", "Please pay by 2026-11-28, or write to us by then if you disagree."],
    "email": ["From: Maya Torres, Juniper Street Bakery", "Subject: year end", "", "Hi, here is what I have so far. The oven is the big one this year.", "Can the bakery deduct my health insurance? It has been paying it.", "Luis did the cakes again. I don't think I ever got a form from him.", "The ski weekend was on the wrong card, sorry, that was ours.", "Tell me what else you need. Maya"]
  }
};
