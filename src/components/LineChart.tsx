import React, { useState } from 'react';
import { View, Text, StyleSheet, LayoutChangeEvent } from 'react-native';
import Svg, { Line, Path, Circle, Text as SvgText } from 'react-native-svg';
import { MESES_CORTOS, formatoPesos } from '../utils/dashboardUtils';

interface Props {
  data: number[]; // 12 valores
  dark: boolean;
  color?: string;
}

const HEIGHT = 220;
const PAD = { top: 16, right: 12, bottom: 28, left: 52 };

const abreviar = (n: number) =>
  n >= 1_000_000
    ? `${(n / 1_000_000).toFixed(1).replace('.0', '')}M`
    : n >= 1000
      ? `${Math.round(n / 1000)}k`
      : String(Math.round(n));

const LineChart = ({ data, dark, color = '#2e7d32' }: Props) => {
  const [width, setWidth] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const text = dark ? '#ddd' : '#444';
  const grid = dark ? '#444' : '#e0e0e0';

  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);
  const max = Math.max(...data, 1);
  const innerW = Math.max(width - PAD.left - PAD.right, 1);
  const innerH = HEIGHT - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (innerW * i) / 11;
  const y = (v: number) => PAD.top + innerH - (v / max) * innerH;
  const path = data.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i)},${y(v)}`).join(' ');
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const toggle = (i: number) => setSelected(selected === i ? null : i);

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
          <Path d={path} stroke={color} strokeWidth={2.5} fill="none" />
          {data.map((v, i) => (
            <React.Fragment key={i}>
              <SvgText x={x(i)} y={HEIGHT - 8} fontSize={10} fill={text} textAnchor="middle">
                {MESES_CORTOS[i]}
              </SvgText>
              <Circle cx={x(i)} cy={y(v)} r={selected === i ? 6 : 4} fill={color} />
              {/* área táctil más grande */}
              <Circle cx={x(i)} cy={y(v)} r={14} fill="transparent" onPress={() => toggle(i)} />
            </React.Fragment>
          ))}
        </Svg>
      )}
      <Text style={[styles.hint, { color: text }]}>
        {selected !== null ? `${MESES_CORTOS[selected]}: ${formatoPesos(data[selected])}` : 'Toca un punto para ver el monto'}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  hint: { textAlign: 'center', fontSize: 14, marginTop: 4 },
});

export default LineChart;
