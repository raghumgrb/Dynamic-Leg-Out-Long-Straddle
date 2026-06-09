# Invoice Extraction — Power Automate Desktop Workflow

Automates extraction of key fields from PDF / image invoices into Excel.

## Fields Extracted

| Column | Field | Example |
|--------|-------|---------|
| A | Invoice Number | INV-2024-001 |
| B | Invoice Date | 15/03/2024 |
| C | Vendor Name | ABC Technologies Pvt. Ltd. |
| D | Vendor Address | 12, MG Road, Bengaluru – 560001 |
| E | GST Number | 29ABCDE1234F1Z5 |
| F | Invoice Amount | 118000.00 |
| G | SAC Code | 998314 |
| H | LUT Number | AD290124012345I |
| I | LUT Date | 01/04/2024 |
| J | Source File | invoice_001.pdf |
| K | Extraction Status | Success / Error message |

---

## Files in This Repository

| File | Purpose |
|------|---------|
| `Invoice_Extraction_Workflow.robin` | Main PAD workflow — import this into Power Automate Desktop |
| `Excel_Macro_Helper.bas` | VBA macros for auto-formatting the output workbook |
| `create_excel_template.py` | One-time Python script to create the Excel template |

---

## Prerequisites

1. **Windows 10/11** with **Power Automate Desktop** installed (free with Microsoft 365 or standalone).
2. **Microsoft Excel** (2016 or later).
3. *(Optional)* **Python 3.8+** and `openpyxl` if you want to auto-generate the Excel template.
4. Invoices as **PDF**, **JPG**, or **PNG** files.

---

## Folder Structure to Create

```
C:\Invoices\
├── Input\        ← Drop invoice PDFs/images here
├── Output\
│   └── Invoice_Data.xlsx   ← Created by template script or PAD
├── Processed\    ← Successfully processed invoices moved here
└── Errors\       ← Invoices that failed extraction moved here
```

Create the folders:
```bat
mkdir "C:\Invoices\Input"
mkdir "C:\Invoices\Output"
mkdir "C:\Invoices\Processed"
mkdir "C:\Invoices\Errors"
```

---

## Setup Steps

### Step 1 — Create the Excel Template (optional but recommended)

```bash
pip install openpyxl
python create_excel_template.py
```

Or manually open Excel and create `C:\Invoices\Output\Invoice_Data.xlsx`.

### Step 2 — Add VBA Macros to the Workbook

1. Open `Invoice_Data.xlsx`.
2. Press **Alt + F11** to open the VBA editor.
3. Click **Insert → Module**.
4. Paste the contents of `Excel_Macro_Helper.bas`.
5. Save the file as **Excel Macro-Enabled Workbook (`.xlsm`)**.
   > Update `ExcelFilePath` in the `.robin` file to end with `.xlsm` if you do this.

### Step 3 — Import the Workflow into Power Automate Desktop

1. Open **Power Automate Desktop**.
2. Click **New flow** → give it a name like *Invoice Extractor*.
3. In the flow editor go to **⋮ (More options) → Import from .robin file**.
4. Select `Invoice_Extraction_Workflow.robin`.
5. The flow will open with all actions loaded.

### Step 4 — Adjust the Configuration Variables

At the top of the imported flow, update the four `SET` variables:

| Variable | Default | Change to |
|----------|---------|-----------|
| `InvoiceFolder` | `C:\Invoices\Input` | Your input folder |
| `ExcelFilePath` | `C:\Invoices\Output\Invoice_Data.xlsx` | Your output file |
| `ProcessedFolder` | `C:\Invoices\Processed` | Your processed folder |
| `ErrorFolder` | `C:\Invoices\Errors` | Your error folder |

### Step 5 — Run the Flow

1. Copy your invoice PDFs into `C:\Invoices\Input\`.
2. Click **Run** (▶) in Power Automate Desktop.
3. The flow will extract all fields and write them to Excel.
4. Processed files are moved to `Processed\`; failed ones go to `Errors\`.

---

## How Extraction Works

The workflow uses **regex patterns** on the raw text from each invoice:

| Field | Detection Strategy |
|-------|--------------------|
| Invoice Number | Looks for keywords `Invoice No`, `Invoice #`, `Inv No` |
| Invoice Date | Looks for `Invoice Date`, `Date of Invoice`, `Bill Date` |
| Vendor Name | Looks for `Bill From`, `Vendor Name`, `Supplier Name`; falls back to first line |
| Vendor Address | Looks for `Address`, `Registered Office`; captures up to 3 lines |
| GST Number | Strict Indian GSTIN regex: `\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]` |
| Invoice Amount | Looks for `Grand Total`, `Total Amount`, `Amount Due` |
| SAC Code | Looks for `SAC Code` label; fallback to standalone 6-digit code starting with `99` |
| LUT Number | Looks for `LUT No`, `LUT Number`, `Letter of Undertaking` |
| LUT Date | Looks for `LUT Date`, `LUT Dt` |

---

## Improving Accuracy

- **Low accuracy on scanned PDFs** → Enable OCR mode or use Adobe Acrobat to OCR the PDF before processing.
- **Missing fields** → Open the `.robin` file and refine the regex for your specific invoice format.
- **Multi-vendor invoices** → Add an extra `Text.RegExMatch` block per vendor-specific pattern.
- **Structured PDFs** → Consider using the **AI Builder** Document Processing model inside Power Automate for higher accuracy without regex tuning.

---

## Scheduling (Optional)

To run the workflow automatically every day:

1. In Power Automate Desktop go to the flow → **⋮ → Schedule**.
2. Set a daily trigger time (e.g., 9:00 AM).
3. Ensure the PC is on and logged in at that time.

Alternatively, create a **Power Automate Cloud** flow with a scheduled trigger that calls this Desktop flow.

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| `PDF.ExtractTextFromPDF` returns empty text | PDF is scanned — use OCR action instead |
| GST Number not found | Check if GSTIN is in image/table; may need OCR |
| Excel not saving | Ensure Excel file is not open in another process |
| Wrong vendor name captured | Add a `SET VendorName = ""` override for that specific file |
