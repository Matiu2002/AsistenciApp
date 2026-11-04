import React, { useContext, useMemo, useState } from 'react';
import { View, Text, Button, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { ThemeContext } from '../context/ThemeContext';
import { RetencionContext } from '../context/RetencionContext';
import { AttendanceContext } from '../context/AttendanceContext';
import { TarifaContext } from '../context/TarifaContext';
import LineChart, { LineSeries } from '../components/LineChart';
import PieChart from '../components/PieChart';
import {
  MESES,
  aniosDisponibles,
  contarDias,
  formatoPesos,
  formatoPorcentaje,
  ingresosPorMes,
  pagosRealesPorMes,
} from '../utils/dashboardUtils';

type Tipo = 'liquido' | 'bruto' | 'real';

const Chip = ({ label, active, onPress, dark }: { label: string; active: boolean; onPress: () => void; dark: boolean }) => (
  <TouchableOpacity
    onPress={onPress}
    style={[styles.chip, dark && styles.chipDark, active && styles.chipActive]}
  >
    <Text style={[styles.chipText, dark && styles.textDark, active && styles.chipTextActive]}>{label}</Text>
  </TouchableOpacity>
);

const DashboardScreen = () => {
  const { theme, toggleTheme } = useContext(ThemeContext);
  const { retencion, tasaPara } = useContext(RetencionContext);
  const { markedDates } = useContext(AttendanceContext);
  const { tarifas, tarifaPara, pagosReales } = useContext(TarifaContext);
  const dark = theme === 'dark';

  const hoy = new Date();
  const [anio, setAnio] = useState(hoy.getFullYear());
  const [mes, setMes] = useState<number | null>(hoy.getMonth()); // null = año completo
  const [tipo, setTipo] = useState<Tipo>('bruto');

  const anios = useMemo(() => aniosDisponibles(markedDates), [markedDates]);
  const tasaAnio = tasaPara(anio);
  const series = useMemo<LineSeries[]>(() => {
    const calc = (t: 'liquido' | 'bruto') => ingresosPorMes(markedDates, anio, tarifaPara, tasaAnio, t);
    if (tipo === 'real') {
      return [
        { label: 'Líquido calculado', color: '#2e7d32', data: calc('liquido') },
        { label: 'Real recibido', color: '#fb8c00', data: pagosRealesPorMes(pagosReales, anio) },
      ];
    }
    return [{ label: tipo === 'bruto' ? 'Bruto (boleta)' : 'Líquido', color: '#2e7d32', data: calc(tipo) }];
  }, [markedDates, anio, tarifaPara, tasaAnio, tipo, pagosReales]);
  const totalAnio = (series[0].data as number[]).reduce((s, v) => s + v, 0);
  const totalReal = series[1]?.data.reduce<number>((s, v) => s + (v ?? 0), 0);

  const prefijo = mes === null ? `${anio}` : `${anio}-${String(mes + 1).padStart(2, '0')}`;
  const dias = useMemo(() => contarDias(markedDates, prefijo), [markedDates, prefijo]);

  const cambiarMes = (delta: number) => {
    const actual = mes ?? 0;
    setMes((actual + delta + 12) % 12);
  };

  const card = [styles.card, dark && styles.cardDark];
  const txt = [styles.text, dark && styles.textDark];

  return (
    <ScrollView style={[styles.container, dark && styles.containerDark]} contentContainerStyle={styles.content}>
      <Text style={[styles.title, dark && styles.textDark]}>Dashboard</Text>

      <View style={card}>
        <Text style={txt}>Retención boleta de honorarios ({hoy.getFullYear()}): {formatoPorcentaje(retencion)}%</Text>
      </View>

      <View style={styles.chipRow}>
        {anios.map(a => (
          <Chip key={a} label={String(a)} active={a === anio} onPress={() => setAnio(a)} dark={dark} />
        ))}
      </View>

      <View style={card}>
        <Text style={[styles.sectionTitle, dark && styles.textDark]}>Ingreso por mes — {anio}</Text>
        <Text style={[styles.sub, dark && styles.subDark]}>
          Retención {anio}: {formatoPorcentaje(tasaAnio)}%
        </Text>
        <View style={styles.chipRow}>
          <Chip label="Bruto (boleta)" active={tipo === 'bruto'} onPress={() => setTipo('bruto')} dark={dark} />
          <Chip label="Líquido" active={tipo === 'liquido'} onPress={() => setTipo('liquido')} dark={dark} />
          <Chip label="Líquido vs real" active={tipo === 'real'} onPress={() => setTipo('real')} dark={dark} />
        </View>
        {tarifas.length === 0 && (
          <Text style={[styles.sub, dark && styles.subDark]}>
            Ingresa el pago del día en la pestaña de pagos para ver los montos.
          </Text>
        )}
        <LineChart series={series} dark={dark} />
        <Text style={[styles.total, dark && styles.textDark]}>Total {anio}: {formatoPesos(totalAnio)}</Text>
        {totalReal !== undefined && (
          <Text style={[styles.total, styles.totalReal]}>Real recibido {anio}: {formatoPesos(totalReal)}</Text>
        )}
      </View>

      <View style={card}>
        <Text style={[styles.sectionTitle, dark && styles.textDark]}>Días completos vs. medios días</Text>
        <View style={styles.chipRow}>
          <Chip label="Mes" active={mes !== null} onPress={() => setMes(mes ?? hoy.getMonth())} dark={dark} />
          <Chip label={`Año ${anio}`} active={mes === null} onPress={() => setMes(null)} dark={dark} />
        </View>
        {mes !== null && (
          <View style={styles.monthSelector}>
            <Button title="<" onPress={() => cambiarMes(-1)} />
            <Text style={[styles.monthText, dark && styles.textDark]}>{MESES[mes]} {anio}</Text>
            <Button title=">" onPress={() => cambiarMes(1)} />
          </View>
        )}
        <PieChart
          dark={dark}
          slices={[
            { label: 'Días completos', value: dias.completos, color: '#1e88e5' },
            { label: 'Medios días', value: dias.medios, color: '#e53935' },
          ]}
        />
      </View>

      <View style={styles.theme}>
        <Button title={dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'} onPress={toggleTheme} />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  containerDark: { backgroundColor: '#222' },
  content: { padding: 16, paddingBottom: 32 },
  title: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 12, color: '#222' },
  card: { backgroundColor: '#f5f5f5', borderRadius: 10, padding: 14, marginBottom: 14 },
  cardDark: { backgroundColor: '#333' },
  text: { fontSize: 16, color: '#333' },
  textDark: { color: '#fff' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#222', marginBottom: 4 },
  sub: { fontSize: 13, color: '#666', marginBottom: 8 },
  subDark: { color: '#bbb' },
  total: { fontSize: 16, fontWeight: 'bold', textAlign: 'center', marginTop: 8, color: '#2e7d32' },
  totalReal: { color: '#fb8c00', marginTop: 2 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 10 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#e0e0e0',
    marginRight: 8,
    marginBottom: 6,
  },
  chipDark: { backgroundColor: '#444' },
  chipActive: { backgroundColor: '#2e7d32' },
  chipText: { color: '#333', fontSize: 14 },
  chipTextActive: { color: '#fff', fontWeight: 'bold' },
  monthSelector: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  monthText: { fontSize: 16, fontWeight: 'bold', color: '#222' },
  theme: { alignItems: 'center', marginTop: 4 },
});

export default DashboardScreen;
