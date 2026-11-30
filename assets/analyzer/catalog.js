/* BioLinked biomarker catalog.
   Reference intervals are typical fasting adult ranges published by major US
   laboratories (Quest Diagnostics and Labcorp directories) unless a row is
   marked lab-only. Sex-specific rows are used when those directories split
   them. Optimal bands are narrower targets from a named source (ADA, AHA/CDC,
   NCEP, or a labeled wellness band inside the reference interval). They are
   not diagnoses.
   Assay-dependent markers (labOnly) are recognized on reports and scored only
   against the reference range printed on that report.
   Critical columns are commonly published hospital critical-call thresholds.
   A laboratory's own critical policy is the one that applies to that draw. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BLCatalog = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var CATEGORIES = [
    ['cbc', 'Complete blood count'],
    ['cmp', 'Metabolic panel'],
    ['lipids', 'Lipids'],
    ['advanced-lipids', 'Advanced lipids'],
    ['glucose', 'Glucose and insulin'],
    ['inflammation', 'Inflammation'],
    ['thyroid', 'Thyroid'],
    ['hormones', 'Hormones'],
    ['liver', 'Liver'],
    ['kidney', 'Kidney'],
    ['iron', 'Iron'],
    ['vitamins', 'Vitamins and minerals'],
    ['cardiac', 'Heart markers'],
    ['coagulation', 'Clotting'],
    ['immune', 'Immune proteins'],
    ['urine', 'Urine'],
    ['other', 'Other measured markers']
  ];

  /* id|name|cat|unit|sex|refLo|refHi|optLo|optHi|critLo|critHi|family|flags|aliases
     sex: a any, m male, f female. Empty number = none.
     flags: F fasting-sensitive, L lab-range-only (catalog range is not used to score),
            P PhenoAge input, U unit-specific refs live in UNIT_REFS. */
  var RAW = [
    'wbc|White blood cells|cbc|10^3/uL|a|4.5|11||||2|40||P|wbc;white blood cell;white blood cell count;leukocytes',
    'rbc|Red blood cells|cbc|10^6/uL|m|4.2|5.8||||||rbc;red blood cell;erythrocytes',
    'rbc|Red blood cells|cbc|10^6/uL|f|3.8|5.1||||||rbc;red blood cell;erythrocytes',
    'hgb|Hemoglobin|cbc|g/dL|m|13.2|17.1|||7|||hemoglobin|P|hemoglobin;hgb;haemoglobin',
    'hgb|Hemoglobin|cbc|g/dL|f|11.7|15.5|||7|||hemoglobin|P|hemoglobin;hgb;haemoglobin',
    'hct|Hematocrit|cbc|%|m|38.5|50||||||hematocrit;hct',
    'hct|Hematocrit|cbc|%|f|34|44.5||||||hematocrit;hct',
    'mcv|MCV|cbc|fL|a|80|100|||||P|mcv;mean corpuscular volume;mean cell volume',
    'mch|MCH|cbc|pg|a|27|33||||||mch;mean corpuscular hemoglobin',
    'mchc|MCHC|cbc|g/dL|a|32|36||||||mchc;mean corpuscular hemoglobin concentration',
    'rdw|RDW|cbc|%|a|11.5|14.5|||||P|rdw;red cell distribution;rdw-cv',
    'plt|Platelets|cbc|10^3/uL|a|150|450|||20|1000||platelets;platelet count;plt',
    'mpv|MPV|cbc|fL|a|7.5|12.5||||||mpv;mean platelet volume',
    'neut_pct|Neutrophils|cbc|%|a|40|75||||||neutrophils %;neutrophil %;neutrophils;segs;segmented neutrophils',
    'neut_abs|Absolute neutrophils|cbc|10^3/uL|a|1.8|7.7|||0.5|||absolute neutrophils;neutrophils absolute;anc;neutrophil absolute',
    'lymph_pct|Lymphocytes|cbc|%|a|20|45|||||P|lymphocytes %;lymphocyte %;lymphs %;lymphocytes',
    'lymph_abs|Absolute lymphocytes|cbc|10^3/uL|a|1|4.8||||||absolute lymphocytes;lymphocytes absolute;lymphs absolute',
    'mono_pct|Monocytes|cbc|%|a|2|10||||||monocytes %;monocyte %;monos %',
    'mono_abs|Absolute monocytes|cbc|10^3/uL|a|0.2|0.9||||||absolute monocytes;monocytes absolute',
    'eos_pct|Eosinophils|cbc|%|a|0|5||||||eosinophils %;eosinophil %;eos %',
    'eos_abs|Absolute eosinophils|cbc|10^3/uL|a|0|0.5||||||absolute eosinophils;eosinophils absolute',
    'baso_pct|Basophils|cbc|%|a|0|1||||||basophils %;basophil %',
    'baso_abs|Absolute basophils|cbc|10^3/uL|a|0|0.2||||||absolute basophils;basophils absolute',
    'nrbc|Nucleated RBC|cbc|/100 WBC|a|0|0||||||nucleated rbc;nrbc',
    'retic_pct|Reticulocytes|cbc|%|a|0.5|1.5||||||reticulocytes;reticulocyte %;retic count',
    'imm_gran|Immature granulocytes|cbc|%|a|0|0.5||||||immature granulocytes;ig %',

    'glucose|Fasting glucose|glucose|mg/dL|a|70|99|70|90|40|500|glucose|FP|glucose;glucose, fasting;fasting glucose;gluc;glu',
    'hba1c|HbA1c|glucose|%|a|4|5.6|4|5.3||a1c||hba1c;hemoglobin a1c;glycated hemoglobin;a1c;hgba1c',
    'insulin|Fasting insulin|glucose|uIU/mL|a|2|25|2|10||insulin|F|insulin;insulin, fasting;fasting insulin',
    'cpeptide|C-peptide|glucose|ng/mL|a|0.8|3.85||||cpeptide||c-peptide;c peptide',
    'fructosamine|Fructosamine|glucose|umol/L|a|205|285||||||fructosamine',
    'homa|HOMA-IR|glucose|index|a||| |2|||L|homa-ir;homa ir',
    'leptin|Leptin|glucose|ng/mL|a||||||L|leptin',
    'adiponectin|Adiponectin|glucose|ug/mL|a||||||L|adiponectin',

    'bun|BUN|kidney|mg/dL|a|7|20||||bun||bun;urea nitrogen;blood urea nitrogen',
    'creatinine|Creatinine|kidney|mg/dL|m|0.7|1.3|||||creatinine|P|creatinine;creat',
    'creatinine|Creatinine|kidney|mg/dL|f|0.5|1.1|||||creatinine|P|creatinine;creat',
    'egfr|eGFR|kidney|mL/min/1.73m2|a|60||90||||egfr;gfr;estimated gfr',
    'cystatin|Cystatin C|kidney|mg/L|a|0.6|1||||||cystatin c;cystatin-c',
    'bun_cr|BUN/creatinine ratio|kidney|ratio|a|10|20||||||bun/creatinine;bun/creat ratio;urea nitrogen/creatinine',
    'microalb|Urine microalbumin|urine|mg/L|a||||||L|microalbumin;urine albumin;albumin, urine',
    'acr|Albumin/creatinine ratio|urine|mg/g|a|0|30||||||albumin/creatinine;microalbumin/creatinine;acr;uacr',

    'sodium|Sodium|cmp|mmol/L|a|135|145|||120|160||sodium;na',
    'potassium|Potassium|cmp|mmol/L|a|3.5|5.2|||2.8|6.2||potassium;k',
    'chloride|Chloride|cmp|mmol/L|a|98|110||||||chloride;cl',
    'co2|Carbon dioxide|cmp|mmol/L|a|22|29|||10|40||carbon dioxide;co2;bicarbonate;hco3',
    'calcium|Calcium|cmp|mg/dL|a|8.6|10.3|||6.5|13|calcium||calcium;ca',
    'ion_ca|Ionized calcium|cmp|mmol/L|a|1.12|1.32||||||ionized calcium;calcium, ionized',
    'protein|Total protein|cmp|g/dL|a|6|8.3||||protein||total protein;protein, total',
    'albumin|Albumin|cmp|g/dL|a|3.5|5.2||||albumin|P|albumin',
    'globulin|Globulin|cmp|g/dL|a|2|3.5||||||globulin',
    'ag_ratio|Albumin/globulin ratio|cmp|ratio|a|1.1|2.5||||||a/g ratio;albumin/globulin;ag ratio',
    'anion|Anion gap|cmp|mmol/L|a|8|16||||||anion gap',
    'osmo|Osmolality|cmp|mOsm/kg|a|275|295||||||osmolality;osmolarity',
    'phosphorus|Phosphorus|cmp|mg/dL|a|2.5|4.5||||||phosphorus;phosphate',
    'magnesium|Magnesium|vitamins|mg/dL|a|1.7|2.3||||magnesium||magnesium;mg',

    'bili_t|Bilirubin, total|liver|mg/dL|a|0.2|1.2||||bili||bilirubin, total;total bilirubin;bilirubin total;tbil',
    'bili_d|Bilirubin, direct|liver|mg/dL|a|0|0.3||||bili||bilirubin, direct;direct bilirubin;conjugated bilirubin',
    'alp|Alkaline phosphatase|liver|U/L|a|40|129|||||P|alkaline phosphatase;alp;alk phos',
    'alt|ALT|liver|U/L|m|0|44||||||alt;alanine aminotransferase;sgpt',
    'alt|ALT|liver|U/L|f|0|32||||||alt;alanine aminotransferase;sgpt',
    'ast|AST|liver|U/L|a|0|40||||||ast;aspartate aminotransferase;sgot',
    'ggt|GGT|liver|U/L|m|0|65||||||ggt;gamma-glutamyl transferase;gamma gt',
    'ggt|GGT|liver|U/L|f|0|40||||||ggt;gamma-glutamyl transferase;gamma gt',
    'ldh|LDH|liver|U/L|a|122|222||||||ldh;lactate dehydrogenase',
    'ammonia|Ammonia|liver|umol/L|a|11|32||||||ammonia',
    'amylase|Amylase|liver|U/L|a|30|110||||||amylase',
    'lipase|Lipase|liver|U/L|a|0|60||||||lipase',

    'tc|Total cholesterol|lipids|mg/dL|a||239||199||cholesterol||cholesterol, total;total cholesterol;cholesterol',
    'hdl|HDL cholesterol|lipids|mg/dL|m|40|||60||cholesterol||hdl;hdl cholesterol;hdl-c',
    'hdl|HDL cholesterol|lipids|mg/dL|f|50|||60||cholesterol||hdl;hdl cholesterol;hdl-c',
    'ldl|LDL cholesterol|lipids|mg/dL|a||129||99||cholesterol|F|ldl;ldl cholesterol;ldl-c;ldl calculated',
    'trig|Triglycerides|lipids|mg/dL|a||149||99||triglyceride|F|triglycerides;triglyceride;trigs',
    'non_hdl|Non-HDL cholesterol|lipids|mg/dL|a||159||129||cholesterol||non-hdl;non hdl cholesterol',
    'vldl|VLDL cholesterol|lipids|mg/dL|a|5|40||||cholesterol||vldl;vldl cholesterol',
    'tc_hdl|Total cholesterol/HDL|lipids|ratio|a||5||3.5||||cholesterol/hdl;tc/hdl;chol/hdl ratio',
    'trig_hdl|Triglyceride/HDL|lipids|ratio|a||3||2||||triglyceride/hdl;trig/hdl',
    'apob|Apolipoprotein B|advanced-lipids|mg/dL|a||130||90||||apolipoprotein b;apo b;apob',
    'apoa1|Apolipoprotein A1|advanced-lipids|mg/dL|m|110||||||apolipoprotein a1;apo a1;apoa1;apo a-1',
    'apoa1|Apolipoprotein A1|advanced-lipids|mg/dL|f|120||||||apolipoprotein a1;apo a1;apoa1;apo a-1',
    'lpa|Lipoprotein(a)|advanced-lipids|mg/dL|a||||||U|lipoprotein(a);lipoprotein (a);lp(a);lpa',
    'ldl_p|LDL particle number|advanced-lipids|nmol/L|a||1299||999||||ldl-p;ldl particle number;ldl-p (nmol/l)',
    'small_ldl|Small LDL particles|advanced-lipids|nmol/L|a||||||L|small ldl;ldl small;small ldl-p',
    'hdl_p|HDL particle number|advanced-lipids|umol/L|a||||||L|hdl-p;hdl particle number',
    'remnant|Remnant cholesterol|advanced-lipids|mg/dL|a||30||||||remnant cholesterol',
    'lppla2|Lp-PLA2|advanced-lipids|nmol/min/mL|a||||||L|lp-pla2;lppla2;plaq',
    'oxldl|Oxidized LDL|advanced-lipids|U/L|a||||||L|oxidized ldl;oxldl;ox-ldl',

    'hscrp|hs-CRP|inflammation|mg/L|a||3||1|10|crp||hs-crp;hscrp;crp;c-reactive protein;high sensitivity crp',
    'esr|ESR|inflammation|mm/hr|m|0|20||||||esr;sed rate;sedimentation rate',
    'esr|ESR|inflammation|mm/hr|f|0|30||||||esr;sed rate;sedimentation rate',
    'fibrinogen|Fibrinogen|inflammation|mg/dL|a|200|400||||||fibrinogen',
    'homocysteine|Homocysteine|inflammation|umol/L|a||15||10||||homocysteine;hcy',
    'il6|Interleukin-6|inflammation|pg/mL|a||||||L|interleukin-6;il-6;il6',
    'tnf|TNF-alpha|inflammation|pg/mL|a||||||L|tnf-alpha;tnf alpha;tumor necrosis factor',

    'tsh|TSH|thyroid|mIU/L|a|0.4|4.5||||||tsh;thyroid stimulating hormone;thyrotropin',
    'ft4|Free T4|thyroid|ng/dL|a|0.8|1.8||||||free t4;ft4;t4, free;thyroxine, free',
    'ft3|Free T3|thyroid|pg/mL|a|2.3|4.2||||||free t3;ft3;t3, free;triiodothyronine, free',
    'tt4|Total T4|thyroid|ug/dL|a|4.5|12||||||t4, total;total t4;thyroxine',
    'tt3|Total T3|thyroid|ng/dL|a|80|200||||||t3, total;total t3;triiodothyronine',
    't3up|T3 uptake|thyroid|%|a|24|39||||||t3 uptake;t3 resin uptake',
    'tpo|TPO antibodies|thyroid|IU/mL|a||||||L|tpo;thyroid peroxidase;tpo antibodies;anti-tpo',
    'tgab|Thyroglobulin antibodies|thyroid|IU/mL|a||||||L|thyroglobulin antibodies;tgab;anti-tg',
    'rt3|Reverse T3|thyroid|ng/dL|a||||||L|reverse t3;rt3',
    'thyroglobulin|Thyroglobulin|thyroid|ng/mL|a||||||L|thyroglobulin',

    'tt|Total testosterone|hormones|ng/dL|m|264|916||||testosterone||testosterone, total;total testosterone;testosterone',
    'tt|Total testosterone|hormones|ng/dL|f||||||testosterone|L|testosterone, total;total testosterone;testosterone',
    'ft|Free testosterone|hormones|pg/mL|a||||||L|free testosterone;testosterone, free',
    'shbg|SHBG|hormones|nmol/L|m|10|57||||||shbg;sex hormone binding globulin',
    'shbg|SHBG|hormones|nmol/L|f|18|144||||||shbg;sex hormone binding globulin',
    'e2|Estradiol|hormones|pg/mL|m|10|40||||estradiol||estradiol;e2;estradiol, ultrasensitive',
    'e2|Estradiol|hormones|pg/mL|f||||||estradiol|L|estradiol;e2',
    'progesterone|Progesterone|hormones|ng/mL|a||||||L|progesterone',
    'lh|LH|hormones|mIU/mL|m|1.5|9.3||||||lh;luteinizing hormone',
    'lh|LH|hormones|mIU/mL|f||||||L|lh;luteinizing hormone',
    'fsh|FSH|hormones|mIU/mL|m|1.4|12.8||||||fsh;follicle stimulating hormone',
    'fsh|FSH|hormones|mIU/mL|f||||||L|fsh;follicle stimulating hormone',
    'dheas|DHEA-S|hormones|ug/dL|a||||||L|dhea-s;dhea sulfate;dheas',
    'cortisol|Cortisol, morning|hormones|ug/dL|a|6.2|19.4||||||cortisol;cortisol, am;cortisol am;am cortisol',
    'cortisol_pm|Cortisol, evening|hormones|ug/dL|a||||||L|cortisol, pm;pm cortisol;evening cortisol',
    'acth|ACTH|hormones|pg/mL|a|7.2|63||||||acth;adrenocorticotropic hormone',
    'igf1|IGF-1|hormones|ng/mL|a||||||L|igf-1;igf1;insulin-like growth factor',
    'prolactin|Prolactin|hormones|ng/mL|m|2|18||||||prolactin',
    'prolactin|Prolactin|hormones|ng/mL|f|2|29||||||prolactin',
    'psa|PSA|hormones|ng/mL|m||4||||||psa;prostate specific antigen',
    'dht|DHT|hormones|ng/dL|a||||||L|dht;dihydrotestosterone',
    'amh|AMH|hormones|ng/mL|a||||||L|amh;anti-mullerian hormone',
    'androstenedione|Androstenedione|hormones|ng/dL|a||||||L|androstenedione',
    'ohp17|17-OH progesterone|hormones|ng/dL|a||||||L|17-oh progesterone;17 hydroxyprogesterone',
    'pth|PTH|hormones|pg/mL|a|15|65||||||pth;parathyroid hormone;intact pth',
    'gh|Growth hormone|hormones|ng/mL|a||||||L|growth hormone;hgh;gh',

    'iron|Iron|iron|ug/dL|m|50|180||||iron||iron;serum iron',
    'iron|Iron|iron|ug/dL|f|40|160||||iron||iron;serum iron',
    'tibc|TIBC|iron|ug/dL|a|250|450||||iron||tibc;total iron binding;iron binding capacity',
    'uibc|UIBC|iron|ug/dL|a|150|375||||iron||uibc;unsaturated iron binding',
    'sat|Transferrin saturation|iron|%|a|15|50||||||transferrin saturation;iron saturation;% saturation;tsat',
    'ferritin|Ferritin|iron|ng/mL|m|30|400||||||ferritin',
    'ferritin|Ferritin|iron|ng/mL|f|15|150||||||ferritin',
    'transferrin|Transferrin|iron|mg/dL|a|200|360||||||transferrin',

    'vitd|Vitamin D, 25-OH|vitamins|ng/mL|a|30|100|30|60||vitd||vitamin d;25-oh vitamin d;25-hydroxyvitamin d;25 oh d',
    'b12|Vitamin B12|vitamins|pg/mL|a|232|1245|400|||b12||vitamin b12;b12;cobalamin',
    'folate|Folate|vitamins|ng/mL|a|3||5.5||||folate||folate;folic acid;folate, serum',
    'rbc_folate|RBC folate|vitamins|ng/mL|a|280||||||rbc folate;folate, rbc',
    'mma|Methylmalonic acid|vitamins|nmol/L|a|0|370||||||methylmalonic acid;mma',
    'zinc|Zinc|vitamins|ug/dL|a|60|120||||||zinc',
    'copper|Copper|vitamins|ug/dL|a|70|140||||||copper',
    'selenium|Selenium|vitamins|ug/L|a|70|150||||||selenium',
    'vita|Vitamin A|vitamins|ug/dL|a|38|98||||||vitamin a;retinol',
    'vite|Vitamin E|vitamins|mg/L|a|5.5|17||||||vitamin e;alpha tocopherol;alpha-tocopherol',
    'vitc|Vitamin C|vitamins|mg/dL|a|0.4|2||||||vitamin c;ascorbic acid',
    'vitb6|Vitamin B6|vitamins|ug/L|a|5|50||||||vitamin b6;pyridoxine;b6',
    'vitb1|Vitamin B1|vitamins|nmol/L|a|70|180||||||vitamin b1;thiamine;b1',
    'vitb2|Vitamin B2|vitamins|ug/L|a||||||L|vitamin b2;riboflavin',
    'rbc_mag|RBC magnesium|vitamins|mg/dL|a||||||L|rbc magnesium;magnesium, rbc',
    'omega3|Omega-3 index|vitamins|%|a|4||8||||omega-3 index;omega 3 index',
    'chromium|Chromium|vitamins|ug/L|a||||||L|chromium',
    'iodine|Iodine|vitamins|ug/L|a||||||L|iodine',
    'manganese|Manganese|vitamins|ug/L|a||||||L|manganese',

    'ua|Uric acid|other|mg/dL|m|3.5|7.2||||uric||uric acid;urate',
    'ua|Uric acid|other|mg/dL|f|2.5|6.2||||uric||uric acid;urate',
    'ck|CK|other|U/L|m|30|200||||||ck;creatine kinase;cpk',
    'ck|CK|other|U/L|f|20|180||||||ck;creatine kinase;cpk',
    'lactate|Lactate|other|mmol/L|a|0.5|2.2|||4|||lactate;lactic acid',
    'bhb|Beta-hydroxybutyrate|other|mmol/L|a||||||L|beta-hydroxybutyrate;bhb;ketones',

    'trop|hs-Troponin|cardiac|ng/L|a||||||L|troponin;hs-troponin;troponin i;troponin t;hs-ctni;hs-ctnt',
    'bnp|BNP|cardiac|pg/mL|a||100||||||bnp;b-type natriuretic peptide',
    'ntprobnp|NT-proBNP|cardiac|pg/mL|a||||||L|nt-probnp;nt probnp;n-terminal pro-bnp',
    'ckmb|CK-MB|cardiac|ng/mL|a||||||L|ck-mb;ckmb',

    'inr|INR|coagulation|ratio|a|0.8|1.2|||5|||inr',
    'pt|Prothrombin time|coagulation|sec|a|11|13.5||||||prothrombin time;pt',
    'aptt|aPTT|coagulation|sec|a|25|35||||||aptt;ptt;partial thromboplastin',
    'ddimer|D-dimer|coagulation|ng/mL|a||||||L|d-dimer;ddimer',
    'at3|Antithrombin|coagulation|%|a|80|120||||||antithrombin;antithrombin iii',
    'prot_c|Protein C|coagulation|%|a|70|140||||||protein c',
    'prot_s|Protein S|coagulation|%|a|60|140||||||protein s',

    'igg|IgG|immune|mg/dL|a|700|1600||||||igg;immunoglobulin g',
    'iga|IgA|immune|mg/dL|a|70|400||||||iga;immunoglobulin a',
    'igm|IgM|immune|mg/dL|a|40|230||||||igm;immunoglobulin m',
    'ige|IgE|immune|IU/mL|a||||||L|ige;immunoglobulin e',
    'c3|Complement C3|immune|mg/dL|a|90|180||||||complement c3;c3',
    'c4|Complement C4|immune|mg/dL|a|10|40||||||complement c4;c4',
    'ana|ANA|immune|titer|a||||||L|ana;antinuclear antibodies',
    'rf|Rheumatoid factor|immune|IU/mL|a||||||L|rheumatoid factor;rf',

    'uph|Urine pH|urine|pH|a|5|8||||||urine ph;ph, urine',
    'usg|Urine specific gravity|urine|SG|a|1.005|1.03||||||specific gravity;urine specific gravity',
    'ucreat|Urine creatinine|urine|mg/dL|a||||||L|creatinine, urine;urine creatinine',
    'uprot|Urine protein|urine|mg/dL|a||||||L|protein, urine;urine protein',
    'prealbumin|Prealbumin|liver|mg/dL|a|18|38||||||prealbumin;transthyretin',
    'haptoglobin|Haptoglobin|liver|mg/dL|a|30|200||||||haptoglobin',
    'ceruloplasmin|Ceruloplasmin|liver|mg/dL|a|20|40||||||ceruloplasmin',
    'a1at|Alpha-1 antitrypsin|liver|mg/dL|a|90|200||||||alpha-1 antitrypsin;a1at;aat',
    'bile_acids|Bile acids|liver|umol/L|a|0|10||||||bile acids;total bile acids',
    'epo|Erythropoietin|cbc|mIU/mL|a|2.6|18.5||||||erythropoietin;epo',
    'pct|Procalcitonin|inflammation|ng/mL|a||0.25||||||procalcitonin;pct',
    'tryptase|Tryptase|immune|ng/mL|a||11.4||||||tryptase',
    'lead|Lead|other|ug/dL|a||5||||||lead;blood lead',
    'b2m|Beta-2 microglobulin|immune|mg/L|a|0.8|2.2||||||beta-2 microglobulin;b2 microglobulin',
    'myoglobin|Myoglobin|cardiac|ng/mL|m|28|72||||||myoglobin',
    'myoglobin|Myoglobin|cardiac|ng/mL|f|25|58||||||myoglobin',
    'calcitonin|Calcitonin|thyroid|pg/mL|m||10||||||calcitonin',
    'calcitonin|Calcitonin|thyroid|pg/mL|f||5||||||calcitonin',
    'gastrin|Gastrin|other|pg/mL|a|0|100||||||gastrin',
    'cd4|CD4 count|immune|cells/uL|a|500|1500||||||cd4;cd4 count;cd4+',
    'cd8|CD8 count|immune|cells/uL|a|150|1000||||||cd8;cd8 count;cd8+',
    'crcl|Creatinine clearance|kidney|mL/min|m|97|137||||||creatinine clearance;crcl',
    'crcl|Creatinine clearance|kidney|mL/min|f|88|128||||||creatinine clearance;crcl',
    'ch50|CH50|immune|U/mL|a||||||L|ch50;complement ch50;total complement',
    'factor8|Factor VIII|coagulation|%|a||||||L|factor viii;factor 8',
    'vwf|von Willebrand factor|coagulation|%|a||||||L|von willebrand;vwf;vwf activity',
    'ttime|Thrombin time|coagulation|sec|a||||||L|thrombin time',
    'psa_free|Free PSA|hormones|%|a||||||L|free psa;percent free psa;% free psa',
    'cea|CEA|other|ng/mL|a||||||L|cea;carcinoembryonic antigen',
    'afp|AFP|other|ng/mL|a||||||L|afp;alpha-fetoprotein',
    'ca125|CA-125|other|U/mL|a||||||L|ca-125;ca 125',
    'proinsulin|Proinsulin|glucose|pmol/L|a||||||L|proinsulin',
    'glucagon|Glucagon|glucose|pg/mL|a||||||L|glucagon',
    'gad|GAD65 antibodies|glucose|IU/mL|a||||||L|gad65;gad antibodies;anti-gad',
    'aldosterone|Aldosterone|hormones|ng/dL|a||||||L|aldosterone',
    'renin|Renin|hormones|ng/mL/hr|a||||||L|renin;plasma renin',
    'estrone|Estrone|hormones|pg/mL|a||||||L|estrone',
    'pregnenolone|Pregnenolone|hormones|ng/dL|a||||||L|pregnenolone',
    'igfbp3|IGFBP-3|hormones|mg/L|a||||||L|igfbp-3;igfbp3',
    'cortisol_u|Urine free cortisol|hormones|ug/24h|a||||||L|urine free cortisol;urinary cortisol;cortisol, urine',
    'vitd125|Vitamin D, 1,25|vitamins|pg/mL|a||||||L|1,25-dihydroxy;calcitriol;1,25 vitamin d',
    'stfr|Soluble transferrin receptor|iron|mg/L|a||||||L|soluble transferrin receptor;stfr',
    'mercury|Mercury|other|ug/L|a||||||L|mercury;blood mercury',
    'arsenic|Arsenic|other|ug/L|a||||||L|arsenic',
    'cadmium|Cadmium|other|ug/L|a||||||L|cadmium',
    'uglucose|Urine glucose|urine|mg/dL|a||||||L|glucose, urine;urine glucose',
    'upro24|Urine protein, 24 hour|urine|mg/24h|a||||||L|protein, 24 hour;24 hour urine protein',
    'ccp|CCP antibodies|immune|U/mL|a||||||L|ccp;anti-ccp;cyclic citrullinated',
    'igf4|IgG4|immune|mg/dL|a||||||L|igg4',
    'chromogranin|Chromogranin A|other|ng/mL|a||||||L|chromogranin;chromogranin a',
    'metanephrine|Metanephrine|hormones|nmol/L|a||||||L|metanephrine;free metanephrine',
    'normeta|Normetanephrine|hormones|nmol/L|a||||||L|normetanephrine'
  ];

  var PHENO_IDS = { albumin: 1, creatinine: 1, glucose: 1, hscrp: 1, lymph_pct: 1, mcv: 1, rdw: 1, alp: 1, wbc: 1 };

  var UNIT_REFS = {
    lpa: {
      'mg/dl': { refHigh: 30 },
      'nmol/l': { refHigh: 75 }
    }
  };

  var WHAT = {
    glucose: 'Fasting blood sugar. A single number does not diagnose diabetes.',
    hba1c: 'The share of hemoglobin with sugar attached, reflecting roughly the past three months.',
    insulin: 'The hormone that moves sugar into cells. Fasting insulin is a clue about insulin resistance when it is read with glucose.',
    homa: 'A calculated index from fasting glucose and fasting insulin. It is not a lab measurement.',
    egfr: 'An estimate of filtration by the kidneys. Labs often calculate it from creatinine, age, and sex.',
    hscrp: 'A sensitive inflammation marker. AHA/CDC bands are under 1 mg/L, 1 to 3, and over 3. A high value during an infection is not a steady-state reading.',
    homocysteine: 'An amino acid related to folate and B12 metabolism. The blood level matters more than a gene variant alone.',
    tsh: 'The pituitary signal to the thyroid. The usual adult reference is about 0.4 to 4.5 mIU/L. A tighter “optimal” band is not used here.',
    tt: 'Total testosterone. The male interval used here is the harmonized adult range 264–916 ng/dL. Female results are scored only against the range on that report because the assays differ.',
    vitd: '25-hydroxy vitamin D. Many US labs flag values under 30 ng/mL. The Institute of Medicine has used 20 ng/mL as the sufficiency cutoff.',
    ferritin: 'A measure of iron stores. It also rises with inflammation, so it is read with the rest of the iron panel.',
    lpa: 'A cholesterol particle set largely by inheritance. mg/dL and nmol/L are not converted here, because the factor depends on the particle size.',
    apob: 'The number of atherogenic particles, one ApoB protein each. A common target discussed in lipid guidelines is under 90 mg/dL, with higher values still inside some laboratory references.',
    albumin: 'The main protein made by the liver. It is one of the nine PhenoAge inputs.',
    rdw: 'How much red-cell size varies. It carries the largest weight in the PhenoAge formula.',
    lymph_pct: 'The share of white cells that are lymphocytes. PhenoAge uses the percentage, not the absolute count.',
    mcv: 'Average red-cell size. Larger cells push PhenoAge upward. B12, folate, and alcohol can raise it.',
    alp: 'An enzyme from liver and bone. PhenoAge uses it in U/L.',
    creatinine: 'A waste product cleared by the kidneys. Muscle mass and creatine supplements also raise it.',
    wbc: 'The total white-cell count. PhenoAge uses it in thousands per microliter.',
    hgb: 'The oxygen-carrying protein in red cells.',
    potassium: 'A blood electrolyte. Very low or very high values are treated as critical by many hospitals.',
    sodium: 'A blood electrolyte. Very low or very high values are treated as critical by many hospitals.',
    inr: 'A clotting ratio. The usual range is about 0.8 to 1.2 for someone not taking warfarin. A target range while on warfarin is set by the prescriber and is not applied here.',
    trop: 'A heart-muscle protein. The cutoff depends on the assay, so this is scored only against the range printed on the report. A result above that range needs prompt clinical attention.',
    folate: 'A B vitamin used in red-cell production and one-carbon metabolism.',
    b12: 'A B vitamin used by nerves and by the same pathways as folate.',
    hdl: 'The cholesterol fraction that guidelines treat as protective when it is higher. The optimal line used here is 60 mg/dL or above.',
    ldl: 'LDL cholesterol. Under 100 mg/dL is the optimal band used here. 100 to 129 is inside the broader near-optimal band. 130 and above is outside it.',
    trig: 'Triglycerides. The bands assume a fasting draw.',
    tc: 'Total cholesterol. Under 200 mg/dL is the desirable band. 200 to 239 is the borderline band.',
    alt: 'A liver enzyme. The upper limits differ for men and women.',
    ggt: 'A liver and bile-duct enzyme that also rises with alcohol.',
    tsh_note: '',
    cortisol: 'Morning cortisol. The time of day changes the expected range. An evening cortisol is a different row.',
    psa: 'A prostate protein. Under 4 ng/mL is a common screening cutoff, not a diagnosis, and age changes how it is read.',
    e2: 'Estradiol. A male reference is listed. A female result depends on the cycle or menopause and is scored from the range on the report.',
    shbg: 'The protein that binds sex hormones. Ranges differ for men and women.',
    pth: 'Parathyroid hormone, read with calcium.',
    lactate: 'A marker of tissue oxygen use. Many hospitals treat a lactate at or above 4 mmol/L as urgent.',
    neut_abs: 'The absolute neutrophil count. A value under 0.5 x10^3/µL is a commonly published critical threshold.',
    omega3: 'The percent of red-cell fatty acids that are EPA and DHA. An index of 8% or higher is the target used in the Harris literature. Under 4% is the low band used here.',
    fibrinogen: 'A clotting protein that also rises with inflammation.',
    esr: 'How fast red cells settle. It rises with inflammation and differs by sex.'
  };

  function num(s) {
    if (s == null) return null;
    var t = String(s).trim();
    if (!t) return null;
    var n = Number(t);
    return isFinite(n) ? n : null;
  }

  var FAMILIES = {
    glucose: 1, a1c: 1, insulin: 1, cpeptide: 1, bun: 1, creatinine: 1, hemoglobin: 1,
    calcium: 1, protein: 1, albumin: 1, cholesterol: 1, triglyceride: 1, crp: 1, bili: 1,
    iron: 1, vitd: 1, b12: 1, folate: 1, magnesium: 1, uric: 1, testosterone: 1, estradiol: 1
  };
  /* Optimal is a floor (higher is the target), not a ceiling. */
  var OPT_FLOOR = { hdl: 1, egfr: 1, folate: 1, omega3: 1, b12: 1 };
  /* The critical threshold is the high side. */
  var CRIT_HIGH = { hscrp: 1, lactate: 1, inr: 1, bnp: 1 };

  function isFlag(s) { return /^[FLPU]+$/.test(s); }

  /* The source rows were written with a fixed column count, but a few empty
     columns were dropped. Read the alias and flag from the right, then fit
     the six range slots. */
  function parseTail(id, parts) {
    var rest = parts.slice(5);
    var aliases = rest.pop();
    var flags = '';
    var family = '';
    if (rest.length && isFlag(rest[rest.length - 1])) flags = rest.pop();
    if (rest.length && rest[rest.length - 1] === '' && FAMILIES[rest[rest.length - 2]]) {
      rest.pop();
      family = rest.pop();
    } else if (rest.length && FAMILIES[rest[rest.length - 1]]) {
      family = rest.pop();
    }
    while (rest.length > 6 && rest[rest.length - 1] === '') rest.pop();
    if (rest.length === 7) {
      var emptyAt = rest.indexOf('');
      if (emptyAt >= 0) rest.splice(emptyAt, 1);
    }
    while (rest.length < 6) rest.push('');
    if (rest.length !== 6) throw new Error('catalog fit ' + id + ' [' + rest.join(',') + ']');
    var range = {
      refLow: num(rest[0]), refHigh: num(rest[1]),
      optLow: num(rest[2]), optHigh: num(rest[3]),
      critLow: num(rest[4]), critHigh: num(rest[5])
    };
    if (OPT_FLOOR[id] && range.optLow == null && range.optHigh != null && range.refHigh == null) {
      range.optLow = range.optHigh;
      range.optHigh = null;
    }
    if (CRIT_HIGH[id] && range.critHigh == null && range.critLow != null) {
      range.critHigh = range.critLow;
      range.critLow = null;
    }
    if (id === 'homa') {
      range = { refLow: null, refHigh: 2.5, optLow: null, optHigh: 2, critLow: null, critHigh: null };
      flags = 'F';
      family = '';
    }
    if (id === 'lipase') range.refHigh = 160;
    if (id === 'bnp') {
      range.refHigh = 100;
      range.critHigh = null;
    }
    range.labOnly = flags.indexOf('L') >= 0 || id === 'lpa';
    return { range: range, family: family || null, flags: flags, aliases: aliases };
  }

  function build() {
    var map = {};
    RAW.forEach(function (line) {
      var p = line.split('|');
      var id = p[0];
      var sex = p[4];
      var parsed = parseTail(id, p);
      var range = parsed.range;
      if (!map[id]) {
        map[id] = {
          id: id,
          name: p[1],
          cat: p[2],
          unit: p[3],
          family: parsed.family,
          fasting: parsed.flags.indexOf('F') >= 0,
          labOnly: false,
          pheno: !!PHENO_IDS[id],
          unitSpecific: parsed.flags.indexOf('U') >= 0 || id === 'lpa',
          aliases: [],
          ranges: {},
          what: WHAT[id] || (p[1] + ' is a standard laboratory measurement. When the report prints a reference range, that range is what the score uses.')
        };
      }
      var row = map[id];
      if (row.name !== p[1] || row.unit !== p[3]) throw new Error('conflict ' + id);
      if (parsed.family) row.family = parsed.family;
      if (parsed.flags.indexOf('F') >= 0) row.fasting = true;
      if (parsed.flags.indexOf('U') >= 0 || id === 'lpa') row.unitSpecific = true;
      row.pheno = !!PHENO_IDS[id];
      parsed.aliases.split(';').forEach(function (a) {
        a = a.trim().toLowerCase();
        if (a && row.aliases.indexOf(a) < 0) row.aliases.push(a);
      });
      if (!row.aliases.length) row.aliases.push(row.name.toLowerCase());
      if (sex === 'a') {
        row.ranges.male = range;
        row.ranges.female = range;
      } else if (sex === 'm') row.ranges.male = range;
      else if (sex === 'f') row.ranges.female = range;
      else throw new Error('sex ' + id);
      function blankRange() {
        return { refLow: null, refHigh: null, optLow: null, optHigh: null, critLow: null, critHigh: null, labOnly: true };
      }
      if (!row.ranges.male) row.ranges.male = blankRange();
      if (!row.ranges.female) row.ranges.female = blankRange();
      row.labOnly = !!(row.ranges.male.labOnly && row.ranges.female.labOnly);
    });
    return Object.keys(map).map(function (k) { return map[k]; });
  }

  var MARKERS = build();
  var BY_ID = {};
  MARKERS.forEach(function (m) { BY_ID[m.id] = m; });

  return {
    CATEGORIES: CATEGORIES,
    MARKERS: MARKERS,
    BY_ID: BY_ID,
    UNIT_REFS: UNIT_REFS,
    count: MARKERS.length
  };
});
