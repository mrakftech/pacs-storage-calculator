// Modality data with default values
const modalities = [
    { id: 'ct', name: 'CT (Computed Tomography)', imagesPerStudy: 500, avgImageSize: 0.3 },
    { id: 'mri', name: 'MRI (Magnetic Resonance)', imagesPerStudy: 200, avgImageSize: 0.8 },
    { id: 'xray', name: 'X-Ray (Digital Radiography)', imagesPerStudy: 2, avgImageSize: 8 },
    { id: 'ultrasound', name: 'Ultrasound', imagesPerStudy: 30, avgImageSize: 0.3 },
    { id: 'mammography', name: 'Mammography', imagesPerStudy: 4, avgImageSize: 12 },
    { id: 'pet', name: 'PET (Positron Emission)', imagesPerStudy: 300, avgImageSize: 0.4 },
    { id: 'cr', name: 'CR (Computed Radiography)', imagesPerStudy: 2, avgImageSize: 6 },
    { id: 'fluoroscopy', name: 'Fluoroscopy', imagesPerStudy: 50, avgImageSize: 1.2 },
    { id: 'nuclear', name: 'Nuclear Medicine', imagesPerStudy: 100, avgImageSize: 0.5 },
    { id: 'dxa', name: 'DXA (Bone Densitometry)', imagesPerStudy: 3, avgImageSize: 0.2 },
    { id: 'angiography', name: 'Angiography', imagesPerStudy: 100, avgImageSize: 1.5 },
    { id: 'rf', name: 'RF (Radiofluoroscopy)', imagesPerStudy: 80, avgImageSize: 1 }
];

// DOM Elements
let modalityGrid, resetBtn;
let studiesPerDayInput, imagesPerStudyInput, avgImageSizeInput;
let compressionRatioInput, retentionPeriodInput, growthRateInput;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeElements();
    populateModalityGrid();
    setupEventListeners();
    calculateStorage(); // Calculate with default values on load
});

function initializeElements() {
    modalityGrid = document.getElementById('modalityGrid');
    
    // Input elements
    studiesPerDayInput = document.getElementById('studiesPerDay');
    imagesPerStudyInput = document.getElementById('imagesPerStudy');
    avgImageSizeInput = document.getElementById('avgImageSize');
    compressionRatioInput = document.getElementById('compressionRatio');
    retentionPeriodInput = document.getElementById('retentionPeriod');
    growthRateInput = document.getElementById('growthRate');
    
    // Button elements
    resetBtn = document.getElementById('resetBtn');
}

function populateModalityGrid() {
    modalities.forEach(modality => {
        const button = document.createElement('button');
        button.className = 'modality-btn';
        button.setAttribute('data-modality', modality.id);
        
        button.innerHTML = `
            <span class="modality-name">${modality.name}</span>
            <span class="modality-details">${modality.imagesPerStudy} images/study • ${modality.avgImageSize} MB/image</span>
        `;
        
        button.addEventListener('click', () => selectModality(modality));
        modalityGrid.appendChild(button);
    });
}

function setupEventListeners() {
    resetBtn.addEventListener('click', resetToDefaults);
    
    // Add input event listeners for real-time updates
    const inputs = [
        studiesPerDayInput,
        imagesPerStudyInput,
        avgImageSizeInput,
        compressionRatioInput,
        retentionPeriodInput,
        growthRateInput
    ];
    
    inputs.forEach(input => {
        input.addEventListener('input', calculateStorage);
    });
}

