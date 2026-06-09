
' ============================================================
' VBA Macro Helper for Invoice Data Excel Workbook
' How to use: Press Alt+F11 in Excel, insert a new Module,
'             paste this code, then save the workbook as .xlsm
' ============================================================

Sub Auto_Format_Columns()
    ' Called by Power Automate Desktop after all rows are written
    Dim ws As Worksheet
    Set ws = ActiveWorkbook.Sheets(1)

    ' Auto-fit all used columns
    ws.UsedRange.Columns.AutoFit

    ' Bold the header row
    With ws.Rows(1)
        .Font.Bold = True
        .Interior.Color = RGB(31, 78, 121)   ' Dark blue background
        .Font.Color = RGB(255, 255, 255)      ' White text
    End With

    ' Freeze top row
    ws.Activate
    ActiveWindow.SplitRow = 1
    ActiveWindow.FreezePanes = True

    ' Add auto-filter to header
    ws.Rows(1).AutoFilter

    ' Format Amount column (F) as currency
    Dim lastRow As Long
    lastRow = ws.Cells(ws.Rows.Count, 1).End(xlUp).Row
    If lastRow > 1 Then
        ws.Range("F2:F" & lastRow).NumberFormat = "#,##0.00"
    End If

    ' Highlight rows where extraction is incomplete (any empty cell A-I)
    Dim i As Long
    For i = 2 To lastRow
        Dim incomplete As Boolean
        incomplete = False
        Dim j As Integer
        For j = 1 To 9
            If Trim(ws.Cells(i, j).Value) = "" Then
                incomplete = True
                Exit For
            End If
        Next j
        If incomplete Then
            ws.Range(ws.Cells(i, 1), ws.Cells(i, 11)).Interior.Color = RGB(255, 235, 156)
        End If
    Next i

    MsgBox "Formatting complete. " & (lastRow - 1) & " invoice(s) in workbook.", _
           vbInformation, "Invoice Extractor"
End Sub


Sub Clear_All_Data()
    ' Utility: clears all data rows but keeps the header
    Dim ws As Worksheet
    Set ws = ActiveWorkbook.Sheets(1)
    Dim lastRow As Long
    lastRow = ws.Cells(ws.Rows.Count, 1).End(xlUp).Row
    If lastRow > 1 Then
        ws.Rows("2:" & lastRow).Delete Shift:=xlUp
    End If
    MsgBox "All data rows cleared.", vbInformation, "Invoice Extractor"
End Sub


Sub Export_To_CSV()
    ' Saves a copy of the current sheet as CSV for other systems
    Dim csvPath As String
    csvPath = Left(ActiveWorkbook.FullName, InStrRev(ActiveWorkbook.FullName, ".") - 1) & ".csv"
    ActiveWorkbook.ActiveSheet.Copy
    ActiveWorkbook.SaveAs Filename:=csvPath, FileFormat:=xlCSV
    ActiveWorkbook.Close False
    MsgBox "CSV exported to:" & vbCrLf & csvPath, vbInformation, "Invoice Extractor"
End Sub
