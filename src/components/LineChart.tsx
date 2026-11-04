import React, { useState } from 'react';
import { View, Text, StyleSheet, LayoutChangeEvent } from 'react-native';
import Svg, { Line, Path, Circle, Text as SvgText } from 'react-native-svg';
import { MESES_CORTOS, formatoPesos } from '../utils/dashboardUtils';

export interface LineSeries {
  label: string;
  color: string;
  data: (number | null)[]; // 12 valores; null = sin dato
}

interface Props {
  series: LineSeries[];
  dark: boolean;
}

const HEIGHT = 220;
const PAD = { top: 16, right: 12, bottom: 28, left: 52 };

const abreviar = (n: number) =>
  n >= 1_000_000
    ? `${(n / 1_000_000).toFixed(1).replace('.0', '')}M`
    : n >= 1000
      ? `${Math.round(n / 1000)}k`
      : String(Math.round(n));

const LineChart = ({ series, dark }: Props) => {
  const [width, setWidth] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const text = dark ? '#ddd' : '#444';
  const grid = dark ? '#444' : '#e0e0e0';

  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);
  const max = Math.max(1, ...series.flatMap(s => s.data.map(v => v ?? 0)));
  const innerW = Math.max(width - PAD.left - PAD.right, 1);
  const innerH = HEIGHT - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (innerW * i) / 11;
  const y = (v: number) => PAD.top + innerH - (v / max) * innerH;
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const toggle = (i: number) => setSelected(selected === i ? null : i);

  // La línea se corta en los meses sin dato.
  const trazo = (data: (number | null)[]) => {
    let d = '';
    let anterior = false;
    data.forEach((v, i) => {
      if (v === null) {
        anterior = false;
        return;
      }
      d += `${anterior ? 'L' : 'M'}${x(i)},${y(v)} `;
      anterior = true;
    });
    return d;
  };

  return (
    <View onLayout={onLayout}>
      {width > 0 && (
        <Svg width={width} height={HEIGHT}>
          {ticks.map(t => (
            <React.Fragment key={t}>
              <Line x1={PAD.left} x2={width - PAD.right} y1={y(max * t)} y2={y(max * t)} stroke={grid} strokeWidth={1} />
              <SvgText x={PAD.left - 6} y={y(max * t) + 4} fontSize={10} fill={text} textAnchor="end">
                {abreviar(max * t)}
              </SvgText>
            </React.Fragment>
          ))}
          {series.map(s => (
            <Path key={s.label} d={trazo(s.data)} stroke={s.color} strokeWidth={2.5} fill="none" />
          ))}
          {MESES_CORTOS.map((m, i) => (
            <React.Fragment key={m}>
              <SvgText x={x(i)} y={HEIGHT - 8} fontSize={10} fill={text} textAnchor="middle">
                {m}
              </SvgText>
              {series.map(s =>
                s.data[i] === null ? null : (
                  <Circle key={s.label} cx={x(i)} cy={y(s.data[i] as number)} r={selected === i ? 6 : 4} fill={s.color} />
                ),
              )}
              {/* área táctil por mes */}
              <Circle cx={x(i)} cy={y(Math.max(0, ...series.map(s => s.data[i] ?? 0)))} r={14} fill="transparent" onPress={() => toggle(i)} />
            </React.Fragment>
          ))}
        </Svg>
      )}
      <View style={styles.legend}>
        {series.map(s => (
          <View key={s.label} style={styles.legendRow}>
            <View style={[styles.dot, { backgroundColor: s.color }]} />
            <Text style={{ color: text, fontSize: 13 }}>
              {s.label}
              {selected !== null ? `: ${s.data[selected] === null ? '—' : formatoPesos(s.data[selected] as number)}` : ''}
            </Text>
          </View>
        ))}
      </View>
      <Text style={[styles.hint, { color: text }]}>
        {selected !== null ? MESES_CORTOS[selected] : 'Toca un punto para ver el monto'}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  hint: { textAlign: 'center', fontSize: 13, marginTop: 2 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginTop: 4 },
  legendRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 8 },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 6 },
});

export default LineChart;
