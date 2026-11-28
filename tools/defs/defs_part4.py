# -*- coding: utf-8 -*-
from defs_part1 import K
# ---------- sexual / social ----------
K('pt141', r'^pt.?141|bremelanotide', 'PT-141 (bremelanotide)',
  'A libido peptide that works in the brain rather than on blood flow. It increases sexual desire and arousal in both men and women.',
  'PT-141 (bremelanotide) is FDA-approved as Vyleesi for low sexual desire in premenopausal women; it was developed from Melanotan II.',
  'It activates melanocortin receptors (MC3R and MC4R) in the brain that drive sexual motivation and arousal, independent of hormones or blood flow.',
  'Greater desire and arousal, and better erections in men, including some who do not respond to Viagra-type drugs.',
  'FDA-approved for women; use in men is off-label. Nausea and flushing are common.',
  'boosts desire and arousal', 'sexual')
K('kiss', r'^kisspeptin', 'Kisspeptin-10',
  'A natural brain peptide that switches on your reproductive hormones. It raises LH, FSH and testosterone and supports libido and fertility.',
  'Kisspeptin is a hypothalamic peptide essential for puberty and fertility; Kisspeptin-10 is its active fragment.',
  'It binds the KISS1 receptor in the hypothalamus, triggering GnRH release, which then raises LH and FSH and the sex hormones they control.',
  'Natural testosterone and fertility support, libido and sexual arousal.',
  'Human research studies show it raises LH and testosterone; it is not an approved medicine.',
  'supports natural hormone signalling and libido', 'sexual')
K('oxytocin', r'^oxytocin', 'Oxytocin',
  'The natural "bonding hormone". It supports connection, trust, intimacy and calm, and can ease social stress.',
  'Oxytocin is a natural neuropeptide hormone made in the hypothalamus, best known for childbirth and breastfeeding.',
  'It acts on oxytocin receptors in the brain and body to strengthen social bonding and trust, lower stress responses and support sexual function.',
  'Emotional connection and intimacy, reduced social anxiety, calm and relaxation.',
  'Approved for childbirth; social and sexual uses are off-label with mixed results.',
  'supports connection, intimacy and calm', 'sexual', research=False)
K('lovepotion', r'love potion', 'Love Potion blend',
  'A nasal blend of Selank, PT-141 and oxytocin for intimacy: calmer confidence, stronger desire and deeper connection.',
  'A three-peptide nasal spray.',
  'Selank eases performance anxiety, PT-141 increases desire through brain melanocortin receptors, and oxytocin supports bonding.',
  'Intimacy, desire and emotional connection.',
  'Each ingredient has its own research; the blend has not been studied.',
  'supports intimacy and desire', 'sexual')
K('mt2', r'^melanotan\s*(ii|2)\b|^mt.?2\b', 'Melanotan II',
  'A tanning peptide that darkens skin without much sun. It also reduces appetite and boosts libido.',
  'Melanotan II is a synthetic analogue of alpha-MSH that activates several melanocortin receptors.',
  'MC1R activation drives melanin (tan) production; MC3R and MC4R activation reduce appetite and increase sexual arousal.',
  'A deep tan with less UV exposure, appetite suppression and increased libido.',
  'Not approved; nausea and new or darkening moles are known side effects, so moles should be watched.',
  'adds tanning and libido support', 'sexual')
K('mt1', r'^melanotan\s*(i|1)\b|^mt.?1\b|afamelanotide', 'Melanotan I',
  'A selective tanning peptide that builds natural melanin for sun protection, with fewer side effects than Melanotan II.',
  'Melanotan I (afamelanotide) is approved as Scenesse for a rare light-sensitivity disorder.',
  'It selectively activates the MC1R receptor on pigment cells, increasing melanin without strong appetite or sexual effects.',
  'A natural-looking tan and protection against UV damage.',
  'FDA-approved for erythropoietic protoporphyria; cosmetic use is off-label.',
  'adds tanning and sun protection', 'skin')
