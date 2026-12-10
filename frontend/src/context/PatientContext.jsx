import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';

const INITIAL_PATIENTS = [
  {
    id: 1,
    display_id: 'P-0042',
    alt_id: 'SYN-1001',
    name: 'Patient P-0042',
    subtitle: 'Synthetic record · 38 documents · Jan 2021 – Nov 2026',
    doc_count: 38,
    date_span: 'Jan 2021 – Nov 2026',
    age_sex: '58M',
    dob: '1968-04-12',
    conditions: 'Type 2 Diabetes, Hypertension, Hyperlipidemia, Renal Monitoring',
    allergies: 'NKDA (No Known Drug Allergies)',
    latest_record: '2026-11-19',
    blood_group: 'O+',
    pcp: 'Dr. S. Rao, MD'
  },
  {
    id: 2,
    display_id: 'P-0043',
    alt_id: 'SYN-1002',
    name: 'Patient P-0043',
    subtitle: 'Synthetic record · 24 documents · Feb 2021 – Oct 2025',
    doc_count: 24,
    date_span: 'Feb 2021 – Oct 2025',
    age_sex: '64F',
    dob: '1962-09-28',
    conditions: 'Chronic Lumbar Radiculopathy, L4-L5 Disc Protrusion, Osteoarthritis',
    allergies: 'Penicillin (Mild Rash)',
    latest_record: '2023-10-14',
    blood_group: 'A+',
    pcp: 'Dr. T. Jenkins, MD'
  },
  {
    id: 3,
    display_id: 'P-0044',
    alt_id: 'SYN-1003',
    name: 'Patient P-0044',
    subtitle: 'Synthetic record · 18 documents · Mar 2021 – May 2025',
    doc_count: 18,
    date_span: 'Mar 2021 – May 2025',
    age_sex: '32M',
    dob: '1994-01-15',
    conditions: 'Moderate Persistent Allergic Asthma, Seasonal Allergic Rhinitis',
    allergies: 'Grass Pollen, House Dust Mites',
    latest_record: '2023-03-11',
    blood_group: 'B+',
    pcp: 'Dr. A. Gomez, MD'
  }
];

