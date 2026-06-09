
"""
Creates the Invoice_Data.xlsx template with headers, column widths,
and formatting so the Power Automate Desktop workflow has a ready file.

Run once:  python create_excel_template.py
Requires:  pip install openpyxl
"""

from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

HEADERS = [
    ("Invoice Number",  18),
    ("Invoice Date",    14),
    ("Vendor Name",     30),
    ("Vendor Address",  40),
    ("GST Number",      20),
    ("Invoice Amount",  16),
    ("SAC Code",        12),
    ("LUT Number",      20),
    ("LUT Date",        14),
    ("Source File",     30),
    ("Extraction Status", 20),
]

HEADER_FILL  = PatternFill("solid", fgColor="1F4E79")
HEADER_FONT  = Font(bold=True, color="FFFFFF", name="Calibri", size=11)
HEADER_ALIGN = Alignment(horizontal="center", vertical="center", wrap_text=True)
THIN_BORDER  = Border(
    left=Side(style="thin"), right=Side(style="thin"),
    top=Side(style="thin"), bottom=Side(style="thin"),
)

OUTPUT_PATH = "C:/Invoices/Output/Invoice_Data.xlsx"   # adjust if needed


def create_template(output_path: str = OUTPUT_PATH) -> None:
    wb = Workbook()
    ws = wb.active
    ws.title = "Invoice Data"
    ws.row_dimensions[1].height = 30

    for col_idx, (header, width) in enumerate(HEADERS, start=1):
        col_letter = get_column_letter(col_idx)
        cell = ws.cell(row=1, column=col_idx, value=header)
        cell.font   = HEADER_FONT
        cell.fill   = HEADER_FILL
        cell.alignment = HEADER_ALIGN
        cell.border = THIN_BORDER
        ws.column_dimensions[col_letter].width = width

    ws.freeze_panes = "A2"
    ws.auto_filter.ref = f"A1:{get_column_letter(len(HEADERS))}1"

    wb.save(output_path)
    print(f"Template saved to: {output_path}")


if __name__ == "__main__":
    import sys
    path = sys.argv[1] if len(sys.argv) > 1 else OUTPUT_PATH
    create_template(path)
