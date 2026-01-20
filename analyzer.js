// Global variables
let uploadedFiles = [];
let analysisData = null;
let charts = [];

// Initialize event listeners
document.addEventListener('DOMContentLoaded', function() {
    const fileInput = document.getElementById('fileInput');
    const uploadSection = document.getElementById('uploadSection');

    fileInput.addEventListener('change', handleFileSelect);

    // Drag and drop handlers
    uploadSection.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadSection.classList.add('dragover');
    });

    uploadSection.addEventListener('dragleave', () => {
        uploadSection.classList.remove('dragover');
    });

    uploadSection.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadSection.classList.remove('dragover');
        handleFileSelect({ target: { files: e.dataTransfer.files } });
    });
});

function handleFileSelect(event) {
    const files = Array.from(event.target.files);
    
    files.forEach(file => {
        if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
            if (!uploadedFiles.find(f => f.name === file.name)) {
                uploadedFiles.push(file);
            }
        }
    });

    displayFileList();
    document.getElementById('analyzeBtn').disabled = uploadedFiles.length === 0;
}

function displayFileList() {
    const fileList = document.getElementById('fileList');
    
    if (uploadedFiles.length === 0) {
        fileList.innerHTML = '';
        return;
    }

    fileList.innerHTML = '<h4 style="margin-bottom: 10px; color: #366092;">Selected Files:</h4>';
    
    uploadedFiles.forEach((file, index) => {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.innerHTML = `
            <span class="name">📄 ${file.name}</span>
            <span class="remove" onclick="removeFile(${index})" title="Remove">✕</span>
        `;
        fileList.appendChild(fileItem);
    });
}

function removeFile(index) {
    uploadedFiles.splice(index, 1);
    displayFileList();
    document.getElementById('analyzeBtn').disabled = uploadedFiles.length === 0;
}

function clearAll() {
    uploadedFiles = [];
    analysisData = null;
    charts = [];
    
    displayFileList();
    document.getElementById('fileInput').value = '';
    document.getElementById('analyzeBtn').disabled = true;
    document.getElementById('resultsSection').style.display = 'none';
}

async function analyzeFiles() {
    document.getElementById('loading').style.display = 'block';
    document.getElementById('resultsSection').style.display = 'none';

    try {
        const allEmployees = [];

        for (const file of uploadedFiles) {
            const data = await readExcelFile(file);
            if (data) {
                allEmployees.push(data);
            }
        }

        if (allEmployees.length === 0) {
            alert('No valid appraisal data found in the uploaded files.');
            document.getElementById('loading').style.display = 'none';
            return;
        }

        // Process and analyze data
        analysisData = processEmployeeData(allEmployees);
        
        // Display results
        displayResults(analysisData);

    } catch (error) {
        console.error('Error analyzing files:', error);
        alert('Error processing files. Please check the console for details.');
    }

    document.getElementById('loading').style.display = 'none';
}

function readExcelFile(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            try {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: 'array' });
                const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
                const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });

                // Extract employee info and supervisor ratings
                const employeeName = (jsonData[5] && jsonData[5][1]) ? 
                    String(jsonData[5][1]).toUpperCase().trim() : 
                    file.name.replace('.xlsx', '').replace('.xls', '').replace(/_/g, ' ').toUpperCase();
                
                const jobTitle = (jsonData[6] && jsonData[6][1]) ? String(jsonData[6][1]) : 'Unknown';

                // Find supervisor rating column
                let supervisorRatings = [];
                for (let i = 0; i < jsonData.length; i++) {
                    const row = jsonData[i];
                    if (row && row.some(cell => String(cell).includes('Supervisor Rating'))) {
                        // Found header row, extract ratings from subsequent rows
                        const supervisorColIndex = row.findIndex(cell => String(cell).includes('Supervisor Rating'));
                        
                        for (let j = i + 1; j < jsonData.length; j++) {
                            const rating = jsonData[j][supervisorColIndex];
                            if (rating && !isNaN(rating) && rating > 0) {
                                supervisorRatings.push(parseFloat(rating));
                            }
                        }
                        break;
                    }
                }

                if (supervisorRatings.length === 0) {
                    console.warn(`No supervisor ratings found in ${file.name}`);
                    resolve(null);
                    return;
                }

                const avgRating = supervisorRatings.reduce((a, b) => a + b, 0) / supervisorRatings.length;
                const minRating = Math.min(...supervisorRatings);
                const maxRating = Math.max(...supervisorRatings);

                resolve({
                    name: employeeName,
                    jobTitle: jobTitle,
                    avgRating: avgRating,
                    minRating: minRating,
                    maxRating: maxRating,
                    numRatings: supervisorRatings.length
                });

            } catch (error) {
                console.error(`Error processing ${file.name}:`, error);
                resolve(null);
            }
        };

        reader.onerror = function(error) {
            console.error(`Error reading ${file.name}:`, error);
            resolve(null);
        };

        reader.readAsArrayBuffer(file);
    });
}