const INITIAL_RECORDS = {
  1: [
    {
      id: 101,
      filename: 'lab_jan2022.pdf',
      doc_type: 'lab_report',
      doc_date: '2022-01-15',
      display_date: '15 Jan 2022',
      short_date: '15 Jan',
      page_count: 5,
      title: 'Comprehensive metabolic panel',
      summary: 'Serum creatinine: 2.1 mg/dL (ref 0.7–1.3). BUN 28 mg/dL. Fasting glucose 138 mg/dL.',
      status: 'Indexed',
      content: `ADVANCED DIAGNOSTICS LABORATORY - COMPREHENSIVE METABOLIC PANEL (SYNTHETIC RECORD)
Patient: P-0042 | Date of Service: 15 Jan 2022 | Page: 2 of 5

ANALYTE                   RESULT       REF RANGE       FLAG
Sodium                    139 mmol/L   135 - 145
Potassium                 4.6 mmol/L   3.5 - 5.0
Chloride                  101 mmol/L   96 - 106
BUN                       28 mg/dL     7 - 20          HIGH
Serum creatinine: 2.1 mg/dL (ref 0.7–1.3)              HIGH
eGFR                      36 mL/min    > 60            LOW
Fasting Blood Glucose     138 mg/dL    70 - 99         HIGH

LAB INTERPRETATION:
Serum creatinine was reported as elevated in January 2022 [Lab, p.2]. Marked reduction in estimated GFR consistent with acute kidney stress. Advised primary care notification and nephrology referral.`
    },
    {
      id: 102,
      filename: 'nephrology_feb2022.pdf',
      doc_type: 'consultation',
      doc_date: '2022-02-03',
      display_date: '3 Feb 2022',
      short_date: '3 Feb',
      page_count: 2,
      title: 'Nephrology consultation',
      summary: 'Patient presents with elevated creatinine. Monthly monitoring advised.',
      status: 'Indexed',
      content: `METROPOLITAN NEPHROLOGY ASSOCIATES - CONSULTATION NOTE (SYNTHETIC RECORD)
Patient: P-0042 | Date of Service: 3 Feb 2022 | Attending: Dr. E. Martinez, MD | Page: 1 of 2

REASON FOR CONSULTATION:
Evaluation of elevated serum creatinine (2.1 mg/dL) identified on routine metabolic panel.

ASSESSMENT & PLAN:
Patient presents with elevated creatinine. Monthly monitoring advised.
1. Hold ACE-inhibitor (Lisinopril) temporarily while renal parameters stabilize.
2. Order non-invasive abdominal and renal ultrasound to exclude obstructive uropathy.
3. Schedule repeat renal function panel in 4 to 6 weeks.`
    },
    {
      id: 103,
      filename: 'usg_mar2022.pdf',
      doc_type: 'radiology',
      doc_date: '2022-03-09',
      display_date: '9 Mar 2022',
      short_date: '9 Mar',
      page_count: 1,
      title: 'Abdominal ultrasound',
      summary: 'Bilateral kidneys normal in size and cortical echogenicity. No hydronephrosis.',
      status: 'Indexed',
      content: `METROPOLITAN RADIOLOGY GROUP - ABDOMINAL & RENAL ULTRASOUND
Patient: P-0042 | Date of Service: 9 Mar 2022 | Page: 1 of 1

FINDINGS:
Right kidney: 11.2 cm in length, normal cortical thickness and echogenicity.
Left kidney: 11.4 cm in length, normal parenchymal pattern.
No hydronephrosis, calculus, perinephric fluid collection, or focal renal mass identified.

IMPRESSION: Normal bilateral renal ultrasound with no evidence of structural or post-renal obstruction.`
    },
    {
      id: 104,
      filename: 'lab_mar2022.pdf',
      doc_type: 'lab_report',
      doc_date: '2022-03-20',
      display_date: '20 Mar 2022',
      short_date: '20 Mar',
      page_count: 2,
      title: 'Follow-up labs',
      summary: 'A March 2022 follow-up lists a lower creatinine value [Lab, p.1]. Serum creatinine improved to 1.2 mg/dL.',
      status: 'Indexed',
      content: `ADVANCED DIAGNOSTICS LABORATORY - RENAL FUNCTION FOLLOW-UP
Patient: P-0042 | Date of Service: 20 Mar 2022 | Page: 1 of 2

ANALYTE                   RESULT       REF RANGE       FLAG
Serum Creatinine          1.2 mg/dL    0.70 - 1.30     NORMAL
BUN                       17 mg/dL     7 - 20          NORMAL
eGFR                      74 mL/min    > 60            NORMAL

INTERPRETATION:
A March 2022 follow-up lists a lower creatinine value [Lab, p.1]. Renal hemodynamics normalized with hydration and medication titration.`
    },
    {
      id: 105,
      filename: 'scan_discharge.jpg',
      doc_type: 'discharge_summary',
      doc_date: '2022-11-04',
      display_date: 'Needs review',
      short_date: 'Needs review',
      page_count: 1,
      title: 'Discharge summary',
      summary: 'Scanned triage encounter sheet. Optical character recognition in progress.',
      status: 'OCR in progress',
      content: `DISCHARGE INTAKE SHEET - SCANNED IMAGE RECORD
Patient: P-0042 | Status: OCR IN PROGRESS
Image preprocessing active. Character bounding boxes verified.`
    },
    {
      id: 106,
      filename: 'xray_report.pdf',
      doc_type: 'radiology',
      doc_date: '2022-12-01',
      display_date: '—',
      short_date: '—',
      page_count: 1,
      title: 'Radiology report',
      summary: 'Chest radiographic PACS study. Ingestion retry required.',
      status: 'Failed · retry',
      content: `RADIOLOGY ARCHIVE - INGESTION TIMEOUT
Checksum verification mismatch on secondary DICOM payload. Click Retry to re-ingest.`
    },
    {
      id: 1,
      filename: 'synthetic_discharge_summary_SYN1001.pdf',
      doc_type: 'discharge_summary',
      doc_date: '2022-10-15',
      page_count: 2,
      title: 'Inpatient Discharge Summary — Acute Bronchitis',
      summary: 'Resolved acute bronchitis. Tapered prednisone, completed 5-day Azithromycin. Stable diabetes/HTN.',
      content: `METROPOLITAN HOSPITAL CENTER - CLINICAL DISCHARGE SUMMARY (SYNTHETIC RECORD)
Patient Display ID: SYN-1001 | Admission Date: 2022-10-13 | Discharge Date: 2022-10-15
Attending: Dr. K. Patel, MD | Service: Internal Medicine

ADMISSION DIAGNOSIS: Acute exacerbation of bronchitis with wheezing and productive cough.
DISCHARGE DIAGNOSIS: Resolved acute bronchitis. Baseline Type 2 Diabetes and Hypertension stable.

HOSPITAL COURSE:
Patient presented with 4 days of fever (38.3 C), dyspnea, and purulent cough. Chest radiography demonstrated no acute consolidations or pleural effusions. Treated with nebulized albuterol, oral prednisone taper (40mg tapered over 5 days), and oral Azithromycin 500mg day 1, followed by 250mg daily on days 2 through 5. Clinical symptoms marked significant improvement by hospital day 2. Patient remained afebrile for over 24 hours prior to discharge. Oxygen saturation was 97% on room air at the time of discharge.

DISCHARGE MEDICATIONS:
1. Azithromycin 250 mg oral tablet - 1 tablet daily (complete 2 remaining days).
2. Prednisone 20 mg oral tablet - 1 tablet daily x 2 days, then discontinue.
3. Albuterol HFA 90 mcg inhaler - 2 puffs every 4-6 hours PRN for cough/wheezing.
4. Resume baseline Metformin 850 mg orally twice daily with meals.
5. Resume baseline Lisinopril 10 mg orally once daily in morning.
6. Resume baseline Atorvastatin 20 mg orally once daily at bedtime.

FOLLOW-UP: Scheduled visit with primary clinician Dr. S. Rao in 10 days.`
    },
    {
      id: 2,
      filename: 'synthetic_lab_report_SYN1001.pdf',
      doc_type: 'lab_report',
      doc_date: '2022-02-14',
      page_count: 1,
      title: 'Comprehensive Metabolic Panel & Lipid Profile',
      summary: 'Fasting glucose 142 mg/dL, HbA1c 7.1%. Total cholesterol 218 mg/dL, LDL 141 mg/dL (statin indicated).',
      content: `ADVANCED DIAGNOSTICS LABORATORY - METABOLIC & LIPID PANEL (SYNTHETIC RECORD)
Patient ID: SYN-1001 | Date of Service: 2022-02-14 | Specimen: Venous Blood

ANALYTE                   RESULT       REF RANGE       FLAG
Sodium                    140 mmol/L   135 - 145
Potassium                 4.4 mmol/L   3.5 - 5.0
Chloride                  102 mmol/L   96 - 106
BUN                       16 mg/dL     7 - 20
Serum Creatinine          0.95 mg/dL   0.70 - 1.30
eGFR                      88 mL/min    > 60
Fasting Blood Glucose     142 mg/dL    70 - 99         HIGH
HbA1c                     7.1 %        4.0 - 5.6       HIGH

LIPID PROFILE:
Total Cholesterol         218 mg/dL    < 200           HIGH
Triglycerides             175 mg/dL    < 150           HIGH
HDL Cholesterol           42 mg/dL     > 40
LDL Cholesterol (calc)    141 mg/dL    < 100           HIGH

INTERPRETATION:
HbA1c improved to 7.1% from 8.4% (2021). Elevated LDL (141 mg/dL) supports initiation of statin risk-reduction therapy.`
    },
    {
      id: 3,
      filename: 'lab_report_hba1c_2021_03_10.txt',
      doc_type: 'lab_report',
      doc_date: '2021-03-10',
      page_count: 1,
      title: 'Glycated Hemoglobin & Fasting Glucose',
      summary: 'HbA1c elevated at 8.4%. Fasting glucose 162 mg/dL. Adherence review advised.',
      content: `CLINICAL LABORATORY SERVICES - METROPOLITAN GENERAL HOSPITAL (SYNTHETIC RECORD)
Patient Display ID: SYN-1001 | Date of Service: 2021-03-10 | Specimen: Venous Blood

TEST: GLYCATED HEMOGLOBIN (HbA1c)
Result: 8.4 % (High) | Reference Range: 4.0 - 5.6 %
FASTING BLOOD GLUCOSE: 162 mg/dL (High) | Reference Range: 70 - 99 mg/dL
ESTIMATED AVERAGE GLUCOSE: 194 mg/dL

INTERPRETATION:
Glycemic control sub-optimal. Recommend clinical review of metformin adherence and lifestyle modifications.`
    },
    {
      id: 4,
      filename: 'consultation_endocrinology_2021_04_05.txt',
      doc_type: 'consultation_note',
      doc_date: '2021-04-05',
      page_count: 1,
      title: 'Endocrinology Consultation Note',
      summary: 'Metformin dose titrated from 500mg BID to 850mg BID following elevated HbA1c (8.4%).',
      content: `ENDOCRINOLOGY CLINIC CONSULTATION NOTE (SYNTHETIC RECORD)
Patient Display ID: SYN-1001 | Date: 2021-04-05 | Clinician: Dr. R. Adams, MD

REASON FOR CONSULT: Type 2 Diabetes follow-up following elevated HbA1c (8.4%).
CURRENT MEDICATIONS: Metformin 500mg PO twice daily; Lisinopril 10mg PO daily.
ASSESSMENT AND PLAN:
1. Suboptimally controlled Type 2 Diabetes mellitus.
2. Titrated Metformin dose from 500mg BID to 850mg BID with meals.
3. Repeat HbA1c in 3 months.`
    },
    {
      id: 5,
      filename: 'prescription_metformin_lisinopril_2021_04_05.txt',
      doc_type: 'prescription',
      doc_date: '2021-04-05',
      page_count: 1,
      title: 'Prescription Order — Metformin & Lisinopril',
      summary: 'Metformin HCl 850mg PO BID (#60); Lisinopril 10mg PO daily (#30).',
      content: `OUTPATIENT PRESCRIPTION ORDER (SYNTHETIC RECORD)
Date: 2021-04-05 | Patient Display ID: SYN-1001 | Prescriber: Dr. R. Adams, MD

Rx 1: Metformin Hydrochloride 850 mg Oral Tablet | Sig: Take 1 tablet orally twice daily with meals | Disp: 60 | Refills: 3
Rx 2: Lisinopril 10 mg Oral Tablet | Sig: Take 1 tablet orally once daily in morning | Disp: 30 | Refills: 5`
    },
    {
      id: 6,
      filename: 'radiology_chest_xray_2021_11_18.txt',
      doc_type: 'radiology_report',
      doc_date: '2021-11-18',
      page_count: 1,
      title: 'Chest Radiography — 2 Views (PA & Lateral)',
      summary: 'Clear lung fields without focal consolidation, pneumothorax, or cardiomegaly.',
      content: `DEPARTMENT OF RADIOLOGY - CHEST 2-VIEW (PA AND LATERAL) (SYNTHETIC RECORD)
Patient ID: SYN-1001 | Exam Date: 2021-11-18 | Radiologist: Dr. H. Vance, MD
FINDINGS: Lung fields clear. Cardiac silhouette normal size. No pleural effusion or acute focal consolidation.`
    },
    {
      id: 7,
      filename: 'consultation_cardiology_2022_03_02.txt',
      doc_type: 'consultation_note',
      doc_date: '2022-03-02',
      page_count: 1,
      title: 'Cardiology Preventive Evaluation',
      summary: 'ASCVD risk reduction initiated with Atorvastatin 20mg daily at bedtime.',
      content: `CARDIOLOGY CONSULTATION (SYNTHETIC RECORD)
Patient ID: SYN-1001 | Date: 2022-03-02 | Clinician: Dr. E. Martinez, MD
ASSESSMENT & PLAN: ASCVD primary prevention indicated given combined diabetes and hyperlipidemia (LDL 141 mg/dL). Initiated Atorvastatin 20mg PO daily at bedtime. Target LDL reduction >= 30-49%.`
    },
    {
      id: 8,
      filename: 'prescription_atorvastatin_2022_03_02.txt',
      doc_type: 'prescription',
      doc_date: '2022-03-02',
      page_count: 1,
      title: 'Prescription Order — Atorvastatin Calcium',
      summary: 'Atorvastatin 20mg Oral Tablet, 1 tablet PO daily at bedtime (#90, 3 refills).',
      content: `OUTPATIENT PRESCRIPTION ORDER (SYNTHETIC RECORD)
Date: 2022-03-02 | Patient ID: SYN-1001 | Prescriber: Dr. E. Martinez, MD
Rx: Atorvastatin Calcium 20 mg Oral Tablet | Take 1 tablet orally once daily at bedtime | Disp: 90 | Refills: 3`
    },
    {
      id: 9,
      filename: 'lab_report_lipid_panel_2023_01_20.txt',
      doc_type: 'lab_report',
      doc_date: '2023-01-20',
      page_count: 1,
      title: 'Follow-up Lipid Panel & Renal Function',
      summary: 'LDL normalized to 90 mg/dL on Atorvastatin. HbA1c stable at 6.8% on Metformin.',
      content: `LIPID PANEL & RENAL FUNCTION (SYNTHETIC RECORD)
Patient ID: SYN-1001 | Date: 2023-01-20 | Lab: ST. JUDE CLINICAL LAB
Total Cholesterol: 164 mg/dL | Triglycerides: 138 mg/dL | HDL: 46 mg/dL | LDL: 90 mg/dL (Optimal < 100)
Serum Creatinine: 0.92 mg/dL | HbA1c: 6.8 %
SUMMARY: Marked improvement in LDL (90 mg/dL). HbA1c well-controlled at 6.8%.`
    },
    {
      id: 10,
      filename: 'consultation_routine_wellness_2023_06_18.txt',
      doc_type: 'consultation_note',
      doc_date: '2023-06-18',
      page_count: 1,
      title: 'Annual Comprehensive Wellness Visit',
      summary: 'Blood pressure 122/76 mmHg. Confirmed adherence to Metformin, Lisinopril, and Atorvastatin.',
      content: `ANNUAL COMPREHENSIVE WELLNESS VISIT (SYNTHETIC RECORD)
Patient Display ID: SYN-1001 | Date: 2023-06-18 | Provider: Dr. S. Rao, MD
BP: 122/76 mmHg | Pulse: 70 bpm | Weight: 82.1 kg
MEDICATIONS: Metformin 850mg BID, Lisinopril 10mg daily, Atorvastatin 20mg daily. No hypoglycemic events or chest pain.
PLAN: Excellent blood pressure and glycemic control. Continue current regimen.`
    },
    {
      id: 11,
      filename: 'radiology_carotid_ultrasound_2023_11_05.txt',
      doc_type: 'radiology_report',
      doc_date: '2023-11-05',
      page_count: 1,
      title: 'Carotid Duplex Ultrasound',
      summary: 'Mild bilateral non-stenotic atherosclerotic calcifications (< 25% diameter reduction).',
      content: `DUPLEX ULTRASOUND OF EXTRACRANIAL CAROTID ARTERIES (SYNTHETIC RECORD)
Patient Display ID: SYN-1001 | Date: 2023-11-05 | Radiologist: Dr. N. Cho, MD
IMPRESSION: Mild bilateral non-hemodynamically significant carotid atherosclerosis (< 30% stenosis).`
    },
    {
      id: 12,
      filename: 'prescription_medication_refill_2024_01_10.txt',
      doc_type: 'prescription',
      doc_date: '2024-01-10',
      page_count: 1,
      title: 'Annual Maintenance Refills',
      summary: '90-day refills for Metformin 850mg, Lisinopril 10mg, and Atorvastatin 20mg.',
      content: `MAINTENANCE MEDICATION REFILL ORDER (SYNTHETIC RECORD)
Date: 2024-01-10 | Patient ID: SYN-1001 | Prescriber: Dr. S. Rao, MD
1. Metformin HCl 850mg BID (#180)
2. Lisinopril 10mg daily (#90)
3. Atorvastatin 20mg bedtime (#90)`
    }
  ],
  2: [
    {
      id: 13,
      filename: 'synthetic_radiology_report_SYN1002.pdf',
      doc_type: 'radiology_report',
      doc_date: '2022-05-25',
      page_count: 1,
      title: 'MRI Lumbar Spine without Contrast',
      summary: 'L4-L5 right paracentral disc protrusion (3mm) with mild right L5 lateral recess nerve root abutment.',
      content: `REGIONAL RADIOLOGY ASSOCIATES - MRI LUMBAR SPINE (SYNTHETIC RECORD)
Patient ID: SYN-1002 | Exam Date: 2022-05-25 | Radiologist: Dr. L. Chang, MD
TECHNIQUE: Multiplanar sagittal and axial T1 and T2 weighted sequences.
FINDINGS: L4-L5 disc height loss with 3 mm right paracentral protrusion causing mild abutment of descending right L5 nerve root. Mild facet arthropathy without high-grade central spinal stenosis.`
    },
    {
      id: 14,
      filename: 'consultation_orthopedic_spine_2022_05_12.txt',
      doc_type: 'consultation_note',
      doc_date: '2022-05-12',
      page_count: 1,
      title: 'Orthopedic Spine Initial Evaluation',
      summary: 'Right lumbar radiculopathy score 6/10. Positive straight leg raise test on right at 50 degrees.',
      content: `ORTHOPEDIC SPINE CONSULTATION (SYNTHETIC RECORD)
Patient Display ID: SYN-1002 | Date: 2022-05-12 | Clinician: Dr. T. Jenkins, MD
CHIEF COMPLAINT: Low back pain radiating into right posterolateral thigh x 4 months.
PLAN: Ordered Lumbar MRI, 6 weeks physical therapy, and prescribed Meloxicam 15mg PO daily.`
    },
    {
      id: 15,
      filename: 'prescription_meloxicam_omeprazole_2022_05_28.txt',
      doc_type: 'prescription',
      doc_date: '2022-05-28',
      page_count: 1,
      title: 'Prescription — Meloxicam & Omeprazole',
      summary: 'Meloxicam 15mg daily with food; Omeprazole 20mg daily for gastric protection.',
      content: `OUTPATIENT PRESCRIPTION (SYNTHETIC RECORD)
Date: 2022-05-28 | Patient ID: SYN-1002 | Prescriber: Dr. T. Jenkins, MD
Rx 1: Meloxicam 15mg daily with meals (#30)
Rx 2: Omeprazole 20mg daily before breakfast (#30)`
    },
    {
      id: 16,
      filename: 'consultation_physical_therapy_discharge_2022_08_10.txt',
      doc_type: 'consultation_note',
      doc_date: '2022-08-10',
      page_count: 1,
      title: 'Physical Therapy Discharge Summary',
      summary: 'Pain improved 6/10 to 1/10. ODI reduced from 38% to 12%. Negative straight leg raise bilaterally.',
      content: `PHYSICAL THERAPY DISCHARGE SUMMARY (SYNTHETIC RECORD)
Patient ID: SYN-1002 | Date: 2022-08-10 | PT: M. Torres, DPT
12 sessions completed. Core stabilization, extension retraining. Transitioned to home exercise program 4x/week.`
    },
    {
      id: 17,
      filename: 'lab_report_basic_metabolic_2023_04_02.txt',
      doc_type: 'lab_report',
      doc_date: '2023-04-02',
      page_count: 1,
      title: 'Basic Metabolic Panel & CBC',
      summary: 'Hemoglobin 14.1 g/dL, Creatinine 0.88 mg/dL, eGFR 92 mL/min. Normal renal function.',
      content: `LABORATORY REPORT - RENAL FUNCTION & BLOOD COUNT (SYNTHETIC RECORD)
Patient ID: SYN-1002 | Date: 2023-04-02 | Hemoglobin: 14.1 g/dL | BUN: 14 mg/dL | Creatinine: 0.88 mg/dL | eGFR: 92 mL/min.`
    },
    {
      id: 18,
      filename: 'consultation_orthopedic_followup_2023_10_14.txt',
      doc_type: 'consultation_note',
      doc_date: '2023-10-14',
      page_count: 1,
      title: 'Orthopedic Spine 18-Month Follow-up',
      summary: 'Radicular pain fully resolved. No longer requires daily NSAID therapy.',
      content: `ORTHOPEDIC SPINE 18-MONTH FOLLOW-UP (SYNTHETIC RECORD)
Patient ID: SYN-1002 | Date: 2023-10-14 | Clinician: Dr. T. Jenkins, MD
STATUS: Lumbar radicular symptoms completely resolved with home core exercises. Discontinued Meloxicam.`
    }
  ],
  3: [
    {
      id: 19,
      filename: 'consultation_pulmonology_2021_06_15.txt',
      doc_type: 'consultation_note',
      doc_date: '2021-06-15',
      page_count: 1,
      title: 'Pulmonology Initial Assessment',
      summary: 'Spirometry FEV1/FVC 0.65 with 18% bronchodilator reversibility. Diagnosed moderate persistent asthma.',
      content: `PULMONOLOGY AND ALLERGY EVALUATION (SYNTHETIC RECORD)
Patient ID: SYN-1003 | Date: 2021-06-15 | Clinician: Dr. A. Gomez, MD
SPIROMETRY: FEV1: 2.10 L (70% predicted), FEV1/FVC: 0.65. Post-albuterol FEV1: 2.48 L (18% improvement).
PLAN: Initiated Advair Diskus 100/50 mcg BID; Albuterol HFA PRN; Cetirizine 10mg daily.`
    },
    {
      id: 20,
      filename: 'prescription_advair_albuterol_2021_06_15.txt',
      doc_type: 'prescription',
      doc_date: '2021-06-15',
      page_count: 1,
      title: 'Prescription — Advair Diskus & Albuterol',
      summary: 'Fluticasone/Salmeterol 100/50 mcg BID (#1 inhaler); Albuterol HFA 90mcg PRN (#1 canister).',
      content: `OUTPATIENT PRESCRIPTION ORDER (SYNTHETIC RECORD)
Date: 2021-06-15 | Patient ID: SYN-1003 | Prescriber: Dr. A. Gomez, MD
Rx 1: Fluticasone/Salmeterol 100/50 mcg Inhalation Powder | 1 inhalation BID | Disp: 1 inhaler | Refills: 5
Rx 2: Albuterol Sulfate 90 mcg HFA Inhaler | 2 puffs Q4-6H PRN | Disp: 1 canister | Refills: 3`
    },
    {
      id: 21,
      filename: 'lab_report_ige_allergens_2021_07_01.txt',
      doc_type: 'lab_report',
      doc_date: '2021-07-01',
      page_count: 1,
      title: 'Allergen Specific IgE Blood Panel',
      summary: 'Total IgE 320 kU/L. Strong sensitization to Timothy grass pollen (Class 4) and dust mites (Class 3).',
      content: `ALLERGEN SPECIFIC IGE BLOOD TEST (SYNTHETIC RECORD)
Patient ID: SYN-1003 | Date: 2021-07-01 | Lab: ALLERGY LAB DIAGNOSTICS
Total Serum IgE: 320 kU/L (Elevated). Timothy Grass: 18.4 kUA/L (Class 4). Dust Mite: 12.1 kUA/L (Class 3).`
    },
    {
      id: 22,
      filename: 'consultation_pulmonology_followup_2022_09_19.txt',
      doc_type: 'consultation_note',
      doc_date: '2022-09-19',
      page_count: 1,
      title: 'Pulmonology Annual Review',
      summary: 'Asthma well-controlled on maintenance Advair. Zero nighttime awakenings. FEV1/FVC improved to 0.78.',
      content: `PULMONOLOGY FOLLOW-UP (SYNTHETIC RECORD)
Patient ID: SYN-1003 | Date: 2022-09-19 | Clinician: Dr. A. Gomez, MD
ASSESSMENT: Well-controlled asthma. Albuterol rescue usage < 1x/month. Spirometry FEV1/FVC: 0.78 (Resolved obstruction).`
    },
    {
      id: 23,
      filename: 'discharge_summary_allergic_rhinitis_sinusitis_2023_03_11.txt',
      doc_type: 'discharge_summary',
      doc_date: '2023-03-11',
      page_count: 1,
      title: 'Ambulatory Care Discharge — Acute Sinusitis',
      summary: 'Acute maxillary rhinosinusitis treated with 7-day Augmentin 875/125mg BID course and saline rinses.',
      content: `AMBULATORY CARE DISCHARGE SUMMARY (SYNTHETIC RECORD)
Patient ID: SYN-1003 | Date: 2023-03-11 | Urgent Care Center
DIAGNOSIS: Acute bacterial rhinosinusitis complicating seasonal allergic flare.
MANAGEMENT: Prescribed Augmentin 875/125mg PO BID x 7 days. Continued maintenance Advair.`
    },
    {
      id: 24,
      filename: 'prescription_amoxicillin_clavulanate_2023_03_11.txt',
      doc_type: 'prescription',
      doc_date: '2023-03-11',
      page_count: 1,
      title: 'Prescription — Amoxicillin-Clavulanate',
      summary: 'Augmentin 875/125mg oral tablet, 1 tablet BID with meals x 7 days (#14).',
      content: `PRESCRIPTION ORDER (SYNTHETIC RECORD)
Date: 2023-03-11 | Patient ID: SYN-1003 | Prescriber: Dr. J. Miller, DO
Rx: Amoxicillin and Clavulanate Potassium 875/125mg Tablet | 1 tablet PO BID x 7 days | Disp: 14 | Refills: 0`
    }
  ]
};

