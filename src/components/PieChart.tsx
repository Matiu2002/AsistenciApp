import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';

export interface PieSlice {
  label: string;
  value: number;
  color: string;
}

interface Props {
  slices: PieSlice[];
  dark: boolean;
  size?: number;
}

const polar = (cx: number, cy: number, r: number, angle: number) => ({
  x: cx + r * Math.cos(angle - Math.PI / 2),
  y: cy + r * Math.sin(angle - Math.PI / 2),
});

const PieChart = ({ slices, dark, size = 180 }: Props) => {
  const total = slices.reduce((s, x) => s + x.value, 0);
  const r = size / 2 - 4;
  const c = size / 2;
  const text = dark ? '#ddd' : '#444';
  const visibles = slices.filter(s => s.value > 0);
  let start = 0;

  return (
    <View style={styles.wrap}>
      {total === 0 ? (
        <View style={[styles.empty, { width: size, height: size, borderColor: dark ? '#555' : '#ccc' }]}>
          <Text style={{ color: text }}>Sin datos</Text>
        </View>
      ) : (
        <Svg width={size} height={size}>
          {visibles.length === 1 ? (
            <Circle cx={c} cy={c} r={r} fill={visibles[0].color} />
          ) : (
            visibles.map(s => {
              const angle = (s.value / total) * Math.PI * 2;
              const a = polar(c, c, r, start);
              const b = polar(c, c, r, start + angle);
              const d = `M${c},${c} L${a.x},${a.y} A${r},${r} 0 ${angle > Math.PI ? 1 : 0} 1 ${b.x},${b.y} Z`;
              start += angle;
              return <Path key={s.label} d={d} fill={s.color} />;
            })
          )}
        </Svg>
      )}
      <View style={styles.legend}>
        {slices.map(s => (
          <View key={s.label} style={styles.legendRow}>
            <View style={[styles.dot, { backgroundColor: s.color }]} />
            <Text style={{ color: text, fontSize: 15 }}>
              {s.label}: {s.value}
              {total > 0 ? ` (${Math.round((s.value / total) * 100)}%)` : ''}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { alignItems: 'center' },
  empty: { borderWidth: 2, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  legend: { marginTop: 12, alignSelf: 'stretch', paddingHorizontal: 24 },
  legendRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  dot: { width: 12, height: 12, borderRadius: 6, marginRight: 8 },
});

export default PieChart;
