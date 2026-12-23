// ===================================================================
// Khan MultiServices & CSC Center — Optional Google Apps Script CMS v2
// ===================================================================
// Upgraded from v1 khan-services-sheet.gs to match the CSV/JSON v2 schema:
// id, name, slug, category, description, price, priceType, requiredDocuments,
// eligibility, processingTime, image, whatsappMessage, status, featured, sortOrder
//
// SETUP INSTRUCTIONS:
// 1. Open https://sheets.new and name the spreadsheet "Khan Services CMS".
// 2. Click Extensions > Apps Script, replace existing code with this script, and save.
// 3. Select createTemplateSheet() and click Run (grant permissions).
// 4. Click Deploy > New Deployment > Web App:
//    - Execute as: Me
//    - Who has access: Anyone
// 5. Copy the Web App URL (ending with /exec) and paste it in Admin -> Sheets & Backup
//    or set VITE_GOOGLE_SHEETS_WEBAPP_URL in .env.local.
// ===================================================================

var SHEET_NAME = 'Khan Services';

function doGet() {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SHEET_NAME);

    if (!sheet) {
      return ContentService
        .createTextOutput(JSON.stringify({ error: 'Sheet "' + SHEET_NAME + '" not found. Run createTemplateSheet() first.' }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    var data = sheet.getDataRange().getValues();
    if (data.length < 2) {
      return ContentService
        .createTextOutput(JSON.stringify([]))
        .setMimeType(ContentService.MimeType.JSON);
    }

    var headers = data[0].map(function (h) { return h.toString().trim(); });
    var services = [];

    for (var i = 1; i < data.length; i++) {
      var row = data[i];
      if (!row[0] || row[0].toString().trim() === '') continue;

      var service = {};
      headers.forEach(function (header, idx) {
        service[header] = row[idx] !== undefined ? row[idx].toString().trim() : '';
      });

      // Parse pipe-separated requiredDocuments (or legacy documents)
      var rawDocs = service.requiredDocuments || service.documents || '';
      service.requiredDocuments = rawDocs
        ? rawDocs.split('|').map(function (d) { return d.trim(); }).filter(function (d) { return d.length > 0; })
        : [];

      // Normalize boolean & numeric fields
      service.featured = (service.featured || '').toLowerCase() === 'true';
      service.sortOrder = parseInt(service.sortOrder || i, 10) || i;

      services.push(service);
    }

    return ContentService
      .createTextOutput(JSON.stringify(services))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function createTemplateSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  } else {
    sheet.clear();
  }

  var headers = [
    'id', 'name', 'slug', 'category', 'description', 'price', 'priceType',
    'requiredDocuments', 'eligibility', 'processingTime', 'image',
    'whatsappMessage', 'status', 'featured', 'sortOrder'
  ];
  sheet.appendRow(headers);

  var headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setBackground('#0F294A');
  headerRange.setFontColor('#ffffff');
  headerRange.setFontWeight('bold');
  headerRange.setHorizontalAlignment('center');

  var sampleRows = [
    [
      'S001',
      'Aadhaar Services',
      'aadhaar-services',
      'Aadhaar Services',
      'Assistance with e-Aadhaar download, PVC card printouts, demographic update guidance, and mobile-linking appointment support.',
      '',
      'contact',
      'Identity Proof|Address Proof|Active Mobile Number',
      'As per UIDAI guidelines',
      'As per UIDAI processing timelines',
      '',
      '',
      'active',
      'true',
      1
    ],
    [
      'S002',
      'PAN Card Application & Corrections',
      'pan-card-services',
      'PAN Card Services',
      'New PAN card application assistance, e-PAN retrieval, corrections, and Aadhaar-PAN linking help.',
      '',
      'contact',
      'Aadhaar Card|Proof of Date of Birth|2 Recent Passport-Size Photographs',
      'As applicable under Income Tax Department rules',
      'Depends on NSDL / UTIITSL dispatch',
      '',
      '',
      'active',
      'true',
      2
    ],
    [
      'S003',
      'AEPS Banking & Micro-ATM',
      'aeps-micro-atm',
      'Banking and AEPS',
      'Secure cash withdrawal, bank balance enquiry, and mini-statement checks via Aadhaar Enabled Payment System.',
      '',
      'contact',
      'Aadhaar Number linked with bank account|Physical biometric presence',
      'Bank account must be Aadhaar-seeded',
      'Instant (subject to bank network)',
      '',
      '',
      'active',
      'true',
      3
    ]
  ];

  sampleRows.forEach(function (row) { sheet.appendRow(row); });

  sheet.setFrozenRows(1);
  sheet.setFrozenColumns(2);

  var statusRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['active', 'inactive'], true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(2, 13, 50, 1).setDataValidation(statusRule);

  var priceTypeRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['fixed', 'starting_from', 'contact', 'varies'], true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(2, 7, 50, 1).setDataValidation(priceTypeRule);

  SpreadsheetApp.flush();
}

function addNewServiceRow() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    SpreadsheetApp.getUi().alert('Sheet not found. Run createTemplateSheet() first.');
    return;
  }
  var nextRow = sheet.getLastRow();
  sheet.appendRow([
    'S' + ('000' + nextRow).slice(-3),
    'New Service Name',
    'new-service-slug',
    'Other Digital Services',
    'Describe the service clearly here.',
    '',
    'contact',
    'Aadhaar Card|Passport Photo',
    'As applicable',
    'Contact center for estimate',
    '',
    '',
    'active',
    'false',
    nextRow
  ]);
}

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Khan Services CMS')
    .addItem('Setup v2 Template Sheet', 'createTemplateSheet')
    .addItem('Add New Service Row', 'addNewServiceRow')
    .addToUi();
}
