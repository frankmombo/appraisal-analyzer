# AppKings Appraisal Analyzer Tool

## 📋 Overview
A standalone web application for analyzing employee performance appraisal data from Excel files and generating comprehensive reports with charts.

## 🚀 Quick Start

### Option 1: Open Directly in Browser
1. Simply double-click `index.html`
2. Your default browser will open the application
3. No installation or server required!

### Option 2: Use a Local Server (Recommended for full functionality)
If you want to run it through a local server:

```bash
# Using Python 3
python -m http.server 8000

# Then open in browser:
http://localhost:8000
```

## 📁 File Requirements

Your Excel appraisal files should have this structure:
- Row 6 (index 5): Employee name in column B
- Row 7 (index 6): Job title in column B
- A column header containing "Supervisor Rating"
- Rating values (1-5) in the Supervisor Rating column

The same format as your current appraisal files from AppKings.

## 🎯 How to Use

### Step 1: Upload Files
- Drag and drop Excel files (.xlsx or .xls) into the upload area
- OR click "Select Files" to browse
- You can upload multiple files at once
- Remove unwanted files by clicking the ✕ button

### Step 2: Analyze
- Click "🔍 Analyze Data" button
- The tool will process all files and extract supervisor ratings
- Analysis typically takes 2-5 seconds

### Step 3: View Results
The tool displays:
- **Summary Statistics**: Total employees, averages, highest/lowest ratings
- **5 Interactive Charts**:
  1. Overall Performance Rankings (horizontal bar chart)
  2. Performance Distribution (pie chart)
  3. Role-Based Comparison (developers vs consultants)
  4. BC Developers Individual Performance
  5. BC Consultants Individual Performance
- **Detailed Rankings Table**: Complete employee data with performance levels

### Step 4: Export
Choose your export format:
- **📄 Download as PDF**: Complete report with all charts
- **📝 Download as Word**: Text-based report (charts download separately)
- **🖼️ Download Charts Only**: Individual PNG images of each chart

## 🎨 Features

### Automatic Analysis
- ✅ Extracts employee names and job titles
- ✅ Calculates average, min, and max supervisor ratings
- ✅ Separates BC Developers from BC Consultants
- ✅ Generates performance levels (Excellent, Very Good, Good, Needs Improvement)
- ✅ Creates distribution statistics

### Visual Reports
- ✅ Color-coded charts (green for very good, yellow for good, orange for needs improvement)
- ✅ Responsive design works on desktop, tablet, and mobile
- ✅ Professional color scheme matching AppKings branding
- ✅ Interactive charts with hover tooltips

### Data Security
- ✅ 100% client-side processing - no data sent to servers
- ✅ All analysis happens in your browser
- ✅ Your data never leaves your computer
- ✅ Works completely offline after initial load

## 📊 Performance Levels

The tool categorizes ratings as:
- **EXCELLENT**: 4.5 - 5.0 (Green badge)
- **VERY GOOD**: 3.5 - 4.49 (Light green badge)
- **GOOD**: 2.5 - 3.49 (Yellow badge)
- **NEEDS IMPROVEMENT**: 0 - 2.49 (Orange badge)

## 🔧 Technical Details

### Technologies Used
- Pure HTML5, CSS3, JavaScript (no framework needed)
- SheetJS (xlsx.js) for Excel file reading
- Chart.js for data visualization
- jsPDF for PDF generation
- html2canvas for chart rendering

### Browser Compatibility
- ✅ Chrome/Edge (recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Opera

### File Size Limits
- Can handle 50+ Excel files simultaneously
- Each file should be under 10MB
- Processes 100+ employees efficiently

## 📝 Usage Tips

1. **Consistent File Format**: Ensure all Excel files follow the same structure
2. **File Naming**: Use descriptive names (e.g., "Employee_Name.xlsx")
3. **Data Validation**: Check that supervisor ratings are numeric (1-5)
4. **Batch Processing**: Upload all files at once for faster analysis
5. **Chart Export**: Download charts as PNG for use in presentations

## 🐛 Troubleshooting

### Charts not displaying?
- Refresh the page and try again
- Check browser console for errors (F12)
- Ensure files are valid Excel format

### Employee names showing as "Unknown"?
- Check that employee name is in cell B6
- Verify cell is not empty or contains formula

### Ratings not found?
- Ensure column header contains "Supervisor Rating"
- Check that ratings are numeric values (not text)
- Verify ratings are in the correct column

### Export not working?
- Allow pop-ups in browser settings
- Check download folder permissions
- Try a different browser

## 📞 Support

For issues or questions:
1. Check this README first
2. Review the console log (F12 in browser)
3. Ensure file format matches requirements
4. Contact your IT administrator

## 🎓 Advanced Usage

### Customizing Colors
Edit the color codes in `analyzer.js`:
- Line ~320: Chart background colors
- Line ~380: Performance level colors

### Adding More Charts
Add new chart creation code in the `createCharts()` function in `analyzer.js`

### Modifying Export Format
Update the `exportToPDF()` or `exportToWord()` functions for custom formatting

## 📜 Version History

**Version 1.0** (Current)
- Initial release
- Support for BC Developer and BC Consultant roles
- 5 chart types
- PDF and text export
- Drag-and-drop file upload

## 🔐 Privacy & Security

- No external API calls
- No data storage
- No cookies or tracking
- All processing happens locally
- Source code is visible and auditable

## 💡 Future Enhancements (Planned)

- [ ] Full Word document export with embedded charts
- [ ] Custom date range filtering
- [ ] Comparison with previous years
- [ ] Email report functionality
- [ ] Print-friendly layouts
- [ ] Dark mode theme

---

**Made for AppKings Solutions Ltd**
Internal Tool - For Official Use Only