K('melanotan', r'^melanotan', 'Melanotan',
  'A tanning peptide that boosts your skin\u2019s own melanin for a tan with less sun exposure.',
  'Melanotan peptides (I and II) are synthetic versions of alpha-MSH.',
  'They activate melanocortin receptors on pigment cells to increase melanin; Melanotan II also affects appetite and libido.',
  'Tanning and sun protection.',
  'Melanotan I is approved for a rare condition; Melanotan II is not approved.',
  'adds tanning support', 'skin')

# ---------- bioregulators (Khavinson) ----------
BIO = 'Evidence comes mainly from Russian laboratory, animal and small clinical studies.'
def bio(key, name, tissue, benefit, role, group='longevity', src='own'):
    K(key, '^' + name.lower().replace('-', '.?'), name,
      f'A short bioregulator peptide targeted at {tissue}. It supports {benefit}.',
      f'{name} is a short synthetic peptide from the Khavinson bioregulator family, designed to target {tissue}.',
      f'Bioregulators are thought to enter cells and adjust gene activity in their target tissue, restoring normal protein production and cell renewal.',
      f'Support for {benefit}.', BIO, role, group, src=src)
bio('cortagen', 'Cortagen', 'the brain\u2019s cortex and nerve tissue', 'focus, memory and nerve recovery', 'supports brain and nerve tissue', 'neuro')
bio('testagen', 'Testagen', 'the testes and male reproductive tissue', 'healthy testosterone production and reproductive function', 'supports reproductive tissue', 'hormone')
bio('vesugen', 'Vesugen', 'blood vessels', 'healthy blood vessels and circulation', 'supports blood-vessel health')
bio('vilon', 'Vilon', 'the thymus and immune system', 'immune function and healthy immune aging', 'supports immune aging', 'immune')
bio('bronchogen', 'Bronchogen', 'the lungs and airways', 'lung and airway health', 'supports the lungs')
bio('cardiogen', 'Cardiogen', 'heart muscle', 'heart muscle health', 'supports the heart')
bio('chonluten', 'Chonluten', 'the lining of the lungs and stomach', 'respiratory and stomach-lining health', 'supports lungs and gut lining')
bio('livagen', 'Livagen', 'the liver', 'liver health and healthy aging', 'supports the liver')
bio('ovagen', 'Ovagen', 'the liver and digestive tract', 'liver and digestive health', 'supports the liver')
bio('pancragen', 'Pancragen', 'the pancreas', 'pancreatic function and healthy blood sugar', 'supports the pancreas')
bio('prostamax', 'Prostamax', 'the prostate', 'prostate health', 'supports the prostate', 'hormone')
bio('thymalin', 'Thymalin', 'the thymus', 'immune function and healthy immune aging', 'supports immunity', 'immune')
bio('thymagen', 'Thymagen', 'the thymus and immune cells', 'immune balance and recovery', 'supports immunity', 'immune')
bio('vesilute', 'Vesilute', 'the bladder', 'bladder and urinary health', 'supports the bladder')

# ---------- cosmetic (topical) ----------
def cos(key, match, name, what, how, benefit):
    K(key, match, name, f'{what} It {benefit}.', what, how, benefit[0].upper() + benefit[1:] + '.',
      'Supported by cosmetic-industry and small clinical skin studies.', benefit, 'skin', src='own')
