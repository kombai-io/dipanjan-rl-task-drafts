const colourwayParents: Record<string, string> = {
  'boxy-merino-cardigan-moss': 'boxy-merino-cardigan',
  'leather-mary-janes-ink': 'leather-mary-janes',
  'lambswool-scarf-chalk': 'lambswool-scarf',
  'lambswool-fisherman-jumper-berry': 'lambswool-fisherman-jumper',
  'merino-knit-vest-slate': 'merino-knit-vest',
  'unlined-wool-wrap-coat-ochre': 'unlined-wool-wrap-coat',
  'cotton-drill-wide-trousers-bark': 'cotton-drill-wide-trousers',
  'straight-raw-selvedge-jeans-pewter': 'straight-raw-selvedge-jeans',
  'check-wool-trousers-moss': 'check-wool-trousers',
  'striped-cotton-shirt-ink': 'striped-cotton-shirt',
  'heavy-jersey-tee-chalk': 'heavy-jersey-tee',
  'silk-camisole-berry': 'silk-camisole',
  'bias-cut-silk-slip-dress-slate': 'bias-cut-silk-slip-dress',
  'merino-column-dress-ochre': 'merino-column-dress',
  'leather-tote-bark': 'leather-tote',
  'suede-card-holder-pewter': 'suede-card-holder',
  'leather-loafers-moss': 'leather-loafers',
  'suede-ballet-flats-ink': 'suede-ballet-flats',
  'alpaca-beanie-chalk': 'alpaca-beanie',
  'cashmere-gloves-berry': 'cashmere-gloves',
};
export function colourwayFamily(slug: string) {
  return colourwayParents[slug] ?? slug;
}

export const styledImages: Record<string, { src: string; key: string }> = {
  'cashmere-polo-jumper': { src: '/images/editorial/editorial-hands.jpg', key: 'styledPolo' },
  'bias-cut-silk-skirt': { src: '/images/editorial/editorial-window.jpg', key: 'styledSkirt' },
  'double-faced-wool-coat': { src: '/images/editorial/hero-coat.jpg', key: 'styledCoat' },
};