function processEmployeeData(employees) {
    // Sort by average rating
    employees.sort((a, b) => b.avgRating - a.avgRating);

    // Separate by role
    const developers = employees.filter(e => e.jobTitle.includes('Developer'));
    const consultants = employees.filter(e => e.jobTitle.includes('Consultant'));

    // Calculate statistics
    const avgRating = employees.reduce((sum, e) => sum + e.avgRating, 0) / employees.length;
    const devAvg = developers.length > 0 ? 
        developers.reduce((sum, e) => sum + e.avgRating, 0) / developers.length : 0;
    const conAvg = consultants.length > 0 ? 
        consultants.reduce((sum, e) => sum + e.avgRating, 0) / consultants.length : 0;

    // Distribution
    const excellent = employees.filter(e => e.avgRating >= 4.5).length;
    const veryGood = employees.filter(e => e.avgRating >= 3.5 && e.avgRating < 4.5).length;
    const good = employees.filter(e => e.avgRating >= 2.5 && e.avgRating < 3.5).length;
    const needsImprovement = employees.filter(e => e.avgRating < 2.5).length;

    return {
        employees,
        developers,
        consultants,
        stats: {
            total: employees.length,
            avgRating: avgRating.toFixed(2),
            devCount: developers.length,
            devAvg: devAvg.toFixed(2),
            conCount: consultants.length,
            conAvg: conAvg.toFixed(2),
            highest: Math.max(...employees.map(e => e.avgRating)).toFixed(2),
            lowest: Math.min(...employees.map(e => e.avgRating)).toFixed(2)
        },
        distribution: { excellent, veryGood, good, needsImprovement }
    };
}

function displayResults(data) {
    // Clear existing charts
    charts.forEach(chart => chart.destroy());
    charts = [];

    // Display summary stats
    displaySummaryStats(data.stats);

    // Create charts
    createCharts(data);

    // Create data table
    createDataTable(data.employees);

    // Show results section
    document.getElementById('resultsSection').style.display = 'block';
    
    // Scroll to results
    document.getElementById('resultsSection').scrollIntoView({ behavior: 'smooth' });
}

function displaySummaryStats(stats) {
    const summaryStats = document.getElementById('summaryStats');
    
    summaryStats.innerHTML = `
        <div class="stat-card">
            <div class="label">Total Employees</div>
            <div class="value">${stats.total}</div>
        </div>
        <div class="stat-card">
            <div class="label">Average Rating</div>
            <div class="value">${stats.avgRating}</div>
        </div>
        <div class="stat-card">
            <div class="label">BC Developers</div>
            <div class="value">${stats.devCount}</div>
            <div class="label" style="margin-top: 10px;">Avg: ${stats.devAvg}</div>
        </div>
        <div class="stat-card">
            <div class="label">BC Consultants</div>
            <div class="value">${stats.conCount}</div>
            <div class="label" style="margin-top: 10px;">Avg: ${stats.conAvg}</div>
        </div>
        <div class="stat-card">
            <div class="label">Highest Rating</div>
            <div class="value">${stats.highest}</div>
        </div>
        <div class="stat-card">
            <div class="label">Lowest Rating</div>
            <div class="value">${stats.lowest}</div>
        </div>
    `;
}