cos('argireline', r'^argireline|acetyl hexapeptide', 'Argireline', 'A topical peptide that relaxes expression lines, often called "Botox in a jar".', 'It interferes with the SNARE protein complex that releases acetylcholine, so the small muscles behind expression lines contract less.', 'softens expression lines and wrinkles')
cos('snap8', r'^snap.?8', 'SNAP-8', 'A longer, stronger version of Argireline for expression lines.', 'It blocks the SNARE complex that triggers muscle contraction, reducing the pull behind wrinkles.', 'softens expression lines and wrinkles')
cos('matrixyl', r'^matrixyl|palmitoyl pentapeptide', 'Matrixyl', 'A topical collagen-signalling peptide (palmitoyl pentapeptide-4).', 'It mimics collagen fragments that tell skin cells to make new collagen and matrix.', 'firms skin and reduces fine lines')
cos('synake', r'^syn.?ake', 'Syn-Ake', 'A topical peptide that mimics a snake-venom protein to relax expression muscles.', 'It blocks acetylcholine receptors at the nerve-muscle junction, reducing contraction.', 'smooths dynamic wrinkles')
cos('syncoll', r'^syn.?coll', 'Syn-Coll', 'A topical collagen-boosting tripeptide.', 'It activates TGF-beta, a natural signal that drives collagen production.', 'firms skin and reduces wrinkles')
cos('rigin', r'^rigin|palmitoyl tetrapeptide', 'Rigin', 'A topical anti-inflammatory peptide (palmitoyl tetrapeptide-7).', 'It lowers interleukin-6, an inflammatory signal that breaks down skin structure.', 'calms skin and supports firmness')
cos('palghk', r'^pal.?ghk|palmitoyl tripeptide-1', 'Pal-GHK', 'A skin-penetrating form of the GHK peptide (palmitoyl tripeptide-1).', 'It signals fibroblasts to produce collagen and supports repair.', 'firms skin and supports collagen')
cos('palahk', r'^pal.?ahk', 'Pal-AHK', 'A skin-penetrating form of the AHK peptide.', 'It supports follicle and skin cells.', 'supports hair and skin')
cos('nona1', r'^nonapeptide', 'Nonapeptide-1', 'A topical brightening peptide.', 'It blocks the MC1R signal that tells pigment cells to make melanin.', 'evens skin tone and fades dark spots')
cos('deca12', r'^decapeptide', 'Decapeptide-12', 'A topical brightening peptide.', 'It reduces tyrosinase, the enzyme that makes melanin.', 'evens skin tone')
cos('tri29', r'^tripeptide.?29', 'Tripeptide-29', 'A collagen tripeptide (Gly-Pro-Hyp) used in skin care.', 'It matches the most common repeating unit of collagen and signals fibroblasts to make more.', 'supports collagen and skin structure')
cos('pdp6', r'^palmitoyl dipeptide', 'Palmitoyl Dipeptide-6', 'A retinol-like renewal peptide for sensitive skin.', 'It stimulates skin-renewal pathways without retinoid irritation.', 'renews skin and smooths texture')
cos('penta18', r'^pentapeptide.?18|leuphasyl', 'Pentapeptide-18', 'A topical expression-line peptide (Leuphasyl).', 'It reduces nerve signals to facial muscles by mimicking enkephalins.', 'softens expression lines')
cos('vialox', r'^vialox|pentapeptide-3', 'Vialox', 'A topical muscle-relaxing peptide (pentapeptide-3).', 'It competes with acetylcholine at the nerve-muscle junction.', 'smooths expression lines')
K('hsn', r'hair.?skin.?nails', 'Hair, Skin & Nails blend',
  'A vitamin injection of B vitamins, biotin and nutrients for healthier hair, skin and nails.',
  'A multi-nutrient injectable blend of B vitamins (niacinamide, riboflavin, thiamine, pantothenic acid), biotin, choline and inositol.',
  'These nutrients support skin repair and hydration, cellular energy, and keratin production for hair and nails.',
  'Stronger hair and nails and healthier skin.',
  'Each nutrient has known roles; studies of the blend are limited.',
  'supports hair, skin and nails', 'skin', research=False)

# ---------- supply ----------
K('bac', r'^bac(teriostatic)? water|^bacteriostatic', 'BAC water',
  'Sterile water with 0.9% benzyl alcohol, used to mix (reconstitute) peptide vials. It is a supply, not a dose.',
  'Bacteriostatic water is sterile water with a small amount of benzyl alcohol preservative.',
  'The preservative stops bacterial growth so a mixed vial can be used for multiple doses.',
  'Safe mixing and storage of peptide vials.',
  '', 'is used to mix the vials on this protocol', 'supply', src='own', research=False)
