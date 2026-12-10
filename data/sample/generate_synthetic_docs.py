import os
import json
from datetime import date

SYNTHETIC_DATA = [
    # Patient SYN-1001: 58-year-old synthetic patient with Type 2 Diabetes and Hypertension
    {
        "patient_id": "SYN-1001",
        "filename": "lab_report_hba1c_2021_03_10.txt",
        "doc_type": "lab_report",
        "doc_date": "2021-03-10",
        "content": """CLINICAL LABORATORY SERVICES - METROPOLITAN GENERAL HOSPITAL (SYNTHETIC RECORD)
Patient Display ID: SYN-1001 | Date of Service: 2021-03-10 | Specimen: Venous Blood

TEST: GLYCATED HEMOGLOBIN (HbA1c)
Result: 8.4 % (High)
Reference Range: 4.0 - 5.6 %
Previous HbA1c: 8.8 % (2020-09-12)

FASTING BLOOD GLUCOSE:
Result: 162 mg/dL (High)
Reference Range: 70 - 99 mg/dL

ESTIMATED AVERAGE GLUCOSE (eAG):
Result: 194 mg/dL

INTERPRETATION:
Glycemic control remains sub-optimal. Recommend clinical review of metformin adherence and lifestyle modifications."""
    },
    {
        "patient_id": "SYN-1001",
        "filename": "consultation_endocrinology_2021_04_05.txt",
        "doc_type": "consultation_note",
        "doc_date": "2021-04-05",
        "content": """ENDOCRINOLOGY CLINIC CONSULTATION NOTE (SYNTHETIC RECORD)
Patient Display ID: SYN-1001 | Date: 2021-04-05 | Clinician: Dr. R. Adams, MD

REASON FOR CONSULT: Type 2 Diabetes follow-up following elevated HbA1c (8.4%).
HISTORY OF PRESENT ILLNESS: Patient reports fair compliance with diet. Denies hypoglycemic episodes, polyuria, polydipsia, or neuropathic symptoms in feet.
CURRENT MEDICATIONS:
- Metformin 500mg PO twice daily with meals
- Lisinopril 10mg PO daily for hypertension

PHYSICAL EXAMINATION:
BP: 134/82 mmHg | HR: 72 bpm | Weight: 84.5 kg | BMI: 28.2
Extremities: Normal monofilament sensation bilaterally. Peripheral pulses 2+ intact.

ASSESSMENT AND PLAN:
1. Suboptimally controlled Type 2 Diabetes mellitus.
2. Increasing Metformin dose from 500mg BID to 850mg BID.
3. Repeat HbA1c in 3 months. Emphasized low glycemic index dietary intake."""
    },
    {
        "patient_id": "SYN-1001",
        "filename": "prescription_metformin_lisinopril_2021_04_05.txt",
        "doc_type": "prescription",
        "doc_date": "2021-04-05",
        "content": """OUTPATIENT PRESCRIPTION ORDER (SYNTHETIC RECORD)
Date: 2021-04-05 | Patient Display ID: SYN-1001 | Prescriber: Dr. R. Adams, MD (NPI: SYN99281)

Rx 1: Metformin Hydrochloride 850 mg Oral Tablet
Sig: Take 1 tablet orally twice daily with meals.
Dispense: 60 tablets | Refills: 3

Rx 2: Lisinopril 10 mg Oral Tablet
Sig: Take 1 tablet orally once daily in morning.
Dispense: 30 tablets | Refills: 5"""
    },
    {
        "patient_id": "SYN-1001",
        "filename": "radiology_chest_xray_2021_11_18.txt",
        "doc_type": "radiology_report",
        "doc_date": "2021-11-18",
        "content": """DEPARTMENT OF RADIOLOGY - CHEST 2-VIEW (PA AND LATERAL) (SYNTHETIC RECORD)
Patient Display ID: SYN-1001 | Exam Date: 2021-11-18 | Radiologist: Dr. H. Vance, MD

CLINICAL INDICATION: Non-productive cough for 2 weeks, afebrile, evaluating for pulmonary consolidation.

FINDINGS:
LUNGS: Lung fields are clear of focal consolidation, effusion, or pneumothorax. Bronchovascular markings are within normal limits.
HEART & MEDIASTINUM: Cardiac silhouette is normal in size and contour. Mediastinal and hilar contours are unremarkable.
BONES & SOFT TISSUES: Thoracic cage intact without osseous lesions.

IMPRESSION:
1. No acute cardiopulmonary abnormality.
2. Clear lung fields without pneumonia or pulmonary edema."""
    },
    {
        "patient_id": "SYN-1001",
        "filename": "lab_report_comprehensive_metabolic_2022_02_14.txt",
        "doc_type": "lab_report",
        "doc_date": "2022-02-14",
        "content": """COMPREHENSIVE METABOLIC PANEL & LIPID PANEL (SYNTHETIC RECORD)
Patient Display ID: SYN-1001 | Date of Service: 2022-02-14 | Laboratory ID: LAB-5541

Sodium: 140 mmol/L (135 - 145)
Potassium: 4.4 mmol/L (3.5 - 5.0)
Chloride: 102 mmol/L (96 - 106)
BUN: 16 mg/dL (7 - 20)
Serum Creatinine: 0.95 mg/dL (0.70 - 1.30)
eGFR: 88 mL/min/1.73m2 (> 60)
ALT (SGPT): 24 U/L (7 - 56)
AST (SGOT): 21 U/L (10 - 40)

LIPID PROFILE:
Total Cholesterol: 218 mg/dL (High, Desirable < 200)
Triglycerides: 175 mg/dL (High, Desirable < 150)
HDL Cholesterol: 42 mg/dL (Desirable > 40)
LDL Cholesterol (calculated): 141 mg/dL (Elevated, Desirable < 100)

HbA1c: 7.1 % (Improved from 8.4%)"""
    },
    {
        "patient_id": "SYN-1001",
        "filename": "consultation_cardiology_2022_03_02.txt",
        "doc_type": "consultation_note",
        "doc_date": "2022-03-02",
        "content": """CARDIOLOGY CONSULTATION (SYNTHETIC RECORD)
Patient Display ID: SYN-1001 | Date: 2022-03-02 | Clinician: Dr. E. Martinez, MD

INDICATION: Cardiovascular risk stratification with diabetes, mild hyperlipidemia (LDL 141 mg/dL), and hypertension.
REVIEW OF SYSTEMS: Denies chest pain, exertional dyspnea, orthopnea, palpitations, or syncope.
EXAM: BP 128/78 mmHg, HR 68 bpm regular. S1/S2 present, no murmurs, rubs, or gallops. No peripheral edema.

ASSESSMENT & PLAN:
1. ASCVD Risk reduction indicated given combined diabetes and hyperlipidemia.
2. Initiating moderate-intensity statin therapy: Atorvastatin 20mg PO daily at bedtime.
3. Continue Lisinopril 10mg daily. Continue Metformin 850mg BID.
4. Target LDL reduction >= 30-49%."""
    },
    {
        "patient_id": "SYN-1001",
        "filename": "prescription_atorvastatin_2022_03_02.txt",
        "doc_type": "prescription",
        "doc_date": "2022-03-02",
        "content": """OUTPATIENT PRESCRIPTION ORDER (SYNTHETIC RECORD)
Date: 2022-03-02 | Patient Display ID: SYN-1001 | Prescriber: Dr. E. Martinez, MD

Rx: Atorvastatin Calcium 20 mg Oral Tablet
Sig: Take 1 tablet orally once daily at bedtime.
Dispense: 90 tablets | Refills: 3"""
    },
    {
        "patient_id": "SYN-1001",
        "filename": "discharge_summary_bronchitis_2022_10_15.txt",
        "doc_type": "discharge_summary",
        "doc_date": "2022-10-15",
        "content": """INPATIENT SHORT STAY DISCHARGE SUMMARY (SYNTHETIC RECORD)
Patient Display ID: SYN-1001 | Admission Date: 2022-10-13 | Discharge Date: 2022-10-15
Attending Physician: Dr. K. Patel, MD | Service: Internal Medicine

ADMISSION DIAGNOSIS: Acute exacerbation of bronchitis with wheezing.
DISCHARGE DIAGNOSIS: Resolved acute bronchitis.

HOSPITAL COURSE:
Patient presented with 4 days of fever (38.3 C), productive cough, and mild shortness of breath. Chest radiograph on admission showed no focal lobar consolidation. Treated with nebulized albuterol, short course oral prednisone (40mg tapered over 5 days), and oral Azithromycin (500mg day 1, 250mg days 2-5). Symptoms significantly improved by hospital day 2. Afebrile for > 24 hours. O2 saturation 97% on room air at discharge.

DISCHARGE MEDICATIONS:
- Complete remaining 2 days of Azithromycin 250mg daily.
- Prednisone 20mg daily x 2 days, then stop.
- Albuterol HFA 90 mcg inhaler: 2 puffs Q4-6H PRN wheezing.
- Resume baseline: Metformin 850mg BID, Lisinopril 10mg daily, Atorvastatin 20mg daily.

FOLLOW-UP: Primary care clinic visit scheduled in 10 days."""
    },
    {
        "patient_id": "SYN-1001",
        "filename": "lab_report_lipid_panel_2023_01_20.txt",
        "doc_type": "lab_report",
        "doc_date": "2023-01-20",
        "content": """LIPID PANEL & RENAL FUNCTION (SYNTHETIC RECORD)
Patient Display ID: SYN-1001 | Date: 2023-01-20 | Lab: ST. JUDE CLINICAL LAB

Total Cholesterol: 164 mg/dL (Desirable < 200)
Triglycerides: 138 mg/dL (Normal < 150)
HDL Cholesterol: 46 mg/dL (Normal > 40)
LDL Cholesterol: 90 mg/dL (Optimal < 100, down from 141 mg/dL)

Serum Creatinine: 0.92 mg/dL
HbA1c: 6.8 %

SUMMARY:
Significant improvement in LDL cholesterol following initiation of Atorvastatin 20mg. HbA1c stable at 6.8% on Metformin 850mg BID."""
    },
    {
        "patient_id": "SYN-1001",
        "filename": "consultation_routine_wellness_2023_06_18.txt",
        "doc_type": "consultation_note",
        "doc_date": "2023-06-18",
        "content": """ANNUAL COMPREHENSIVE WELLNESS VISIT (SYNTHETIC RECORD)
Patient Display ID: SYN-1001 | Date: 2023-06-18 | Provider: Dr. S. Rao, MD

HISTORY & ROS:
Patient reports feeling well. Adherent to medications: Metformin 850mg BID, Lisinopril 10mg daily, Atorvastatin 20mg daily. No episodes of chest pain, shortness of breath, or hypoglycemia. Walking 30 minutes 4 times weekly.

VITALS: BP 122/76 mmHg | Pulse 70 bpm | Weight 82.1 kg (down 2.4 kg from 2021).
EYE EXAM: Dilated retinal exam performed off-site in March 2023 showed no diabetic retinopathy.
FOOT EXAM: Normal visual inspection, no calluses or ulcers, normal vibration and pinprick sensation.

PLAN:
1. Excellent blood pressure and glycemic control.
2. Continue existing medication regimen unchanged.
3. Routine annual lab screening ordered for November 2023."""
    },
    {
        "patient_id": "SYN-1001",
        "filename": "radiology_carotid_ultrasound_2023_11_05.txt",
        "doc_type": "radiology_report",
        "doc_date": "2023-11-05",
        "content": """DUPLEX ULTRASOUND OF EXTRACRANIAL CAROTID ARTERIES (SYNTHETIC RECORD)
Patient Display ID: SYN-1001 | Date: 2023-11-05 | Interpreting Radiologist: Dr. N. Cho, MD

INDICATION: Screening for carotid atherosclerosis in patient with vascular risk factors.

FINDINGS:
RIGHT CAROTID:
- Peak systolic velocity (PSV) in Common Carotid Artery (CCA): 78 cm/s
- Internal Carotid Artery (ICA) PSV: 82 cm/s (ICA/CCA ratio: 1.05)
- Minimal intimal-medial thickening without hemodynamically significant stenosis (< 20% diameter reduction).

LEFT CAROTID:
- CCA PSV: 74 cm/s
- ICA PSV: 88 cm/s (ICA/CCA ratio: 1.19)
- Mild calcified plaque at the carotid bifurcation without significant stenosis (< 25%).
- Vertebral arteries: Antegrade flow bilaterally.

IMPRESSION:
Mild bilateral non-hemodynamically significant carotid atherosclerotic disease (< 30% stenosis)."""
    },
    {
        "patient_id": "SYN-1001",
        "filename": "prescription_medication_refill_2024_01_10.txt",
        "doc_type": "prescription",
        "doc_date": "2024-01-10",
        "content": """MAINTENANCE MEDICATION REFILL ORDER (SYNTHETIC RECORD)
Date: 2024-01-10 | Patient Display ID: SYN-1001 | Prescriber: Dr. S. Rao, MD

1. Metformin HCl 850mg tablet | Take 1 tablet orally BID with meals | Disp: 180 | Refills: 3
2. Lisinopril 10mg tablet | Take 1 tablet orally once daily | Disp: 90 | Refills: 3
3. Atorvastatin 20mg tablet | Take 1 tablet orally once daily at bedtime | Disp: 90 | Refills: 3"""
    },

    # Patient SYN-1002: Synthetic patient with chronic low back pain and osteoarthritis
    {
        "patient_id": "SYN-1002",
        "filename": "consultation_orthopedic_spine_2022_05_12.txt",
        "doc_type": "consultation_note",
        "doc_date": "2022-05-12",
        "content": """ORTHOPEDIC SPINE CONSULTATION (SYNTHETIC RECORD)
Patient Display ID: SYN-1002 | Date: 2022-05-12 | Clinician: Dr. T. Jenkins, MD

CHIEF COMPLAINT: Low back pain radiating into right posterolateral thigh for 4 months.
HISTORY: 64-year-old patient notes gradual onset after lifting heavy garden soil. Pain rated 6/10, worsening with prolonged sitting or flexion. Denies bowel or bladder dysfunction, lower extremity weakness, or saddle anesthesia.

PHYSICAL EXAM:
Gait: Steady, non-antalgic.
Lumbar Spine: Tenderness to palpation over L4-L5 and L5-S1 paraspinal region. Range of motion limited on forward flexion to 45 degrees.
Neurological: Motor strength 5/5 in all lower extremity muscle groups bilaterally (L2-S1). Sensation intact to light touch. Straight leg raise test positive on the right at 50 degrees, negative on the left. Patellar and Achilles reflexes 2+ symmetrical.

RECOMMENDATION:
1. Lumbar Spine MRI ordered.
2. Physical therapy twice weekly for 6 weeks focusing on core stability.
3. Prescribed Meloxicam 15mg PO daily with food."""
    },
    {
        "patient_id": "SYN-1002",
        "filename": "radiology_mri_lumbar_spine_2022_05_25.txt",
        "doc_type": "radiology_report",
        "doc_date": "2022-05-25",
        "content": """MAGNETIC RESONANCE IMAGING (MRI) OF LUMBAR SPINE WITHOUT CONTRAST (SYNTHETIC RECORD)
Patient Display ID: SYN-1002 | Date: 2022-05-25 | Radiologist: Dr. L. Chang, MD

TECHNIQUE: Multiplanar multi-echo sagittal and axial T1 and T2 weighted sequences.

FINDINGS:
L1-L2, L2-L3: Normal disc height and contour. No spinal canal or neural foraminal stenosis.
L3-L4: Mild disc desiccation with subtle circumferential disc bulge. Facet arthropathy is minimal. No canal stenosis.
L4-L5: Moderate disc desiccation and disc height loss. Right paracentral disc protrusion measuring 3 mm, causing mild impingement upon the traversing right L5 nerve root in the lateral recess. Mild bilateral facet joint arthropathy. Mild neural foraminal narrowing on the right.
L5-S1: Mild disc bulging without significant central canal stenosis. Bilateral neural foramina patent.
Conus medullaris terminates normally at L1-L2.

IMPRESSION:
1. L4-L5 right paracentral disc protrusion with mild right L5 lateral recess nerve root abutment.
2. Multilevel mild facet arthropathy without high-grade central canal stenosis."""
    },
    {
        "patient_id": "SYN-1002",
        "filename": "prescription_meloxicam_omeprazole_2022_05_28.txt",
        "doc_type": "prescription",
        "doc_date": "2022-05-28",
        "content": """OUTPATIENT PRESCRIPTION (SYNTHETIC RECORD)
Date: 2022-05-28 | Patient Display ID: SYN-1002 | Prescriber: Dr. T. Jenkins, MD

Rx 1: Meloxicam 15 mg Oral Tablet
Sig: Take 1 tablet orally once daily with food.
Dispense: 30 tablets | Refills: 2

Rx 2: Omeprazole 20 mg Delayed-Release Oral Capsule
Sig: Take 1 capsule orally once daily 30 minutes before breakfast for GI mucosal protection.
Dispense: 30 capsules | Refills: 2"""
    },
    {
        "patient_id": "SYN-1002",
        "filename": "consultation_physical_therapy_discharge_2022_08_10.txt",
        "doc_type": "consultation_note",
        "doc_date": "2022-08-10",
        "content": """PHYSICAL THERAPY DISCHARGE SUMMARY (SYNTHETIC RECORD)
Patient Display ID: SYN-1002 | Date: 2022-08-10 | Physical Therapist: M. Torres, DPT

INITIAL ASSESSMENT (2022-06-02): Patient presented with Lumbar radiculopathy score 6/10, Oswestry Disability Index (ODI) 38%.
INTERVENTIONS: 12 sessions completed. Core stabilization, McKenzie extension exercises, pelvic tilts, hamstring/piriformis stretching, postural retraining.
DISCHARGE STATUS: Pain improved from 6/10 to 1/10. ODI decreased to 12%. Negative straight leg raise bilaterally. Patient transitioned to independent home exercise program 4x/week."""
    },
    {
        "patient_id": "SYN-1002",
        "filename": "lab_report_basic_metabolic_2023_04_02.txt",
        "doc_type": "lab_report",
        "doc_date": "2023-04-02",
        "content": """LABORATORY REPORT - RENAL FUNCTION & BLOOD COUNT (SYNTHETIC RECORD)
Patient Display ID: SYN-1002 | Date: 2023-04-02

Hemoglobin: 14.1 g/dL (13.5 - 17.5)
Hematocrit: 42.0 % (41 - 50)
WBC: 6.2 x10^3/uL (4.5 - 11.0)
Platelets: 235 x10^3/uL (150 - 450)
BUN: 14 mg/dL (7 - 20)
Creatinine: 0.88 mg/dL (0.6 - 1.2)
eGFR: 92 mL/min/1.73m2

Remarks: Renal function and complete blood count within normal physiological limits."""
    },
    {
        "patient_id": "SYN-1002",
        "filename": "consultation_orthopedic_followup_2023_10_14.txt",
        "doc_type": "consultation_note",
        "doc_date": "2023-10-14",
        "content": """ORTHOPEDIC SPINE 18-MONTH FOLLOW-UP (SYNTHETIC RECORD)
Patient Display ID: SYN-1002 | Date: 2023-10-14 | Clinician: Dr. T. Jenkins, MD

STATUS: Patient reports low back pain remains well-managed with home exercises. No radicular symptoms down either leg. No longer requiring daily Meloxicam; uses occasional acetaminophen for post-activity stiffness.
NEUROLOGICAL: Motor strength 5/5 lower extremities. Sensation intact. DTRs 2+ symmetrical.
PLAN: Continue conservative home program. Return PRN recurrence of symptoms."""
    },

    # Patient SYN-1003: Synthetic patient with asthma and seasonal allergies
    {
        "patient_id": "SYN-1003",
        "filename": "consultation_pulmonology_2021_06_15.txt",
        "doc_type": "consultation_note",
        "doc_date": "2021-06-15",
        "content": """PULMONOLOGY AND ALLERGY EVALUATION (SYNTHETIC RECORD)
Patient Display ID: SYN-1003 | Date: 2021-06-15 | Clinician: Dr. A. Gomez, MD

CHIEF COMPLAINT: Frequent nocturnal coughing and wheezing during spring/summer.
SPIROMETRY RESULTS:
- FEV1: 2.10 L (70% predicted)
- FVC: 3.25 L (86% predicted)
- FEV1/FVC ratio: 0.65 (Significant obstructive pattern)
Post-bronchodilator (albuterol 4 puffs):
- FEV1 increased to 2.48 L (18% improvement, positive reversibility)

DIAGNOSIS: Moderate persistent allergic asthma.
PLAN:
1. Start Fluticasone propionate / Salmeterol (Advair Diskus) 100/50 mcg 1 inhalation BID.
2. Albuterol HFA inhaler 90 mcg 2 puffs Q4H PRN acute symptoms.
3. Cetirizine 10mg PO daily for allergic rhinitis."""
    },
    {
        "patient_id": "SYN-1003",
        "filename": "prescription_advair_albuterol_2021_06_15.txt",
        "doc_type": "prescription",
        "doc_date": "2021-06-15",
        "content": """OUTPATIENT PRESCRIPTION ORDER (SYNTHETIC RECORD)
Date: 2021-06-15 | Patient Display ID: SYN-1003 | Prescriber: Dr. A. Gomez, MD

Rx 1: Fluticasone propionate / Salmeterol 100/50 mcg Inhalation Powder
Sig: Inhale 1 blister orally twice daily (morning and evening). Rinse mouth after use.
Dispense: 1 inhaler (60 doses) | Refills: 5

Rx 2: Albuterol Sulfate 90 mcg/actuation HFA Inhaler
Sig: Inhale 2 puffs every 4 to 6 hours as needed for shortness of breath or cough.
Dispense: 1 canister (8.5 g) | Refills: 3

Rx 3: Cetirizine HCl 10 mg Oral Tablet
Sig: Take 1 tablet orally once daily in evening.
Dispense: 90 tablets | Refills: 3"""
    },
    {
        "patient_id": "SYN-1003",
        "filename": "lab_report_ige_allergens_2021_07_01.txt",
        "doc_type": "lab_report",
        "doc_date": "2021-07-01",
        "content": """ALLERGEN SPECIFIC IGE BLOOD TEST (SYNTHETIC RECORD)
Patient Display ID: SYN-1003 | Date: 2021-07-01 | Lab: ALLERGY LAB DIAGNOSTICS

Total Serum IgE: 320 kU/L (Elevated, Reference: < 100 kU/L)

SPECIFIC ALLERGEN PANEL:
- Timothy Grass Pollen: 18.4 kUA/L (Class 4, Strong Positive)
- Birch Tree Pollen: 8.9 kUA/L (Class 3, Moderate Positive)
- Dust Mite (D. pteronyssinus): 12.1 kUA/L (Class 3, Moderate Positive)
- Cat Dander: 0.15 kUA/L (Class 0, Negative)
- Dog Dander: 0.20 kUA/L (Class 0, Negative)
- Alternaria alternata (Mold): 0.10 kUA/L (Class 0, Negative)

INTERPRETATION:
Marked sensitization to grass pollen, tree pollen, and house dust mites, correlating with seasonal and nocturnal asthma exacerbations."""
    },
    {
        "patient_id": "SYN-1003",
        "filename": "consultation_pulmonology_followup_2022_09_19.txt",
        "doc_type": "consultation_note",
        "doc_date": "2022-09-19",
        "content": """PULMONOLOGY FOLLOW-UP (SYNTHETIC RECORD)
Patient Display ID: SYN-1003 | Date: 2022-09-19 | Clinician: Dr. A. Gomez, MD

ASSESSMENT: Well-controlled asthma on maintenance Fluticasone/Salmeterol 100/50 mcg BID.
Albuterol rescue inhaler usage reduced to less than once per month. Nocturnal awakenings: zero over last 6 months.
SPIROMETRY:
- FEV1: 2.55 L (85% predicted)
- FEV1/FVC ratio: 0.78 (Resolved obstruction)

PLAN: Continue current controller regimen. Maintain environmental dust mite allergen avoidance."""
    },
    {
        "patient_id": "SYN-1003",
        "filename": "discharge_summary_allergic_rhinitis_sinusitis_2023_03_11.txt",
        "doc_type": "discharge_summary",
        "doc_date": "2023-03-11",
        "content": """AMBULATORY CARE DISCHARGE SUMMARY (SYNTHETIC RECORD)
Patient Display ID: SYN-1003 | Date: 2023-03-11 | Provider: Urgent Care Health Center

PRESENTING PROBLEM: Acute maxillary facial pain, nasal purulent drainage, and headache x 10 days.
DIAGNOSIS: Acute bacterial rhinosinusitis complicating seasonal allergic flare.
MANAGEMENT: Prescribed Amoxicillin-Clavulanate (Augmentin) 875/125mg PO BID x 7 days. Saline nasal irrigation BID. Continued Advair and Cetirizine.
DISCHARGE CONDITION: Stable. Symptoms expected to resolve within 48-72 hours of antibiotic initiation."""
    },
    {
        "patient_id": "SYN-1003",
        "filename": "prescription_amoxicillin_clavulanate_2023_03_11.txt",
        "doc_type": "prescription",
        "doc_date": "2023-03-11",
        "content": """PRESCRIPTION ORDER (SYNTHETIC RECORD)
Date: 2023-03-11 | Patient Display ID: SYN-1003 | Prescriber: Dr. J. Miller, DO

Rx: Amoxicillin and Clavulanate Potassium 875 mg / 125 mg Oral Tablet
Sig: Take 1 tablet orally twice daily with meals for 7 days.
Dispense: 14 tablets | Refills: 0"""
    }
]

def generate():
    target_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "generated")
    os.makedirs(target_dir, exist_ok=True)
    manifest = []
    
    for item in SYNTHETIC_DATA:
        filepath = os.path.join(target_dir, item["filename"])
        with open(filepath, "w", encoding="utf-8") as f:
            f.write(item["content"].strip())
        manifest.append({
            "patient_id": item["patient_id"],
            "filename": item["filename"],
            "doc_type": item["doc_type"],
            "doc_date": item["doc_date"],
            "path": "data/sample/generated/" + item["filename"]
        })
    
    manifest_path = os.path.join(target_dir, "manifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    print(f"Generated {len(manifest)} synthetic records in {target_dir}")

if __name__ == "__main__":
    generate()
