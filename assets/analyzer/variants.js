/* Curated plus-strand variant table.
   Genotype keys are alphabetical on the forward (plus) strand, which is how
   23andMe writes them. AncestryDNA's two allele columns are joined and sorted
   the same way. A genotype that is not listed is unrecognized. It is never
   treated as typical.
   APOE type is not assigned from either SNP alone. See apoeType() in engine.js.
   Pharmacogene notes are for a prescriber. They are not doses. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BLVariants = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function g(level, title, text) { return { level: level, title: title, text: text }; }

  var SNPS = [
    { rsid: 'rs1801133', gene: 'MTHFR', name: 'C677T', pathway: 'methylation', evidence: 'established', pmid: '7647779',
      alleles: ['C', 'T'],
      limitation: 'Lower enzyme activity in a lab assay is not a disease. Homocysteine, folate, and B12 show whether it is affecting this person.',
      calls: {
        CC: g('typical', 'Common genotype', 'Two copies of the common base. This is the more active form of the enzyme in the C677T studies.'),
        CT: g('moderate', 'One T', 'Studies of the enzyme found a partial reduction in activity with one T.'),
        TT: g('notable', 'Two copies of T', 'Studies of the enzyme found about a 70 percent reduction in activity at body temperature. This is not a diagnosis.')
      } },
    { rsid: 'rs1801131', gene: 'MTHFR', name: 'A1298C', pathway: 'methylation', evidence: 'moderate', pmid: '9719624',
      alleles: ['A', 'C'],
      limitation: 'The effect is smaller than C677T, and a blood homocysteine is more informative than the genotype alone.',
      calls: {
        AA: g('typical', 'Common genotype', 'Two copies of the common base.'),
        AC: g('moderate', 'One C', 'One copy of the A1298C change. Enzyme studies show a modest effect.'),
        CC: g('notable', 'Two copies of C', 'Two copies of A1298C. This is not a diagnosis, and it is read together with C677T and with homocysteine.')
      } },
    { rsid: 'rs1801394', gene: 'MTRR', name: 'A66G', pathway: 'methylation', evidence: 'moderate', pmid: '10444342',
      alleles: ['A', 'G'],
      limitation: 'G is 66A>G. In the study that described it, that allele raised the chance of a neural-tube defect when B12 was low. It is not a diagnosis. Homocysteine and B12 are the blood checks.',
      calls: {
        AA: g('typical', 'Common genotype', 'Two copies of the common base.'),
        AG: g('moderate', 'One G', 'One copy of A66G.'),
        GG: g('moderate', 'Two copies of G', 'Two copies of A66G. The published association showed up when B12 was low. It is not a diagnosis.')
      } },
    { rsid: 'rs1805087', gene: 'MTR', name: 'A2756G', pathway: 'methylation', evidence: 'moderate', pmid: '10323741',
      alleles: ['A', 'G'],
      limitation: 'The published effect on homocysteine is small.',
      calls: {
        AA: g('typical', 'Common genotype', 'Two copies of the common base.'),
        AG: g('moderate', 'One G', 'One copy of A2756G.'),
        GG: g('moderate', 'Two copies of G', 'Two copies of A2756G.')
      } },
    { rsid: 'rs4680', gene: 'COMT', name: 'Val158Met', pathway: 'cognitive', evidence: 'established', pmid: '8807664',
      alleles: ['A', 'G'],
      limitation: 'G is valine (faster breakdown of dopamine and related chemicals) and A is methionine (slower). Neither is a disorder.',
      calls: {
        GG: g('typical', 'Val/Val', 'Two copies of the faster form of this enzyme.'),
        AG: g('moderate', 'Val/Met', 'One copy of each form. Activity sits between the two homozygotes in enzyme studies.'),
        AA: g('moderate', 'Met/Met', 'Two copies of the slower form. This is a common genotype, not a diagnosis.')
      } },
    { rsid: 'rs6265', gene: 'BDNF', name: 'Val66Met', pathway: 'cognitive', evidence: 'established', pmid: '12553913',
      alleles: ['C', 'T'],
      limitation: 'On the plus strand, C is valine and T is methionine. Some papers print the opposite strand (G and A). This is not a psychiatric diagnosis.',
      calls: {
        CC: g('typical', 'Val/Val', 'Two copies of valine, the form studied as the common one.'),
        CT: g('moderate', 'Val/Met', 'One methionine. Activity-dependent release of BDNF was lower in cell studies.'),
        TT: g('notable', 'Met/Met', 'Two copies of methionine. The secretion finding is from cell and imaging studies. It is not a diagnosis.')
      } },
    { rsid: 'rs429358', gene: 'APOE', name: 'ε4 site', pathway: 'cardiovascular', evidence: 'established', pmid: '8346443',
      apoe: 'rs429358', alleles: ['C', 'T'],
      limitation: 'C at this SNP is the ε4 base. T is not ε4. The APOE type also needs rs7412. A type is not a diagnosis of Alzheimer disease or heart disease.',
      calls: {
        TT: g('component', 'No ε4 base', 'Both copies have T, the non-ε4 base. The type still requires rs7412.'),
        CT: g('component', 'One ε4 base', 'One copy has the ε4 base. The type still requires rs7412.'),
        CC: g('component', 'ε4 base on both copies', 'Both copies have the ε4 base at this site. The type still requires rs7412.')
      } },
    { rsid: 'rs7412', gene: 'APOE', name: 'ε2 site', pathway: 'cardiovascular', evidence: 'established', pmid: '8346443',
      apoe: 'rs7412', alleles: ['C', 'T'],
      limitation: 'T at this SNP is the ε2 base. C is not ε2. The APOE type also needs rs429358.',
      calls: {
        CC: g('component', 'No ε2 base', 'Both copies have C, the non-ε2 base. The type still requires rs429358.'),
        CT: g('component', 'One ε2 base', 'One copy has the ε2 base. The type still requires rs429358.'),
        TT: g('component', 'ε2 base on both copies', 'Both copies have the ε2 base. The type still requires rs429358.')
      } },
    { rsid: 'rs1800562', gene: 'HFE', name: 'C282Y', pathway: 'iron', evidence: 'established', pmid: '8696333',
      alleles: ['A', 'G'],
      limitation: 'A is the C282Y change. Iron studies, not the genotype alone, show whether iron is building up. This is not a diagnosis of hemochromatosis.',
      calls: {
        GG: g('typical', 'No C282Y', 'Neither copy has C282Y.'),
        AG: g('moderate', 'One C282Y', 'One copy of C282Y. Most carriers do not develop iron overload. A ferritin and transferrin saturation are the blood tests.'),
        AA: g('notable', 'Two copies of C282Y', 'Both copies have C282Y. A clinician uses iron studies to see whether this pattern is affecting the person. It is not itself a diagnosis.')
      } },
    { rsid: 'rs1799945', gene: 'HFE', name: 'H63D', pathway: 'iron', evidence: 'established', pmid: '8696333',
      alleles: ['C', 'G'],
      limitation: 'G is the H63D change. C is the common base. On its own, H63D has a much smaller effect than two copies of C282Y.',
      calls: {
        CC: g('typical', 'No H63D', 'Neither copy has H63D.'),
        CG: g('moderate', 'One H63D', 'One copy of H63D.'),
        GG: g('moderate', 'Two copies of H63D', 'Two copies of H63D. Iron studies are what show whether stores are high.')
      } },
    { rsid: 'rs6025', gene: 'F5', name: 'Factor V Leiden', pathway: 'coagulation', evidence: 'established', pmid: '8164741',
      alleles: ['A', 'G'],
      limitation: 'A is the Leiden change. It raises the lifetime chance of a clot in population studies. It is not a statement that a clot is present, and it is not a reason to start or stop a blood thinner.',
      calls: {
        GG: g('typical', 'No Leiden change', 'Neither copy has Factor V Leiden.'),
        AG: g('notable', 'One Leiden copy', 'One copy. Population studies found a higher rate of deep-vein clots. A clinician interprets this with personal and family history.'),
        AA: g('notable', 'Two Leiden copies', 'Both copies. The association with clotting is stronger than with one copy. This needs a clinician. It is not a diagnosis of a clot.')
      } },
    { rsid: 'rs1799963', gene: 'F2', name: 'Prothrombin G20210A', pathway: 'coagulation', evidence: 'established', pmid: '8916933',
      alleles: ['A', 'G'],
      limitation: 'A is the 20210A change. The same caution as Factor V Leiden applies: this is not a diagnosis and not a medication instruction.',
      calls: {
        GG: g('typical', 'Common genotype', 'Neither copy has the 20210A change.'),
        AG: g('notable', 'One 20210A copy', 'One copy. Studies found a higher rate of clots. A clinician interprets this with history.'),
        AA: g('notable', 'Two 20210A copies', 'Both copies. This is uncommon and belongs with a clinician.')
      } },
    { rsid: 'rs1333049', gene: 'CDKN2B-AS1', name: '9p21', pathway: 'cardiovascular', evidence: 'moderate', pmid: '17634449',
      alleles: ['C', 'G'],
      limitation: 'C is the allele associated with coronary disease in large European genome studies. The added risk for one person is modest. Blood pressure, lipids, glucose, and smoking history matter more.',
      calls: {
        GG: g('typical', 'No risk allele', 'Neither copy has the 9p21 risk allele from those studies.'),
        CG: g('moderate', 'One C', 'One copy of the 9p21 allele associated with coronary disease.'),
        CC: g('notable', 'Two copies of C', 'Two copies. This is a risk marker from population studies, not a diagnosis of heart disease.')
      } },
    { rsid: 'rs11591147', gene: 'PCSK9', name: 'R46L', pathway: 'cardiovascular', evidence: 'moderate', pmid: '16554528',
      alleles: ['G', 'T'],
      limitation: 'T is the R46L change, associated with lower LDL in population studies. It is not a treatment and it does not replace a lipid panel.',
      calls: {
        GG: g('typical', 'Common genotype', 'No R46L change.'),
        GT: g('moderate', 'One R46L', 'One copy, associated with lower LDL in cohort studies.'),
        TT: g('moderate', 'Two copies of R46L', 'This genotype is uncommon.')
      } },
    { rsid: 'rs10455872', gene: 'LPA', name: 'Lp(a) variant', pathway: 'cardiovascular', evidence: 'moderate', pmid: '20032323',
      alleles: ['A', 'G'],
      limitation: 'G is associated with higher lipoprotein(a). The blood Lp(a) is the measurement. mg/dL and nmol/L are not interchangeable.',
      calls: {
        AA: g('typical', 'Common genotype', 'No copy of this Lp(a)-raising allele.'),
        AG: g('moderate', 'One G', 'One copy of an allele associated with higher Lp(a).'),
        GG: g('notable', 'Two copies of G', 'Two copies. A lipoprotein(a) blood test is the way to see the level.')
      } },
    { rsid: 'rs3798220', gene: 'LPA', name: 'Ile4399Met', pathway: 'cardiovascular', evidence: 'moderate', pmid: '19880117',
      alleles: ['C', 'T'],
      limitation: 'C is the methionine change associated with higher Lp(a) in several studies. The blood level is decisive.',
      calls: {
        TT: g('typical', 'Common genotype', 'No copy of Ile4399Met.'),
        CT: g('moderate', 'One C', 'One copy of Ile4399Met.'),
        CC: g('notable', 'Two copies of C', 'Two copies. Confirm with a lipoprotein(a) measurement.')
      } },
    { rsid: 'rs6511720', gene: 'LDLR', name: 'LDL-lowering allele', pathway: 'cardiovascular', evidence: 'moderate', pmid: '19060911',
      alleles: ['G', 'T'],
      limitation: 'T is associated with lower LDL in genome-wide studies. It is a small shift, not a cholesterol result.',
      calls: {
        GG: g('typical', 'Common genotype', 'No copy of the LDL-lowering allele at this site.'),
        GT: g('moderate', 'One T', 'One copy.'),
        TT: g('moderate', 'Two copies of T', 'Two copies.')
      } },
    { rsid: 'rs7903146', gene: 'TCF7L2', name: 'Type 2 diabetes allele', pathway: 'metabolic', evidence: 'established', pmid: '16415884',
      alleles: ['C', 'T'],
      limitation: 'T is the allele with the strongest common association with type 2 diabetes in many populations. It is not a diagnosis. Fasting glucose and HbA1c are the tests.',
      calls: {
        CC: g('typical', 'No risk allele', 'Neither copy has the TCF7L2 risk allele.'),
        CT: g('moderate', 'One T', 'One copy. The increase in risk in the original studies was modest.'),
        TT: g('notable', 'Two copies of T', 'Two copies. Glucose and HbA1c show the current metabolic state.')
      } },
    { rsid: 'rs9939609', gene: 'FTO', name: 'BMI allele', pathway: 'metabolic', evidence: 'established', pmid: '17434869',
      alleles: ['A', 'T'],
      limitation: 'A is associated with a higher body weight of roughly a kilogram or two per copy in population studies. It does not determine weight.',
      calls: {
        TT: g('typical', 'No risk allele', 'Neither copy has the FTO allele from those studies.'),
        AT: g('moderate', 'One A', 'One copy.'),
        AA: g('moderate', 'Two copies of A', 'Two copies. Lifestyle still accounts for most of the difference in weight between people.')
      } },
    { rsid: 'rs1421085', gene: 'FTO', name: 'Functional FTO site', pathway: 'metabolic', evidence: 'moderate', pmid: '26287746',
      alleles: ['C', 'T'],
      limitation: 'C is the allele a 2015 study tied to a change in fat-cell development. It is in the same region as rs9939609. It is not a diagnosis.',
      calls: {
        TT: g('typical', 'Common genotype', 'No copy of that allele.'),
        CT: g('moderate', 'One C', 'One copy.'),
        CC: g('moderate', 'Two copies of C', 'Two copies.')
      } },
    { rsid: 'rs1801282', gene: 'PPARG', name: 'Pro12Ala', pathway: 'metabolic', evidence: 'moderate', pmid: '22619290',
      alleles: ['C', 'G'],
      limitation: 'Plus-strand G is alanine (Pro12Ala). A meta-analysis found that form associated with a lower rate of diabetic kidney disease. The shift is small, and it is not a diagnosis.',
      calls: {
        CC: g('typical', 'Pro/Pro', 'Two copies of proline, the common form.'),
        CG: g('moderate', 'Pro/Ala', 'One alanine.'),
        GG: g('moderate', 'Ala/Ala', 'Two copies of alanine.')
      } },
    { rsid: 'rs5219', gene: 'KCNJ11', name: 'E23K', pathway: 'metabolic', evidence: 'moderate', pmid: '35305868',
      alleles: ['A', 'G'],
      limitation: 'A is lysine. It has a small association with type 2 diabetes. Glucose is the measurement.',
      calls: {
        GG: g('typical', 'Glu/Glu', 'Two copies of the common form.'),
        AG: g('moderate', 'Glu/Lys', 'One lysine.'),
        AA: g('moderate', 'Lys/Lys', 'Two copies of lysine.')
      } },
    { rsid: 'rs13266634', gene: 'SLC30A8', name: 'R325W', pathway: 'metabolic', evidence: 'moderate', pmid: '17293876',
      alleles: ['C', 'T'],
      limitation: 'T is tryptophan and has been associated with a slightly lower rate of type 2 diabetes. The effect is small.',
      calls: {
        CC: g('typical', 'Arg/Arg', 'Two copies of arginine, the common form.'),
        CT: g('moderate', 'Arg/Trp', 'One tryptophan.'),
        TT: g('moderate', 'Trp/Trp', 'Two copies of tryptophan.')
      } },
    { rsid: 'rs10830963', gene: 'MTNR1B', name: 'Fasting glucose allele', pathway: 'metabolic', evidence: 'moderate', pmid: '19060907',
      alleles: ['C', 'G'],
      limitation: 'G is associated with a slightly higher fasting glucose in genome-wide studies. It is not diabetes.',
      calls: {
        CC: g('typical', 'No risk allele', 'Neither copy has the G allele from those studies.'),
        CG: g('moderate', 'One G', 'One copy.'),
        GG: g('moderate', 'Two copies of G', 'Two copies. A fasting glucose shows the current number.')
      } },
    { rsid: 'rs1260326', gene: 'GCKR', name: 'P446L', pathway: 'metabolic', evidence: 'moderate', pmid: '18193044',
      alleles: ['C', 'T'],
      limitation: 'T is leucine, associated with higher triglycerides and a slightly lower fasting glucose in population studies.',
      calls: {
        CC: g('typical', 'Pro/Pro', 'Two copies of proline.'),
        CT: g('moderate', 'Pro/Leu', 'One leucine.'),
        TT: g('moderate', 'Leu/Leu', 'Two copies of leucine.')
      } },
    { rsid: 'rs662799', gene: 'APOA5', name: '−1131T>C', pathway: 'cardiovascular', evidence: 'moderate', pmid: '12615678',
      alleles: ['C', 'T'],
      limitation: 'C is associated with higher triglycerides. A fasting triglyceride measurement is the result that matters.',
      calls: {
        TT: g('typical', 'Common genotype', 'No copy of the triglyceride-raising allele.'),
        CT: g('moderate', 'One C', 'One copy.'),
        CC: g('notable', 'Two copies of C', 'Two copies.')
      } },
    { rsid: 'rs328', gene: 'LPL', name: 'S447X', pathway: 'cardiovascular', evidence: 'moderate', pmid: '16574898',
      alleles: ['C', 'G'],
      limitation: 'G creates a slightly shorter lipase protein and is associated with lower triglycerides in many studies.',
      calls: {
        CC: g('typical', 'Common genotype', 'No S447X change.'),
        CG: g('moderate', 'One G', 'One copy of S447X.'),
        GG: g('moderate', 'Two copies of G', 'Two copies of S447X.')
      } },
    { rsid: 'rs738409', gene: 'PNPLA3', name: 'I148M', pathway: 'liver', evidence: 'established', pmid: '18820647',
      alleles: ['C', 'G'],
      limitation: 'G is methionine and is associated with higher liver fat. It is not a diagnosis of liver disease. ALT, AST, and imaging are how a clinician looks at the liver.',
      calls: {
        CC: g('typical', 'Ile/Ile', 'Two copies of isoleucine.'),
        CG: g('moderate', 'Ile/Met', 'One methionine.'),
        GG: g('notable', 'Met/Met', 'Two copies of methionine. The association with liver fat is stronger.')
      } },
    { rsid: 'rs58542926', gene: 'TM6SF2', name: 'E167K', pathway: 'liver', evidence: 'moderate', pmid: '26482880',
      alleles: ['C', 'T'],
      limitation: 'T is lysine, associated with higher liver fat and, in many studies, lower LDL. Blood lipids and liver enzymes are the measurements.',
      calls: {
        CC: g('typical', 'Glu/Glu', 'Two copies of the common form.'),
        CT: g('moderate', 'Glu/Lys', 'One lysine.'),
        TT: g('moderate', 'Lys/Lys', 'Two copies of lysine. This genotype is uncommon.')
      } },
    { rsid: 'rs641738', gene: 'MBOAT7', name: 'Liver-fat allele', pathway: 'liver', evidence: 'preliminary', pmid: '26482880',
      alleles: ['C', 'T'],
      limitation: 'T has a smaller association with liver fat than PNPLA3. Later studies have not all agreed on the size of the effect.',
      calls: {
        CC: g('typical', 'Common genotype', 'No copy of the studied allele.'),
        CT: g('informational', 'One T', 'One copy. The evidence is preliminary.'),
        TT: g('informational', 'Two copies of T', 'Two copies. The evidence is preliminary.')
      } },
    { rsid: 'rs601338', gene: 'FUT2', name: 'Secretor', pathway: 'nutrients', evidence: 'moderate', pmid: '18776911',
      alleles: ['A', 'G'],
      limitation: 'A is a stop codon (non-secretor). Non-secretors have had lower B12 in several studies. A B12 level answers the practical question.',
      calls: {
        GG: g('typical', 'Secretor', 'Two working copies. This person is expected to be a secretor.'),
        AG: g('moderate', 'One non-secretor allele', 'Still usually a secretor, because one working copy is enough.'),
        AA: g('notable', 'Non-secretor', 'Two non-working copies. This is a common genotype in many populations and is not a disease.')
      } },
    { rsid: 'rs10741657', gene: 'CYP2R1', name: 'Vitamin D allele', pathway: 'nutrients', evidence: 'preliminary', pmid: '20541252',
      alleles: ['A', 'G'],
      limitation: 'A was associated with a slightly higher 25-OH vitamin D in genome-wide studies. The blood level is the result. The shift is small.',
      calls: {
        GG: g('informational', 'Common genotype', 'The allele associated with higher 25-OH D is absent.'),
        AG: g('informational', 'One A', 'One copy of the allele from those studies.'),
        AA: g('informational', 'Two copies of A', 'Two copies. Check 25-OH vitamin D if it has not been measured.')
      } },
    { rsid: 'rs2282679', gene: 'GC', name: 'Vitamin D binding', pathway: 'nutrients', evidence: 'preliminary', pmid: '20541252',
      alleles: ['G', 'T'],
      limitation: 'G was associated with lower 25-OH vitamin D in European genome-wide studies. The blood level is what matters.',
      calls: {
        TT: g('informational', 'Common genotype', 'No copy of the G allele from those studies.'),
        GT: g('informational', 'One G', 'One copy.'),
        GG: g('informational', 'Two copies of G', 'Two copies.')
      } },
    { rsid: 'rs12785878', gene: 'NADSYN1', name: 'DHCR7 vitamin D', pathway: 'nutrients', evidence: 'preliminary', pmid: '20541252',
      alleles: ['G', 'T'],
      limitation: 'G was associated with lower 25-OH vitamin D in genome-wide studies. Sun, diet, and the blood level dominate this variant.',
      calls: {
        TT: g('informational', 'Common genotype', 'No copy of the G allele from those studies.'),
        GT: g('informational', 'One G', 'One copy.'),
        GG: g('informational', 'Two copies of G', 'Two copies.')
      } },
    { rsid: 'rs4654748', gene: 'NBPF3', name: 'Vitamin B6 allele', pathway: 'nutrients', evidence: 'preliminary', pmid: '19303062',
      alleles: ['C', 'T'],
      limitation: 'T was associated with a slightly lower vitamin B6. The effect is small.',
      calls: {
        CC: g('informational', 'Common genotype', 'No copy of the T allele from that study.'),
        CT: g('informational', 'One T', 'One copy.'),
        TT: g('informational', 'Two copies of T', 'Two copies.')
      } },
    { rsid: 'rs174537', gene: 'FADS1', name: 'Fatty-acid conversion', pathway: 'nutrients', evidence: 'preliminary', pmid: '42808684',
      alleles: ['G', 'T'],
      limitation: 'G has been associated with higher arachidonic acid and more conversion of plant omega-3 fats. An omega-3 index is the blood measurement.',
      calls: {
        TT: g('informational', 'Common in some groups', 'No copy of the G allele.'),
        GT: g('informational', 'One G', 'One copy.'),
        GG: g('informational', 'Two copies of G', 'Two copies.')
      } },
    { rsid: 'rs855791', gene: 'TMPRSS6', name: 'Iron-setpoint allele', pathway: 'iron', evidence: 'moderate', pmid: '19862010',
      alleles: ['A', 'G'],
      limitation: 'A is associated with slightly lower hemoglobin and iron in population studies. A blood count and ferritin show the current state.',
      calls: {
        GG: g('typical', 'Common genotype', 'No copy of the A allele from those studies.'),
        AG: g('moderate', 'One A', 'One copy.'),
        AA: g('moderate', 'Two copies of A', 'Two copies.')
      } },
    { rsid: 'rs4880', gene: 'SOD2', name: 'Val16Ala', pathway: 'mitochondria', evidence: 'preliminary', pmid: '38522064',
      alleles: ['A', 'G'],
      limitation: 'On the plus strand, G is valine and A is alanine. Papers disagree about which form has more enzyme activity, so no risk call is made.',
      calls: {
        GG: g('informational', 'Val/Val', 'Two copies of valine. Reported without a risk label because the studies conflict.'),
        AG: g('informational', 'Val/Ala', 'One of each. Reported without a risk label.'),
        AA: g('informational', 'Ala/Ala', 'Two copies of alanine. Reported without a risk label.')
      } },
    { rsid: 'rs1050450', gene: 'GPX1', name: 'Pro198Leu', pathway: 'mitochondria', evidence: 'preliminary', pmid: '20306294',
      alleles: ['C', 'T'],
      limitation: 'T is leucine. Some studies found lower glutathione-peroxidase activity. Results have not been consistent.',
      calls: {
        CC: g('informational', 'Pro/Pro', 'Two copies of proline.'),
        CT: g('informational', 'Pro/Leu', 'One leucine.'),
        TT: g('informational', 'Leu/Leu', 'Two copies of leucine.')
      } },
    { rsid: 'rs1695', gene: 'GSTP1', name: 'Ile105Val', pathway: 'mitochondria', evidence: 'preliminary', pmid: '38428950',
      alleles: ['A', 'G'],
      limitation: 'G is valine. Studies of detoxification and cancer risk have been inconsistent, so this is reported without a risk label.',
      calls: {
        AA: g('informational', 'Ile/Ile', 'Two copies of isoleucine.'),
        AG: g('informational', 'Ile/Val', 'One valine.'),
        GG: g('informational', 'Val/Val', 'Two copies of valine.')
      } },
    { rsid: 'rs1815739', gene: 'ACTN3', name: 'R577X', pathway: 'exercise', evidence: 'established', pmid: '12879365',
      alleles: ['C', 'T'],
      limitation: 'T is a stop codon, so TT means no alpha-actinin-3 in fast-twitch muscle. That is a common genotype. It is not an injury diagnosis and it is not a limit on training.',
      calls: {
        CC: g('typical', 'R/R', 'Both copies make alpha-actinin-3.'),
        CT: g('typical', 'R/X', 'One working copy. Muscle still makes the protein.'),
        TT: g('moderate', 'X/X', 'No alpha-actinin-3 from this gene. About one person in five in many European groups has this genotype.')
      } },
    { rsid: 'rs12722', gene: 'COL5A1', name: 'Tendon studies', pathway: 'exercise', evidence: 'preliminary', pmid: '18443036',
      alleles: ['C', 'T'],
      limitation: 'In an Australian group, CC at this site was less common among people with chronic Achilles tendinopathy. The studies are not large enough to guide training. This is not a reason to avoid exercise.',
      calls: {
        CC: g('informational', 'Common genotype', 'No copy of the T allele from those studies.'),
        CT: g('informational', 'One T', 'One copy. Evidence is preliminary.'),
        TT: g('informational', 'Two copies of T', 'Two copies. Evidence is preliminary.')
      } },
    { rsid: 'rs1800012', gene: 'COL1A1', name: 'Sp1 site', pathway: 'exercise', evidence: 'preliminary', pmid: '11285309',
      alleles: ['G', 'T'],
      limitation: 'T at this Sp1 site has been studied in bone density. Findings depend on the population and on age. This is not a fracture diagnosis.',
      calls: {
        GG: g('informational', 'Common genotype', 'No copy of the T allele.'),
        GT: g('informational', 'One T', 'One copy.'),
        TT: g('informational', 'Two copies of T', 'Two copies. This genotype is uncommon.')
      } },
    { rsid: 'rs762551', gene: 'CYP1A2', name: 'Caffeine metabolism', pathway: 'sleep', evidence: 'moderate', pmid: '16522833',
      alleles: ['A', 'C'],
      limitation: 'A is the *1F allele. Faster caffeine clearance is clearest in people who smoke or who drink a lot of coffee. It is not a sleep diagnosis.',
      calls: {
        AA: g('moderate', 'Two *1F copies', 'The genotype associated with faster caffeine metabolism when intake is high.'),
        AC: g('moderate', 'One *1F', 'Intermediate in the caffeine studies.'),
        CC: g('typical', 'Slower form', 'The form associated with slower caffeine metabolism in those studies.')
      } },
    { rsid: 'rs5751876', gene: 'ADORA2A', name: 'Caffeine and anxiety', pathway: 'sleep', evidence: 'preliminary', pmid: '22940476',
      alleles: ['C', 'T'],
      limitation: 'Some small studies linked T with more anxiety after caffeine. The finding is not strong enough to set a caffeine limit.',
      calls: {
        CC: g('informational', 'Common genotype', 'No copy of the T allele from those studies.'),
        CT: g('informational', 'One T', 'One copy.'),
        TT: g('informational', 'Two copies of T', 'Two copies.')
      } },
    { rsid: 'rs671', gene: 'ALDH2', name: 'Alcohol flush', pathway: 'metabolic', evidence: 'established', pmid: '2562960',
      alleles: ['A', 'G'],
      limitation: 'A is the *2 allele that makes aldehyde dehydrogenase less active. It is common in East Asian populations. Flushing and a higher acetaldehyde exposure are the studied effects. This is not a prescription about drinking.',
      calls: {
        GG: g('typical', '*1/*1', 'Both copies make the more active enzyme.'),
        AG: g('notable', '*1/*2', 'One less-active copy. Many people with this genotype flush after alcohol.'),
        AA: g('notable', '*2/*2', 'Both copies are the less-active form. Alcohol tolerance is typically very low.')
      } },
    { rsid: 'rs1229984', gene: 'ADH1B', name: 'Alcohol metabolism', pathway: 'metabolic', evidence: 'established', pmid: '21497796',
      alleles: ['A', 'G'],
      limitation: 'A is histidine, a faster alcohol dehydrogenase. It is associated with flushing and with lower rates of heavy drinking in several populations.',
      calls: {
        GG: g('typical', 'Arg/Arg', 'The slower common form.'),
        AG: g('moderate', 'Arg/His', 'One faster copy.'),
        AA: g('moderate', 'His/His', 'Two faster copies.')
      } },
    { rsid: 'rs4988235', gene: 'MCM6', name: 'Lactase persistence', pathway: 'nutrients', evidence: 'established', pmid: '11788828',
      alleles: ['A', 'G'],
      limitation: 'A is the European lactase-persistence allele. G is the ancestral allele and is the common one in most of the world. Lactose tolerance is also learned from symptoms, not from this SNP alone. Other persistence alleles exist and are not on this chip position.',
      calls: {
        AA: g('typical', 'Persistence genotype', 'Two copies of the European persistence allele. Lactase is expected to stay on into adulthood.'),
        AG: g('typical', 'One persistence allele', 'Usually enough for adult lactase in the European studies.'),
        GG: g('moderate', 'Non-persistence genotype', 'No copy of this persistence allele. Many adults with GG digest lactose less well. Other genetic forms of persistence are not tested here.')
      } },
    { rsid: 'rs1800795', gene: 'IL6', name: '−174G>C', pathway: 'inflammation', evidence: 'preliminary', pmid: '9769329',
      alleles: ['C', 'G'],
      limitation: 'Studies of which allele raises IL-6 disagree, so no risk call is made.',
      calls: {
        GG: g('informational', 'G/G', 'Reported without a risk label.'),
        CG: g('informational', 'C/G', 'Reported without a risk label.'),
        CC: g('informational', 'C/C', 'Reported without a risk label.')
      } },
    { rsid: 'rs1800629', gene: 'TNF', name: '−308G>A', pathway: 'inflammation', evidence: 'moderate', pmid: '19242354',
      alleles: ['A', 'G'],
      limitation: 'A has raised TNF transcription in cell studies. Disease associations are inconsistent. This is not an inflammation diagnosis. CRP is the blood marker.',
      calls: {
        GG: g('typical', 'Common genotype', 'No copy of the A allele.'),
        AG: g('moderate', 'One A', 'One copy.'),
        AA: g('moderate', 'Two copies of A', 'Two copies. This genotype is uncommon.')
      } },
    { rsid: 'rs1143634', gene: 'IL1B', name: '+3954', pathway: 'inflammation', evidence: 'preliminary', pmid: '24465880',
      alleles: ['C', 'T'],
      limitation: 'T has been associated with higher IL-1β production in some laboratory studies. Clinical associations are mixed.',
      calls: {
        CC: g('informational', 'Common genotype', 'No copy of the T allele.'),
        CT: g('informational', 'One T', 'One copy.'),
        TT: g('informational', 'Two copies of T', 'Two copies.')
      } },
    { rsid: 'rs1800896', gene: 'IL10', name: '−1082A>G', pathway: 'inflammation', evidence: 'preliminary', pmid: '33402922',
      alleles: ['A', 'G'],
      limitation: 'Studies of IL-10 production at this site are mixed, so no risk call is made.',
      calls: {
        AA: g('informational', 'A/A', 'Reported without a risk label.'),
        AG: g('informational', 'A/G', 'Reported without a risk label.'),
        GG: g('informational', 'G/G', 'Reported without a risk label.')
      } },
    { rsid: 'rs4244285', gene: 'CYP2C19', name: '*2', pathway: 'pharmacogenomics', evidence: 'pharmacogene', pmid: '8195181',
      pharmacogene: 'CYP2C19', alleles: ['A', 'G'],
      limitation: 'A is the *2 loss-of-function allele. Other CYP2C19 alleles are not all tested, so “no *2” is not a full gene sequence. This is not a dose.',
      calls: {
        GG: g('pharmacogene', 'No *2', 'No copy of *2 at this site.'),
        AG: g('pharmacogene', 'One *2', 'One loss-of-function copy.'),
        AA: g('pharmacogene', 'Two *2 copies', 'Two loss-of-function copies at this site.')
      } },
    { rsid: 'rs4986893', gene: 'CYP2C19', name: '*3', pathway: 'pharmacogenomics', evidence: 'pharmacogene', pmid: '8195181',
      pharmacogene: 'CYP2C19', alleles: ['A', 'G'],
      limitation: 'A is the *3 loss-of-function allele, more common in East Asian populations. This is not a dose.',
      calls: {
        GG: g('pharmacogene', 'No *3', 'No copy of *3.'),
        AG: g('pharmacogene', 'One *3', 'One loss-of-function copy.'),
        AA: g('pharmacogene', 'Two *3 copies', 'Two loss-of-function copies.')
      } },
    { rsid: 'rs12248560', gene: 'CYP2C19', name: '*17', pathway: 'pharmacogenomics', evidence: 'pharmacogene', pmid: '16413245',
      pharmacogene: 'CYP2C19', alleles: ['C', 'T'],
      limitation: 'T is the *17 increased-function allele. CPIC uses it with *2 and *3. This report does not state a drug dose.',
      calls: {
        CC: g('pharmacogene', 'No *17', 'No copy of *17.'),
        CT: g('pharmacogene', 'One *17', 'One increased-function copy.'),
        TT: g('pharmacogene', 'Two *17 copies', 'Two increased-function copies.')
      } },
    { rsid: 'rs1799853', gene: 'CYP2C9', name: '*2', pathway: 'pharmacogenomics', evidence: 'pharmacogene', pmid: '8004131',
      pharmacogene: 'CYP2C9', alleles: ['C', 'T'],
      limitation: 'T is CYP2C9*2, a decreased-function allele used in warfarin guidelines. This report does not calculate a warfarin dose.',
      calls: {
        CC: g('pharmacogene', 'No *2', 'No copy of *2.'),
        CT: g('pharmacogene', 'One *2', 'One decreased-function copy.'),
        TT: g('pharmacogene', 'Two *2 copies', 'Two decreased-function copies.')
      } },
    { rsid: 'rs1057910', gene: 'CYP2C9', name: '*3', pathway: 'pharmacogenomics', evidence: 'pharmacogene', pmid: '9352571',
      pharmacogene: 'CYP2C9', alleles: ['A', 'C'],
      limitation: 'C is CYP2C9*3, a stronger decreased-function allele than *2. This report does not calculate a dose.',
      calls: {
        AA: g('pharmacogene', 'No *3', 'No copy of *3.'),
        AC: g('pharmacogene', 'One *3', 'One decreased-function copy.'),
        CC: g('pharmacogene', 'Two *3 copies', 'Two decreased-function copies.')
      } },
    { rsid: 'rs9923231', gene: 'VKORC1', name: '−1639', pathway: 'pharmacogenomics', evidence: 'pharmacogene', pmid: '15930419',
      pharmacogene: 'VKORC1', alleles: ['C', 'T'],
      limitation: 'On the plus strand, T is the allele associated with a lower warfarin dose requirement. Papers sometimes print it as A because the gene faces the other way. This report does not calculate a dose.',
      calls: {
        CC: g('pharmacogene', 'Common genotype', 'The genotype associated with a typical warfarin requirement in CPIC tables.'),
        CT: g('pharmacogene', 'One T', 'Associated with a lower dose requirement if warfarin is used.'),
        TT: g('pharmacogene', 'Two copies of T', 'Associated with a lower dose requirement if warfarin is used.')
      } },
    { rsid: 'rs4149056', gene: 'SLCO1B1', name: '*5', pathway: 'pharmacogenomics', evidence: 'pharmacogene', pmid: '18650507',
      pharmacogene: 'SLCO1B1', alleles: ['C', 'T'],
      limitation: 'C is the decreased-function allele associated with a higher rate of statin muscle symptoms in the SEARCH study and in CPIC. It is not an instruction to stop a statin.',
      calls: {
        TT: g('pharmacogene', 'Normal function at this site', 'No copy of the decreased-function allele.'),
        CT: g('pharmacogene', 'Decreased function', 'One decreased-function copy.'),
        CC: g('pharmacogene', 'Poor function', 'Two decreased-function copies.')
      } },
    { rsid: 'rs2108622', gene: 'CYP4F2', name: '*3', pathway: 'pharmacogenomics', evidence: 'pharmacogene', pmid: '18250228',
      pharmacogene: 'CYP4F2', alleles: ['C', 'T'],
      limitation: 'T is *3. CPIC includes it as a reason some people need a higher warfarin dose. This report does not calculate that dose.',
      calls: {
        CC: g('pharmacogene', 'No *3', 'No copy of *3.'),
        CT: g('pharmacogene', 'One *3', 'One copy.'),
        TT: g('pharmacogene', 'Two *3 copies', 'Two copies.')
      } },
    { rsid: 'rs3918290', gene: 'DPYD', name: '*2A', pathway: 'pharmacogenomics', evidence: 'pharmacogene', pmid: '23930673',
      pharmacogene: 'DPYD', alleles: ['A', 'G'],
      limitation: 'A is the *2A no-function allele, relevant to fluoropyrimidine chemotherapy. Do not change a cancer medicine from this report. Other DPYD alleles are not tested here.',
      calls: {
        GG: g('pharmacogene', 'No *2A', 'No copy of *2A. This does not clear the rest of DPYD.'),
        AG: g('pharmacogene', 'One *2A', 'One no-function copy. A prescriber should see this before a fluoropyrimidine.'),
        AA: g('pharmacogene', 'Two *2A copies', 'Two no-function copies. This is a medication-safety result for a prescriber.')
      } },
    { rsid: 'rs116855232', gene: 'NUDT15', name: 'Thiopurine allele', pathway: 'pharmacogenomics', evidence: 'pharmacogene', pmid: '25108385',
      pharmacogene: 'NUDT15', alleles: ['C', 'T'],
      limitation: 'T is associated with thiopurine toxicity. Do not change a medicine from this report. A prescriber uses the full metabolizer status.',
      calls: {
        CC: g('pharmacogene', 'No decreased-function allele', 'No copy of this allele.'),
        CT: g('pharmacogene', 'One T', 'One decreased-function copy.'),
        TT: g('pharmacogene', 'Two copies of T', 'Two decreased-function copies.')
      } },
    { rsid: 'rs12979860', gene: 'IFNL3', name: 'Hepatitis C treatment marker', pathway: 'pharmacogenomics', evidence: 'pharmacogene', pmid: '19684573',
      pharmacogene: 'IFNL3', alleles: ['C', 'T'],
      limitation: 'C was associated with a better response to older hepatitis C regimens. It is not a general immune score, and current hepatitis C treatment is a specialist decision.',
      calls: {
        CC: g('pharmacogene', 'Two C copies', 'The genotype associated with a better response in those older studies.'),
        CT: g('pharmacogene', 'One C', 'Intermediate in those studies.'),
        TT: g('pharmacogene', 'No C', 'The genotype associated with a poorer response in those studies.')
      } },
    { rsid: 'rs8099917', gene: 'IFNL3', name: 'Nearby treatment marker', pathway: 'pharmacogenomics', evidence: 'pharmacogene', pmid: '19749758',
      pharmacogene: 'IFNL3', alleles: ['G', 'T'],
      limitation: 'G was the less favorable allele in older hepatitis C studies. Same limitation as rs12979860.',
      calls: {
        TT: g('pharmacogene', 'No G', 'No copy of the less favorable allele from those studies.'),
        GT: g('pharmacogene', 'One G', 'One copy.'),
        GG: g('pharmacogene', 'Two copies of G', 'Two copies.')
      } },
    { rsid: 'rs776746', gene: 'CYP3A5', name: '*3', pathway: 'pharmacogenomics', evidence: 'pharmacogene', pmid: '11279519',
      pharmacogene: 'CYP3A5', alleles: ['C', 'T'],
      limitation: 'Plus-strand C is *3. Papers call the same change 6986A>G because the gene faces the other way. Two C copies are the non-expressor pattern at this site. Other CYP3A5 alleles were not tested. This is not a dose.',
      calls: {
        TT: g('pharmacogene', 'No *3', 'No copy of *3 at this site. Other alleles were not tested.'),
        CT: g('pharmacogene', 'One *3', 'One *3 copy. Expression is usually lower than with no *3.'),
        CC: g('pharmacogene', 'Two *3 copies', 'The non-expressor pattern at the site that was tested.')
      } },
    { rsid: 'rs3745274', gene: 'CYP2B6', name: '516G>T', pathway: 'pharmacogenomics', evidence: 'pharmacogene', pmid: '31636355',
      pharmacogene: 'CYP2B6', alleles: ['G', 'T'],
      limitation: 'Plus-strand T is 516G>T, the base a meta-analysis tied to efavirenz side effects. The *6 allele also needs a second site that is not read here, so this is not a complete star call. This is not a dose.',
      calls: {
        GG: g('pharmacogene', 'No 516T', 'No copy of 516T.'),
        GT: g('pharmacogene', 'One 516T', 'One copy of the base studied with efavirenz.'),
        TT: g('pharmacogene', 'Two 516T copies', 'Two copies. This is still not a full *6 call.')
      } },
    { rsid: 'rs3892097', gene: 'CYP2D6', name: '*4', pathway: 'pharmacogenomics', evidence: 'pharmacogene', pmid: '1978251',
      pharmacogene: 'CYP2D6', alleles: ['C', 'T'],
      limitation: 'Plus-strand T is the splice-defect allele (*4). Papers often print 1846G>A because CYP2D6 faces the other way. A consumer array does not read gene copies. This is not a dose.',
      calls: {
        CC: g('pharmacogene', 'No *4', 'No copy of the splice-defect allele. Other CYP2D6 alleles were not tested.'),
        CT: g('pharmacogene', 'One *4', 'One no-function copy at this site.'),
        TT: g('pharmacogene', 'Two *4 copies', 'Two no-function copies at this site. Copy number was not tested.')
      } },
    { rsid: 'rs28371725', gene: 'CYP2D6', name: '*41', pathway: 'pharmacogenomics', evidence: 'pharmacogene', pmid: '15289790',
      pharmacogene: 'CYP2D6', alleles: ['C', 'T'],
      limitation: 'Plus-strand T is 2988G>A (*41), a decreased-function allele. Papers print G>A because the gene faces the other way. This is not a dose.',
      calls: {
        CC: g('pharmacogene', 'No *41', 'No copy of *41.'),
        CT: g('pharmacogene', 'One *41', 'One decreased-function copy.'),
        TT: g('pharmacogene', 'Two *41 copies', 'Two decreased-function copies at this site.')
      } },
    { rsid: 'rs35599367', gene: 'CYP3A4', name: '*22', pathway: 'pharmacogenomics', evidence: 'pharmacogene', pmid: '20386561',
      pharmacogene: 'CYP3A4', alleles: ['A', 'G'],
      limitation: 'Plus-strand A is the reduced-expression allele at rs35599367. The paper prints it as C>T because the gene faces the other way. Carriers in that study needed lower statin doses. This is not a dose.',
      calls: {
        GG: g('pharmacogene', 'No *22', 'No copy of *22.'),
        AG: g('pharmacogene', 'One *22', 'One reduced-expression copy.'),
        AA: g('pharmacogene', 'Two *22 copies', 'Two reduced-expression copies.')
      } },
    { rsid: 'rs1800460', gene: 'TPMT', name: '*3B', pathway: 'pharmacogenomics', evidence: 'pharmacogene', pmid: '9246020',
      pharmacogene: 'TPMT', alleles: ['C', 'T'],
      limitation: 'Plus-strand T is c.460G>A, one of the two changes in the common low-activity *3A allele. *2 was not tested. Do not change a thiopurine from this report. This is not a dose.',
      calls: {
        CC: g('pharmacogene', 'No *3B', 'No copy of the 460 change.'),
        CT: g('pharmacogene', 'One *3B', 'One copy of the 460 change.'),
        TT: g('pharmacogene', 'Two *3B copies', 'Two copies of the 460 change.')
      } },
    { rsid: 'rs1142345', gene: 'TPMT', name: '*3C', pathway: 'pharmacogenomics', evidence: 'pharmacogene', pmid: '9246020',
      pharmacogene: 'TPMT', alleles: ['C', 'T'],
      limitation: 'Plus-strand C is c.719A>G. That is *3C by itself, and it is also the second change in *3A. An array cannot tell whether it sits on the same copy as the 460 change. This is not a dose.',
      calls: {
        TT: g('pharmacogene', 'No *3C', 'No copy of the 719 change.'),
        CT: g('pharmacogene', 'One *3C', 'One copy of the 719 change.'),
        CC: g('pharmacogene', 'Two *3C copies', 'Two copies of the 719 change.')
      } },
    { rsid: 'rs67376798', gene: 'DPYD', name: '2846A>T', pathway: 'pharmacogenomics', evidence: 'pharmacogene', pmid: '23930673',
      pharmacogene: 'DPYD', alleles: ['A', 'T'],
      limitation: 'Plus-strand A is the 2846T allele. A meta-analysis associated that allele with severe fluoropyrimidine toxicity. Do not change a cancer medicine from this report. *2A is a separate site. This is not a dose.',
      calls: {
        TT: g('pharmacogene', 'No 2846T', 'No copy of 2846T. This does not clear *2A.'),
        AT: g('pharmacogene', 'One 2846T', 'One decreased-function copy. A prescriber should see this before a fluoropyrimidine.'),
        AA: g('pharmacogene', 'Two 2846T copies', 'Two decreased-function copies. This is a medication-safety result for a prescriber.')
      } },
    { rsid: 'rs2231142', gene: 'ABCG2', name: 'Q141K', pathway: 'pharmacogenomics', evidence: 'pharmacogene', pmid: '24777469',
      pharmacogene: 'ABCG2', alleles: ['G', 'T'],
      limitation: 'Plus-strand T is the allele a gout meta-analysis associated with higher risk. It is not a gout diagnosis and it is not a dose.',
      calls: {
        GG: g('pharmacogene', 'No T', 'No copy of the gout-associated allele.'),
        GT: g('pharmacogene', 'One T', 'One copy.'),
        TT: g('pharmacogene', 'Two copies of T', 'Two copies.')
      } },
    { rsid: 'rs1799971', gene: 'OPRM1', name: 'A118G', pathway: 'pharmacogenomics', evidence: 'pharmacogene', pmid: '9689128',
      pharmacogene: 'OPRM1', alleles: ['A', 'G'],
      limitation: 'Plus-strand G is A118G. The original study found a difference in how the receptor binds a natural opioid peptide. It is not an addiction diagnosis and it is not a pain dose.',
      calls: {
        AA: g('pharmacogene', 'No G', 'No copy of A118G.'),
        AG: g('pharmacogene', 'One G', 'One copy of A118G.'),
        GG: g('pharmacogene', 'Two copies of G', 'Two copies of A118G.')
      } },
    { rsid: 'rs16969968', gene: 'CHRNA5', name: 'Nicotinic receptor', pathway: 'pharmacogenomics', evidence: 'established', pmid: '18385739',
      alleles: ['A', 'G'],
      limitation: 'A is associated with heavier smoking among people who smoke. It does not mean a person will smoke, and it is not a diagnosis.',
      calls: {
        GG: g('typical', 'Common genotype', 'No copy of the A allele from those studies.'),
        AG: g('moderate', 'One A', 'One copy.'),
        AA: g('moderate', 'Two copies of A', 'Two copies.')
      } },
    { rsid: 'rs2802292', gene: 'FOXO3', name: 'Longevity studies', pathway: 'longevity', evidence: 'preliminary', pmid: '42582819',
      alleles: ['G', 'T'],
      limitation: 'G has been associated with reaching older ages in some populations, especially in studies from Hawaii and later replications. It is not a prediction of lifespan.',
      calls: {
        TT: g('informational', 'Common genotype', 'No copy of the G allele from those studies.'),
        GT: g('informational', 'One G', 'One copy.'),
        GG: g('informational', 'Two copies of G', 'Two copies.')
      } },
    { rsid: 'rs17782313', gene: 'MC4R', name: 'BMI allele', pathway: 'metabolic', evidence: 'moderate', pmid: '18454148',
      alleles: ['C', 'T'],
      limitation: 'C is associated with a small increase in BMI in genome-wide studies. It does not determine weight.',
      calls: {
        TT: g('typical', 'Common genotype', 'No copy of the C allele.'),
        CT: g('moderate', 'One C', 'One copy.'),
        CC: g('moderate', 'Two copies of C', 'Two copies.')
      } },
    { rsid: 'rs2187668', gene: 'HLA-DQA1', name: 'DQ2.5 tag', pathway: 'immune', evidence: 'moderate', pmid: '17558408',
      alleles: ['C', 'T'],
      limitation: 'T is a tag for the HLA-DQ2.5 haplotype used in celiac research. A tag is not a celiac diagnosis. Antibodies and a clinician are how celiac disease is evaluated. The tag can be wrong in either direction.',
      calls: {
        CC: g('typical', 'Tag not present', 'This tag SNP does not show the DQ2.5 pattern.'),
        CT: g('moderate', 'One tag allele', 'One copy of the tag. This is not a diagnosis.'),
        TT: g('notable', 'Two tag alleles', 'Two copies of the tag. This is still not a diagnosis.')
      } },
    { rsid: 'rs2066844', gene: 'NOD2', name: 'R702W', pathway: 'immune', evidence: 'moderate', pmid: '11385576',
      alleles: ['C', 'T'],
      limitation: 'T is the R702W change associated with Crohn disease in European studies. Most carriers do not develop Crohn disease.',
      calls: {
        CC: g('typical', 'No R702W', 'Neither copy has R702W.'),
        CT: g('moderate', 'One R702W', 'One copy.'),
        TT: g('notable', 'Two copies of R702W', 'Two copies. This is not a diagnosis.')
      } },
    { rsid: 'rs2066845', gene: 'NOD2', name: 'G908R', pathway: 'immune', evidence: 'moderate', pmid: '11385576',
      alleles: ['C', 'G'],
      limitation: 'C is the G908R change, also associated with Crohn disease. Most carriers are not affected. The frameshift allele in NOD2 is not read by this single SNP.',
      calls: {
        GG: g('typical', 'No G908R', 'Neither copy has G908R.'),
        CG: g('moderate', 'One G908R', 'One copy.'),
        CC: g('notable', 'Two copies of G908R', 'Two copies. This genotype is uncommon.')
      } },
    { rsid: 'rs2476601', gene: 'PTPN22', name: 'R620W', pathway: 'immune', evidence: 'moderate', pmid: '15208781',
      alleles: ['A', 'G'],
      limitation: 'A is associated with a higher rate of several autoimmune diseases in population studies. It is not a diagnosis.',
      calls: {
        GG: g('typical', 'No R620W', 'Neither copy has R620W.'),
        AG: g('moderate', 'One R620W', 'One copy.'),
        AA: g('notable', 'Two copies of R620W', 'Two copies. This genotype is uncommon.')
      } },
    { rsid: 'rs7574865', gene: 'STAT4', name: 'Autoimmune allele', pathway: 'immune', evidence: 'moderate', pmid: '17804842',
      alleles: ['G', 'T'],
      limitation: 'T is associated with rheumatoid arthritis and lupus in genome-wide studies. It is not a diagnosis.',
      calls: {
        GG: g('typical', 'Common genotype', 'No copy of the T allele from those studies.'),
        GT: g('moderate', 'One T', 'One copy.'),
        TT: g('moderate', 'Two copies of T', 'Two copies.')
      } },
    { rsid: 'rs11209026', gene: 'IL23R', name: 'R381Q', pathway: 'immune', evidence: 'moderate', pmid: '17068223',
      alleles: ['A', 'G'],
      limitation: 'A is glutamine and was associated with a lower rate of Crohn disease. It is not protection a person can count on.',
      calls: {
        GG: g('typical', 'Common genotype', 'No copy of R381Q.'),
        AG: g('moderate', 'One R381Q', 'One copy of the allele that was less common in Crohn patients.'),
        AA: g('moderate', 'Two copies of R381Q', 'Two copies. This genotype is uncommon.')
      } },
    { rsid: 'rs1061170', gene: 'CFH', name: 'Y402H', pathway: 'longevity', evidence: 'moderate', pmid: '15761122',
      alleles: ['C', 'T'],
      limitation: 'C is histidine and is associated with age-related macular degeneration in large studies. It is not a diagnosis of eye disease. An eye exam is how the retina is checked.',
      calls: {
        TT: g('typical', 'Tyr/Tyr', 'Two copies of tyrosine.'),
        CT: g('moderate', 'Tyr/His', 'One histidine.'),
        CC: g('notable', 'His/His', 'Two copies of histidine. The association is stronger than with one copy.')
      } },
    { rsid: 'rs1042713', gene: 'ADRB2', name: 'Arg16Gly', pathway: 'exercise', evidence: 'preliminary', pmid: '8383511',
      alleles: ['A', 'G'],
      limitation: 'A is arginine and G is glycine. Studies of bronchodilators and of fat use in exercise disagree enough that this is reported without a training recommendation.',
      calls: {
        AA: g('informational', 'Arg/Arg', 'Reported without a training or medication recommendation.'),
        AG: g('informational', 'Arg/Gly', 'Reported without a training or medication recommendation.'),
        GG: g('informational', 'Gly/Gly', 'Reported without a training or medication recommendation.')
      } },
    { rsid: 'rs1042714', gene: 'ADRB2', name: 'Gln27Glu', pathway: 'exercise', evidence: 'preliminary', pmid: '8383511',
      alleles: ['C', 'G'],
      limitation: 'C is glutamine and G is glutamic acid. The exercise and asthma literature is mixed.',
      calls: {
        CC: g('informational', 'Gln/Gln', 'Reported without a recommendation.'),
        CG: g('informational', 'Gln/Glu', 'Reported without a recommendation.'),
        GG: g('informational', 'Glu/Glu', 'Reported without a recommendation.')
      } },
    { rsid: 'rs662', gene: 'PON1', name: 'Q192R', pathway: 'cardiovascular', evidence: 'preliminary', pmid: '37148265',
      alleles: ['A', 'G'],
      limitation: 'A is glutamine and G is arginine. Studies of heart disease at this site have not agreed, so no risk call is made.',
      calls: {
        AA: g('informational', 'Gln/Gln', 'Reported without a risk label.'),
        AG: g('informational', 'Gln/Arg', 'Reported without a risk label.'),
        GG: g('informational', 'Arg/Arg', 'Reported without a risk label.')
      } },
    { rsid: 'rs2236225', gene: 'MTHFD1', name: 'R653Q', pathway: 'methylation', evidence: 'moderate', pmid: '28559181',
      alleles: ['A', 'G'],
      limitation: 'Plus-strand A is 1958G>A (arginine to glutamine). It is the MTHFD1 change discussed in folate and neural-tube research. It is not a diagnosis. Homocysteine, folate, and B12 are the blood checks.',
      calls: {
        GG: g('typical', 'Arginine/arginine', 'No copy of 1958A.'),
        AG: g('moderate', 'One glutamine', 'One copy of R653Q.'),
        AA: g('moderate', 'Glutamine/glutamine', 'Two copies of R653Q. This is not a diagnosis.')
      } },
    { rsid: 'rs1801198', gene: 'TCN2', name: 'Pro259Arg', pathway: 'nutrients', evidence: 'moderate', pmid: '27733392',
      alleles: ['C', 'G'],
      limitation: 'Plus-strand G is arginine (the 776G allele). A study found 776G with lower holotranscobalamin, the form of B12 that reaches cells. It is not a B12 result. The blood test is the measurement.',
      calls: {
        CC: g('typical', 'Proline/proline', 'No copy of 776G.'),
        CG: g('moderate', 'One arginine', 'One copy of the allele tied to lower holotranscobalamin in that study.'),
        GG: g('moderate', 'Arginine/arginine', 'Two copies. A B12 test is the way to see whether it matters.')
      } },
    { rsid: 'rs5186', gene: 'AGTR1', name: 'A1166C', pathway: 'cardiovascular', evidence: 'preliminary', pmid: '42342768',
      alleles: ['A', 'C'],
      limitation: 'Plus-strand C is 1166C. A population study associated this variant with cardiovascular findings. Blood pressure on a cuff is the measurement. This is not a diagnosis.',
      calls: {
        AA: g('typical', 'No 1166C', 'No copy of 1166C.'),
        AC: g('informational', 'One C', 'One copy. Evidence is preliminary.'),
        CC: g('informational', 'Two copies of C', 'Two copies. Evidence is preliminary.')
      } },
    { rsid: 'rs4994', gene: 'ADRB3', name: 'Trp64Arg', pathway: 'metabolic', evidence: 'moderate', pmid: '39294633',
      alleles: ['A', 'G'],
      limitation: 'Plus-strand G is arginine (Arg64). A study of children associated Arg64 with higher weight. The effect is small. It does not set a diet.',
      calls: {
        AA: g('typical', 'Tryptophan/tryptophan', 'No copy of Arg64.'),
        AG: g('moderate', 'One arginine', 'One copy of Arg64.'),
        GG: g('moderate', 'Arginine/arginine', 'Two copies of Arg64.')
      } },
    { rsid: 'rs8192678', gene: 'PPARGC1A', name: 'Gly482Ser', pathway: 'exercise', evidence: 'preliminary', pmid: '37104269',
      alleles: ['C', 'T'],
      limitation: 'Plus-strand T is serine (Gly482Ser). A study of schoolchildren looked at this change and muscle fitness. It is not a training plan and it is not an injury diagnosis.',
      calls: {
        CC: g('typical', 'Glycine/glycine', 'No copy of the serine allele.'),
        CT: g('informational', 'One serine', 'One copy. Evidence is preliminary.'),
        TT: g('informational', 'Serine/serine', 'Two copies. Evidence is preliminary.')
      } },
    { rsid: 'rs1042522', gene: 'TP53', name: 'Pro72Arg', pathway: 'longevity', evidence: 'preliminary', pmid: '39451031',
      alleles: ['C', 'G'],
      limitation: 'Plus-strand G is proline and plus-strand C is arginine at codon 72. Cell studies have compared the two forms. This is not a cancer test and it is not a lifespan prediction.',
      calls: {
        GG: g('informational', 'Proline/proline', 'Both copies are proline.'),
        CG: g('informational', 'Proline/arginine', 'One copy of each form.'),
        CC: g('informational', 'Arginine/arginine', 'Both copies are arginine.')
      } }
  ];

  var BY_RS = {};
  SNPS.forEach(function (s) { BY_RS[s.rsid] = s; });

  return { SNPS: SNPS, BY_RS: BY_RS, count: SNPS.length };
});
