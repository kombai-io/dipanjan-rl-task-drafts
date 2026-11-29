/** Quote fields consistently and keep spreadsheet formulas in customer text inert. */
export function encodeCsv(
  rows: readonly (readonly (string | number | null)[])[],
  plainHeader = false,
) {
  return (
    rows
      .map((row, index) =>
        row
          .map((value) => {
            const text = String(value ?? '');
            const literal = /^\s*[=+@-]/.test(text) ? "'" + text : text;
            if (plainHeader && index === 0 && !/[",\r\n]/.test(literal)) return literal;
            return '"' + literal.replaceAll('"', '""') + '"';
          })
          .join(','),
      )
      .join('\r\n') + '\r\n'
  );
}
