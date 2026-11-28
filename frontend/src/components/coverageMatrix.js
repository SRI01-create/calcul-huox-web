// Transformation du tableau « Numéro des cas test » (clauses couvertes) en matrice
// de couverture : une colonne par cas test, un point vert quand le cas couvre la clause.
//
// Les données restent celles du HTML (src/content/validation/1-introduction.html) :
// le tableau y garde ses listes « 1, 2, 3 » modifiables à la main, et la matrice est
// construite à l'affichage. Ajouter un cas 12 dans une liste ajoute la colonne 12.
//
// Si le tableau n'a pas la forme attendue (3 colonnes sur la 1re ligne d'un groupe,
// 2 sur les suivantes, listes de nombres), il est laissé tel quel.

export function coverageMatrix(doc) {
  const old = doc.querySelector('table.scope-table')
  if (!old) return
  const rows = [...old.querySelectorAll('tr')]
  if (rows.length < 2 || rows[0].children.length !== 3) return
  const headCells = [...rows[0].children]

  const data = []
  let maxCase = 0
  for (const tr of rows.slice(1)) {
    const cells = [...tr.children]
    const norme = cells.length === 3 ? cells.shift() : null
    if (cells.length !== 2) return
    const [clause, list] = cells
    const nums = list.textContent.split(/[,;\s]+/).filter(Boolean).map(Number)
    if (!nums.length || nums.some((n) => !Number.isInteger(n) || n < 1)) return
    maxCase = Math.max(maxCase, ...nums)
    data.push({ norme, clause, cases: new Set(nums) })
  }

  const el = (tag, cls, text) => {
    const e = doc.createElement(tag)
    if (cls) e.className = cls
    if (text != null) e.textContent = text
    return e
  }

  const table = el('table', 'matrix-table')
  const thead = el('thead')
  const r1 = el('tr')
  const h0 = headCells[0].cloneNode(true); h0.setAttribute('rowspan', '2')
  const h1 = headCells[1].cloneNode(true); h1.setAttribute('rowspan', '2')
  const h2 = el('th', 'shade case', headCells[2].textContent.trim()); h2.setAttribute('colspan', String(maxCase))
  r1.append(h0, h1, h2)
  const r2 = el('tr')
  for (let c = 1; c <= maxCase; c++) r2.append(el('th', 'shade case', String(c)))
  thead.append(r1, r2)

  const tbody = el('tbody')
  for (const { norme, clause, cases } of data) {
    const tr = el('tr')
    if (norme) tr.append(norme.cloneNode(true))
    tr.append(clause.cloneNode(true))
    for (let c = 1; c <= maxCase; c++) {
      const td = el('td', cases.has(c) ? 'cov' : 'nocov')
      if (cases.has(c)) {
        td.append(el('span', 'vh', 'oui'), doc.createTextNode('●'))
      }
      tr.append(td)
    }
    tbody.append(tr)
  }
  table.append(thead, tbody)
  old.replaceWith(table)
}
