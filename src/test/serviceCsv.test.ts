import { describe, expect, it } from 'vitest';
import defaultServices from '../data/services.json';
import {
  applyCsvImport,
  exportCsvErrorReport,
  generateSampleTemplateCsv,
  parseAndValidateServicesCsv,
  servicesToCsvString,
} from '../services/csv/serviceCsv';
import type { ServiceItem } from '../types';

const seed = defaultServices as ServiceItem[];

describe('CSV Service Management', () => {
  it('exports and re-imports services with quoted commas, quotes, multiline text, and Marathi/Hindi UTF-8', () => {
    const custom: ServiceItem = {
      id: 'S999',
      name: 'पॅन कार्ड, आधार सेवा "विशेष"',
      slug: 'pan-aadhaar-marathi',
      category: 'PAN Card Services',
      description: 'लाइन १: संपूर्ण माहिती,\nलाइन २: "कागदपत्रे" तपासणीसह हिंदी सेवा',
      price: '250',
      priceType: 'starting_from',
      requiredDocuments: ['आधार कार्ड', 'फोटो'],
      eligibility: 'पात्र नागरिक',
      processingTime: '3-7 days',
      image: '',
      whatsappMessage: 'नमस्कार, माहिती हवी आहे',
      status: 'active',
      featured: true,
      sortOrder: 99,
    };

    const csv = servicesToCsvString([seed[0], custom]);
    const parsed = parseAndValidateServicesCsv(csv, seed);

    expect(parsed.missingColumns).toHaveLength(0);
    expect(parsed.invalidCount).toBe(0);
    expect(parsed.updateCount).toBe(1); // S001 updates existing
    expect(parsed.createCount).toBe(1); // S999 creates new

    const importedCustom = parsed.rows.find((r) => r.service?.id === 'S999')?.service;
    expect(importedCustom?.name).toBe(custom.name);
    expect(importedCustom?.description).toBe(custom.description);
    expect(importedCustom?.requiredDocuments).toEqual(['आधार कार्ड', 'फोटो']);
  });

  it('generates a valid downloadable sample CSV template', () => {
    const template = generateSampleTemplateCsv();
    const parsed = parseAndValidateServicesCsv(template, seed);
    expect(parsed.missingColumns).toHaveLength(0);
    expect(parsed.validCount).toBe(2);
    expect(parsed.invalidCount).toBe(0);
  });

  it('detects missing required columns and preserves existing data', () => {
    const badCsv = 'id,name\nS001,Test';
    const parsed = parseAndValidateServicesCsv(badCsv, seed);
    expect(parsed.missingColumns).toEqual(['category', 'description', 'status']);
    expect(parsed.validCount).toBe(0);
    expect(parsed.errors.length).toBeGreaterThan(0);
  });

  it('detects duplicate IDs, invalid status, invalid price, and unsafe image URLs per row', () => {
    const csv = [
      'id,name,slug,category,description,price,priceType,requiredDocuments,eligibility,processingTime,image,whatsappMessage,status,featured,sortOrder',
      'S001,PAN Service,pan-card,PAN Card Services,Updated description,100,fixed,Aadhaar,,3 days,,Hello,active,true,1',
      'S001,Duplicate PAN,pan-dup,PAN Card Services,Duplicate ID row,,contact,,,,,,active,false,2',
      'S777,Bad Row,bad-row,Insurance,Desc,abc,fixed,,,1 day,javascript:alert(1),,paused,maybe,-1',
    ].join('\n');

    const parsed = parseAndValidateServicesCsv(csv, seed);
    expect(parsed.updateCount).toBe(1);
    expect(parsed.invalidCount).toBe(2);
    expect(parsed.duplicateIds).toContain('S001');

    const report = exportCsvErrorReport(parsed.errors);
    expect(report).toContain('Duplicate service ID');
    expect(report).toContain('Invalid status');
    expect(report).toContain('unsafe protocol');

    // Applying valid rows only updates S001 and leaves catalog length unchanged
    const applied = applyCsvImport(seed, parsed);
    expect(applied.updated).toBe(1);
    expect(applied.created).toBe(0);
    expect(applied.skippedInvalid).toBe(2);
    expect(applied.merged).toHaveLength(seed.length);
    expect(applied.merged.find((s) => s.id === 'S001')?.price).toBe('100');
  });
});