function createCharts(data) {
    const chartsGrid = document.getElementById('chartsGrid');
    chartsGrid.innerHTML = '';

    // Chart 1: Overall Performance Bar Chart
    const chart1Container = createChartContainer('Overall Performance Rankings');
    chartsGrid.appendChild(chart1Container);
    
    const ctx1 = chart1Container.querySelector('canvas').getContext('2d');
    const chart1 = new Chart(ctx1, {
        type: 'bar',
        data: {
            labels: data.employees.map(e => e.name),
            datasets: [{
                label: 'Average Supervisor Rating',
                data: data.employees.map(e => e.avgRating),
                backgroundColor: data.employees.map(e => 
                    e.avgRating >= 3.5 ? '#70AD47' : 
                    e.avgRating >= 2.5 ? '#FFC000' : '#ED7D31'
                ),
                borderColor: '#333',
                borderWidth: 1
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    beginAtZero: true,
                    max: 5,
                    title: { display: true, text: 'Rating' }
                }
            },
            plugins: {
                legend: { display: false },
                title: { display: false }
            }
        }
    });
    charts.push(chart1);

    // Chart 2: Performance Distribution Pie
    const chart2Container = createChartContainer('Performance Distribution');
    chartsGrid.appendChild(chart2Container);
    
    const ctx2 = chart2Container.querySelector('canvas').getContext('2d');
    const chart2 = new Chart(ctx2, {
        type: 'pie',
        data: {
            labels: ['Very Good (3.5-4.49)', 'Good (2.5-3.49)', 'Needs Improvement (<2.5)'],
            datasets: [{
                data: [
                    data.distribution.veryGood,
                    data.distribution.good,
                    data.distribution.needsImprovement
                ],
                backgroundColor: ['#70AD47', '#FFC000', '#ED7D31'],
                borderColor: '#fff',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom' },
                title: { display: false }
            }
        }
    });
    charts.push(chart2);

    // Chart 3: Role Comparison
    const chart3Container = createChartContainer('Role-Based Comparison');
    chartsGrid.appendChild(chart3Container);
    
    const ctx3 = chart3Container.querySelector('canvas').getContext('2d');
    const chart3 = new Chart(ctx3, {
        type: 'bar',
        data: {
            labels: ['BC Developers', 'BC Consultants'],
            datasets: [{
                label: 'Average Rating',
                data: [data.stats.devAvg, data.stats.conAvg],
                backgroundColor: ['#366092', '#FFC000'],
                borderColor: '#333',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 5,
                    title: { display: true, text: 'Average Rating' }
                }
            },
            plugins: {
                legend: { display: false }
            }
        }
    });
    charts.push(chart3);

    // Chart 4: Developers Performance
    if (data.developers.length > 0) {
        const chart4Container = createChartContainer('BC Developers Performance');
        chartsGrid.appendChild(chart4Container);
        
        const ctx4 = chart4Container.querySelector('canvas').getContext('2d');
        const chart4 = new Chart(ctx4, {
            type: 'bar',
            data: {
                labels: data.developers.map(e => e.name),
                datasets: [{
                    label: 'Rating',
                    data: data.developers.map(e => e.avgRating),
                    backgroundColor: '#366092',
                    borderColor: '#1F4788',
                    borderWidth: 1
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        beginAtZero: true,
                        max: 5
                    }
                },
                plugins: {
                    legend: { display: false }
                }
            }
        });
        charts.push(chart4);
    }

    // Chart 5: Consultants Performance
    if (data.consultants.length > 0) {
        const chart5Container = createChartContainer('BC Consultants Performance');
        chartsGrid.appendChild(chart5Container);
        
        const ctx5 = chart5Container.querySelector('canvas').getContext('2d');
        const chart5 = new Chart(ctx5, {
            type: 'bar',
            data: {
                labels: data.consultants.map(e => e.name),
                datasets: [{
                    label: 'Rating',
                    data: data.consultants.map(e => e.avgRating),
                    backgroundColor: data.consultants.map(e => 
                        e.avgRating >= 3.5 ? '#70AD47' : 
                        e.avgRating >= 2.5 ? '#FFC000' : '#ED7D31'
                    ),
                    borderColor: '#333',
                    borderWidth: 1
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        beginAtZero: true,
                        max: 5
                    }
                },
                plugins: {
                    legend: { display: false }
                }
            }
        });
        charts.push(chart5);
    }
}

function createChartContainer(title) {
    const container = document.createElement('div');
    container.className = 'chart-container';
    container.innerHTML = `
        <h3>${title}</h3>
        <div class="chart-wrapper">
            <canvas></canvas>
        </div>
    `;
    return container;
}

function createDataTable(employees) {
    const section = document.getElementById('dataTableSection');
    
    let tableHTML = `
        <h3 style="color: #366092; margin-top: 40px; margin-bottom: 20px;">📋 Detailed Rankings</h3>
        <table class="data-table">
            <thead>
                <tr>
                    <th>Rank</th>
                    <th>Employee Name</th>
                    <th>Job Title</th>
                    <th>Avg Rating</th>
                    <th>Min</th>
                    <th>Max</th>
                    <th>Performance Level</th>
                </tr>
            </thead>
            <tbody>
    `;

    employees.forEach((emp, index) => {
        let badge, level;
        if (emp.avgRating >= 4.5) {
            badge = 'badge-excellent';
            level = 'EXCELLENT';
        } else if (emp.avgRating >= 3.5) {
            badge = 'badge-verygood';
            level = 'VERY GOOD';
        } else if (emp.avgRating >= 2.5) {
            badge = 'badge-good';
            level = 'GOOD';
        } else {
            badge = 'badge-needs';
            level = 'NEEDS IMPROVEMENT';
        }

        tableHTML += `
            <tr>
                <td><strong>${index + 1}</strong></td>
                <td>${emp.name}</td>
                <td>${emp.jobTitle}</td>
                <td><strong>${emp.avgRating.toFixed(2)}</strong></td>
                <td>${emp.minRating.toFixed(1)}</td>
                <td>${emp.maxRating.toFixed(1)}</td>
                <td><span class="performance-badge ${badge}">${level}</span></td>
            </tr>
        `;
    });

    tableHTML += '</tbody></table>';
    section.innerHTML = tableHTML;
}

async function exportToPDF() {
    alert('PDF export is being generated. This may take a moment...');
    
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF('p', 'mm', 'a4');
    
    // Title page
    pdf.setFontSize(24);
    pdf.setTextColor(54, 96, 146);
    pdf.text('APPKINGS SOLUTIONS LTD', 105, 80, { align: 'center' });
    
    pdf.setFontSize(18);
    pdf.text('2025 Performance Appraisal', 105, 100, { align: 'center' });
    pdf.text('Analysis Report', 105, 110, { align: 'center' });
    
    pdf.setFontSize(12);
    pdf.setTextColor(100, 100, 100);
    pdf.text(`Generated: ${new Date().toLocaleDateString()}`, 105, 130, { align: 'center' });
    
    // Add charts to PDF
    for (let i = 0; i < charts.length; i++) {
        pdf.addPage();
        
        const canvas = charts[i].canvas;
        const imgData = canvas.toDataURL('image/png');
        
        pdf.setFontSize(14);
        pdf.setTextColor(54, 96, 146);
        pdf.text(`Chart ${i + 1}`, 105, 20, { align: 'center' });
        
        pdf.addImage(imgData, 'PNG', 15, 30, 180, 120);
    }
    
    pdf.save('AppKings_Appraisal_Report_' + new Date().toISOString().split('T')[0] + '.pdf');
}

async function exportToWord() {
    alert('Word document export is being generated...');
    
    // This is a simplified version - for full Word export with embedded charts,
    // you would need to use a more sophisticated library
    // For now, we'll create a text-based report
    
    const data = analysisData;
    
    let content = `APPKINGS SOLUTIONS LTD
2025 PERFORMANCE APPRAISAL ANALYSIS REPORT

Generated: ${new Date().toLocaleDateString()}

=================================================================
SUMMARY STATISTICS
=================================================================

Total Employees: ${data.stats.total}
Average Rating: ${data.stats.avgRating}/5.00
BC Developers: ${data.stats.devCount} (Avg: ${data.stats.devAvg})
BC Consultants: ${data.stats.conCount} (Avg: ${data.stats.conAvg})
Highest Rating: ${data.stats.highest}
Lowest Rating: ${data.stats.lowest}

=================================================================
PERFORMANCE RANKINGS
=================================================================

`;

    data.employees.forEach((emp, index) => {
        let level;
        if (emp.avgRating >= 4.5) level = 'EXCELLENT';
        else if (emp.avgRating >= 3.5) level = 'VERY GOOD';
        else if (emp.avgRating >= 2.5) level = 'GOOD';
        else level = 'NEEDS IMPROVEMENT';
        
        content += `${index + 1}. ${emp.name} (${emp.jobTitle})
   Rating: ${emp.avgRating.toFixed(2)} - ${level}
   Range: ${emp.minRating.toFixed(1)} to ${emp.maxRating.toFixed(1)}

`;
    });

    // Create a downloadable text file
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'AppKings_Appraisal_Report_' + new Date().toISOString().split('T')[0] + '.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    alert('Note: Full Word document with embedded charts requires desktop software. A text report has been downloaded.');
}

async function downloadCharts() {
    alert('Downloading all charts as images...');
    
    for (let i = 0; i < charts.length; i++) {
        const canvas = charts[i].canvas;
        const url = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = url;
        a.download = `Chart_${i + 1}_${new Date().toISOString().split('T')[0]}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    }
}