const PatientContext = createContext(null);
const draftKey = 'mediquery-presentation-v1';

function readDemoCharts() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(draftKey) || '{}');
    return {
      patients: Array.isArray(saved.patients) ? saved.patients : [],
      records: saved.records || {}
    };
  } catch {
    return { patients: [], records: {} };
  }
}

export function PatientProvider({ children }) {
  const [activePatientId, setActivePatientId] = useState(1);
  const [demo, setDemo] = useState(readDemoCharts);
  const patients = useMemo(() => [...INITIAL_PATIENTS, ...demo.patients], [demo.patients]);
  const recordsMap = useMemo(() => {
    const combined = { ...INITIAL_RECORDS };
    for (const [id, records] of Object.entries(demo.records)) {
      combined[id] = [...records, ...(INITIAL_RECORDS[id] || [])];
    }
    return combined;
  }, [demo.records]);

  useEffect(() => {
    try {
      sessionStorage.setItem(draftKey, JSON.stringify(demo));
    } catch {
      // The demo remains usable in memory when browser storage is unavailable.
    }
  }, [demo]);

  function addDemoPatient(name) {
    const id = Math.max(Date.now(), ...demo.patients.map(patient => patient.id + 1));
    const patient = {
      id,
      name,
      display_id: `DEMO-${demo.patients.length + 1}`,
      date_span: 'Synthetic presentation chart',
      localDemo: true
    };
    setDemo(current => ({ ...current, patients: [...current.patients, patient] }));
    return id;
  }

  const activePatient = useMemo(() => {
    return patients.find(p => p.id === activePatientId) || patients[0];
  }, [patients, activePatientId]);

  const activeRecords = useMemo(() => {
    return recordsMap[activePatientId] || [];
  }, [recordsMap, activePatientId]);

  const addDocument = (patientId, newDoc) => {
    const formattedDoc = {
      ...newDoc,
      status: newDoc.status || 'Indexed',
      display_date: newDoc.doc_date || new Date().toISOString().split('T')[0],
      short_date: newDoc.doc_date ? newDoc.doc_date.substring(5) : 'Recent'
    };
    setDemo(current => ({
      ...current,
      records: {
        ...current.records,
        [patientId]: [formattedDoc, ...(current.records[patientId] || [])]
      }
    }));
  };

  const getPatient = (id) => {
    const numId = parseInt(id, 10);
    return patients.find(p => p.id === numId) || patients[0];
  };

  const getPatientRecords = (id) => {
    const numId = parseInt(id, 10);
    return recordsMap[numId] || [];
  };

  const getRecord = (patientId, recordId) => {
    const list = getPatientRecords(patientId);
    const numRecId = parseInt(recordId, 10);
    return list.find(r => r.id === numRecId);
  };

  return (
    <PatientContext.Provider value={{
      patients,
      activePatientId,
      setActivePatientId,
      activePatient,
      activeRecords,
      addDemoPatient,
      addDocument,
      getPatient,
      getPatientRecords,
      getRecord
    }}>
      {children}
    </PatientContext.Provider>
  );
}

export function usePatient() {
  const context = useContext(PatientContext);
  if (!context) {
    throw new Error('usePatient must be used within a PatientProvider');
  }
  return context;
}