function selectModality(modality) {
    // Remove active class from all buttons
    document.querySelectorAll('.modality-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Add active class to selected button
    const selectedBtn = document.querySelector(`[data-modality="${modality.id}"]`);
    selectedBtn.classList.add('active');
    
    // Update form with modality values
    imagesPerStudyInput.value = modality.imagesPerStudy;
    avgImageSizeInput.value = modality.avgImageSize;
    
    // Recalculate storage
    calculateStorage();
}

function resetToDefaults() {
    studiesPerDayInput.value = 50;
    imagesPerStudyInput.value = 150;
    avgImageSizeInput.value = 0.5;
    compressionRatioInput.value = 2.5;
    retentionPeriodInput.value = 7;
    growthRateInput.value = 10;
    
    // Remove active modality
    document.querySelectorAll('.modality-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    calculateStorage();
}

function calculateStorage() {
    // Get input values
    const studiesPerDay = parseFloat(studiesPerDayInput.value) || 0;
    const imagesPerStudy = parseFloat(imagesPerStudyInput.value) || 0;
    const avgImageSizeMB = parseFloat(avgImageSizeInput.value) || 0;
    const compressionRatio = parseFloat(compressionRatioInput.value) || 1;
    const retentionYears = parseFloat(retentionPeriodInput.value) || 0;
    const growthRate = parseFloat(growthRateInput.value) || 0;
    
    // Validate inputs
    if (studiesPerDay <= 0 || imagesPerStudy <= 0 || avgImageSizeMB <= 0 || compressionRatio < 1) {
        return;
    }
    
    // Calculate daily storage
    const dailyUncompressedMB = studiesPerDay * imagesPerStudy * avgImageSizeMB;
    const dailyCompressedMB = dailyUncompressedMB / compressionRatio;
    
    // Calculate monthly storage (30 days)
    const monthlyUncompressedMB = dailyUncompressedMB * 30;
    const monthlyCompressedMB = dailyCompressedMB * 30;
    
    // Calculate yearly storage (365 days)
    const yearlyUncompressedMB = dailyUncompressedMB * 365;
    const yearlyCompressedMB = dailyCompressedMB * 365;
    
    // Calculate total retention storage
    const totalRetentionMB = yearlyCompressedMB * retentionYears;
    
    // Calculate savings percentage
    const savingsPercent = ((dailyUncompressedMB - dailyCompressedMB) / dailyUncompressedMB * 100).toFixed(1);
    
    // Calculate growth projection
    const projectionYears = calculateGrowthProjection(yearlyCompressedMB, growthRate, 5);
    
    // Update UI with results
    updateResultsUI(
        dailyUncompressedMB, 
        dailyCompressedMB,
        monthlyUncompressedMB,
        monthlyCompressedMB,
        yearlyUncompressedMB,
        yearlyCompressedMB,
        totalRetentionMB,
        savingsPercent,
        projectionYears
    );
}

function calculateGrowthProjection(baseYearlyMB, growthRate, years) {
    const projection = [];
    
    for (let year = 1; year <= years; year++) {
        const growthFactor = Math.pow(1 + growthRate / 100, year - 1);
        const yearlyStorageMB = baseYearlyMB * growthFactor;
        projection.push({
            year: year,
            storage: yearlyStorageMB
        });
    }
    
    return projection;
}

function formatStorageSize(megabytes) {
    if (megabytes >= 1000000) { // TB range
        return (megabytes / 1000000).toFixed(2) + ' TB';
    } else if (megabytes >= 1000) { // GB range
        return (megabytes / 1000).toFixed(2) + ' GB';
    } else { // MB range
        return megabytes.toFixed(2) + ' MB';
    }
}

function updateResultsUI(
    dailyUncompressedMB, 
    dailyCompressedMB,
    monthlyUncompressedMB,
    monthlyCompressedMB,
    yearlyUncompressedMB,
    yearlyCompressedMB,
    totalRetentionMB,
    savingsPercent,
    projectionYears
) {
    // Update uncompressed storage values
    document.getElementById('dailyUncompressed').textContent = formatStorageSize(dailyUncompressedMB);
    document.getElementById('monthlyUncompressed').textContent = formatStorageSize(monthlyUncompressedMB);
    document.getElementById('yearlyUncompressed').textContent = formatStorageSize(yearlyUncompressedMB);
    
    // Update compressed storage values
    document.getElementById('dailyCompressed').textContent = formatStorageSize(dailyCompressedMB);
    document.getElementById('monthlyCompressed').textContent = formatStorageSize(monthlyCompressedMB);
    document.getElementById('yearlyCompressed').textContent = formatStorageSize(yearlyCompressedMB);
    
    // Update savings and total
    document.getElementById('savingsPercent').textContent = savingsPercent + '%';
    document.getElementById('totalRetention').textContent = formatStorageSize(totalRetentionMB);
    
    // Update projection grid
    updateProjectionGrid(projectionYears);
    
    // Add animation class
    const resultElements = document.querySelectorAll('.storage-item, .savings-card, .total-card, .projection-year');
    resultElements.forEach(el => {
        el.classList.add('fade-in');
        setTimeout(() => el.classList.remove('fade-in'), 500);
    });
}

function updateProjectionGrid(projectionYears) {
    const projectionGrid = document.getElementById('projectionGrid');
    projectionGrid.innerHTML = '';
    
    projectionYears.forEach(projection => {
        const yearDiv = document.createElement('div');
        yearDiv.className = 'projection-year';
        if (projection.year === 1) {
            yearDiv.classList.add('active');
        }
        
        yearDiv.innerHTML = `
            <span class="year-label">Year ${projection.year}</span>
            <span class="year-value">${formatStorageSize(projection.storage)}</span>
        `;
        
        projectionGrid.appendChild(yearDiv);
    });
}