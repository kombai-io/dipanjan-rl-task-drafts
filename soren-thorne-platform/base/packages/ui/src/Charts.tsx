import { useId } from 'react';
export interface ChartPoint {
  label: string;
  value: number;
  /** Rows of a horizontal bar chart are listed under their group. */
  group?: string;
}
export interface ChartProps {
  label: string;
  points: ChartPoint[];
  format?: (value: number) => string;
  /** How a point's label reads on the axis, for example a date. */
  formatLabel?: (label: string) => string;
}
const number = (v: number) =>
  new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(v);
const width = 1080,
  height = 240,
  left = 52,
  right = 16,
  top = 22,
  bottom = 40;

/** Three to five round steps from the lowest to the highest value, zero included. */
function ticks(values: number[]) {
  const low = Math.min(0, ...values),
    high = Math.max(0, ...values);
  const span = high - low || 1;
  const rough = span / 4,
    size = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * size).find((s) => span / s <= 4) ?? 10 * size;
  const out: number[] = [];
  for (
    let v = Math.floor(low / step) * step;
    v <= Math.ceil(high / step) * step + step / 2;
    v += step
  )
    out.push(Number(v.toPrecision(12)));
  return out;
}
const clip = (text: string, room: number) => {
  const chars = Math.max(4, Math.floor(room / 7));
  return text.length > chars ? text.slice(0, chars - 1) + '…' : text;
};

function Figures({
  label,
  points,
  format,
  formatLabel = (l) => l,
}: Required<Pick<ChartProps, 'label' | 'points' | 'format'>> & Pick<ChartProps, 'formatLabel'>) {
  return (
    <details>
      <summary>View figures</summary>
      <table>
        <caption>{label}</caption>
        <thead>
          <tr>
            <th>Period</th>
            <th className="num">Value</th>
          </tr>
        </thead>
        <tbody>
          {points.map((p, i) => (
            <tr key={i}>
              <th scope="row">{p.group ? p.group + ' · ' + p.label : formatLabel(p.label)}</th>
              <td className="num">{format(p.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

function Chart({
  label,
  points: all,
  format = number,
  formatLabel = (l) => l,
  kind,
}: { kind: 'bar' | 'line' } & ChartProps) {
  const id = useId();
  const points = all.filter((p) => Number.isFinite(p.value));
  if (!points.length)
    return (
      <figure className="kit-chart kit-chart-empty">
        <figcaption>{label}</figcaption>
        <p>No values in this period.</p>
      </figure>
    );
  const scale = ticks(points.map((p) => p.value));
  const low = scale[0],
    high = scale[scale.length - 1];
  const plot = width - left - right;
  const y = (v: number) => top + (1 - (v - low) / (high - low || 1)) * (height - top - bottom);
  const band = plot / points.length;
  const x = (i: number) =>
    kind === 'bar' || points.length < 2
      ? left + band * (i + 0.5)
      : left + band / 2 + ((plot - band) * i) / (points.length - 1);
  const labelled =
    kind === 'bar'
      ? points.length <= 16
        ? points.map((_, i) => i)
        : []
      : [...new Set([0, Math.floor((points.length - 1) / 2), points.length - 1])];
  const bar = Math.min(56, band * 0.6);
  const path = points.map((p, i) => (i ? 'L' : 'M') + x(i) + ',' + y(p.value)).join(' ');
  return (
    <figure className={'kit-chart kit-chart-' + kind}>
      <figcaption id={id}>{label}</figcaption>
      <svg viewBox={'0 0 ' + width + ' ' + height} role="img" aria-labelledby={id + '-title'}>
        <title id={id + '-title'}>
          {label +
            ' · ' +
            format(Math.min(...points.map((p) => p.value))) +
            ' to ' +
            format(Math.max(...points.map((p) => p.value)))}
        </title>
        {scale.map((v) => (
          <g key={v} className="kit-tick">
            <line x1={left} x2={width - right} y1={y(v)} y2={y(v)} />
            <text x={left - 8} y={y(v)} dy="0.32em" textAnchor="end">
              {format(v)}
            </text>
          </g>
        ))}
        <line className="kit-baseline" x1={left} y1={y(0)} x2={width - right} y2={y(0)} />
        {kind === 'bar' ? (
          points.map((p, i) => (
            <g key={i}>
              <rect
                className="kit-bar"
                x={x(i) - bar / 2}
                width={bar}
                y={Math.min(y(p.value), y(0))}
                height={Math.max(1, Math.abs(y(p.value) - y(0)))}
              >
                <title>{p.label + ' · ' + format(p.value)}</title>
              </rect>
              {points.length <= 16 && (
                <text
                  className="kit-value"
                  x={x(i)}
                  y={p.value < 0 ? y(p.value) + 14 : y(p.value) - 6}
                  textAnchor="middle"
                >
                  {format(p.value)}
                </text>
              )}
            </g>
          ))
        ) : (
          <>
            <path d={path} className="kit-line" fill="none" />
            {points.map((p, i) => (
              <circle key={i} className="kit-dot" cx={x(i)} cy={y(p.value)} r={3}>
                <title>{formatLabel(p.label) + ' · ' + format(p.value)}</title>
              </circle>
            ))}
          </>
        )}
        {labelled.map((i) => (
          <text
            key={i}
            className="kit-category"
            x={x(i)}
            y={height - bottom + 20}
            textAnchor={
              kind === 'line' && points.length > 1
                ? i === 0
                  ? 'start'
                  : i === points.length - 1
                    ? 'end'
                    : 'middle'
                : 'middle'
            }
          >
            {clip(formatLabel(points[i].label), kind === 'bar' ? band - 8 : plot / 3)}
          </text>
        ))}
      </svg>
      <Figures label={label} points={points} format={format} formatLabel={formatLabel} />
    </figure>
  );
}

/** Long lists of groups read better as rows, largest first, under their group. */
function Rows({ label, points: all, format = number }: ChartProps) {
  const id = useId();
  const points = all.filter((p) => Number.isFinite(p.value));
  if (!points.length)
    return (
      <figure className="kit-chart kit-chart-empty">
        <figcaption>{label}</figcaption>
        <p>No values in this period.</p>
      </figure>
    );
  const high = Math.max(...points.map((p) => Math.abs(p.value))) || 1;
  const groups = new Map<string, ChartPoint[]>();
  for (const p of points) groups.set(p.group ?? '', [...(groups.get(p.group ?? '') ?? []), p]);
  return (
    <figure className="kit-chart kit-chart-rows" aria-labelledby={id}>
      <figcaption id={id}>{label}</figcaption>
      {[...groups].map(([group, rows]) => (
        <section key={group} aria-label={group || label}>
          {group && <h4>{group}</h4>}
          <ol>
            {[...rows]
              .sort((a, b) => b.value - a.value)
              .map((p) => (
                <li key={p.label}>
                  <span>{p.label}</span>
                  <span className="kit-row-bar" aria-hidden="true">
                    <i style={{ width: (Math.abs(p.value) / high) * 100 + '%' }} />
                  </span>
                  <span className="kit-value">{format(p.value)}</span>
                </li>
              ))}
          </ol>
        </section>
      ))}
      <Figures label={label} points={points} format={format} />
    </figure>
  );
}

export function BarChart({
  orientation = 'vertical',
  ...props
}: ChartProps & { orientation?: 'vertical' | 'horizontal' }) {
  return orientation === 'horizontal' ? <Rows {...props} /> : <Chart {...props} kind="bar" />;
}
export function LineChart(props: ChartProps) {
  return <Chart {...props} kind="line" />;
}
