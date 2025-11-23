import React, { useContext, useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Linking, Alert } from 'react-native';
import { AttendanceContext } from '../context/AttendanceContext';
import { ThemeContext } from '../context/ThemeContext';
import Ionicons from '@expo/vector-icons/Ionicons';

const EmailScreen = () => {
  const { markedDates } = useContext(AttendanceContext);
  const { theme } = useContext(ThemeContext);
  const isDark = theme === 'dark';

  const [currentDate, setCurrentDate] = useState(new Date());

  const styles = getStyles(isDark);

  const monthYear = useMemo(() => {
    return currentDate.toLocaleString('es-ES', { month: 'long', year: 'numeric' });
  }, [currentDate]);

  const stats = useMemo(() => {
    let fullDays = 0;
    let halfDays = 0;
    const fullDatesList: string[] = [];
    const halfDatesList: string[] = [];
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth() + 1; // 0-indexed

    Object.keys(markedDates).forEach(dateStr => {
      const [dYear, dMonth] = dateStr.split('-').map(Number);
      if (dYear === year && dMonth === month) {
        const dayData = markedDates[dateStr];
        const day = dateStr.split('-')[2];
        if (dayData.dotColor === 'blue') {
          fullDays++;
          fullDatesList.push(day);
        }
        if (dayData.dotColor === 'red') {
          halfDays++;
          halfDatesList.push(day);
        }
      }
    });

    return { 
      fullDays, 
      halfDays, 
      fullDatesList: fullDatesList.sort((a, b) => Number(a) - Number(b)), 
      halfDatesList: halfDatesList.sort((a, b) => Number(a) - Number(b)) 
    };
  }, [markedDates, currentDate]);

  const changeMonth = (increment: number) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + increment);
    setCurrentDate(newDate);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Buenos días';
    if (hour < 20) return 'Buenas tardes';
    return 'Buenas noches';
  };

  const generateEmail = () => {
    const subject = `Resumen de Asistencia - ${monthYear}`;
    const greeting = getGreeting();
    const fullDaysStr = stats.fullDatesList.length > 0 ? stats.fullDatesList.join(', ') : 'Ninguno';
    const halfDaysStr = stats.halfDatesList.length > 0 ? stats.halfDatesList.join(', ') : 'Ninguno';

    const body = `${greeting},

Aquí está el resumen de los días trabajados para ${monthYear}:

- Días completos trabajados (${stats.fullDays}): ${fullDaysStr}
- Medios días trabajados (${stats.halfDays}): ${halfDaysStr}

Saludos.`;

    const mailtoUrl = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    Linking.openURL(mailtoUrl).catch(err => {
      console.error('Error al abrir cliente de correo', err);
      Alert.alert('Error', 'No se pudo abrir la aplicación de correo.');
    });
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => changeMonth(-1)} style={styles.arrowButton}>
          <Ionicons name="chevron-back" size={24} color={isDark ? '#fff' : '#333'} />
        </TouchableOpacity>
        <Text style={styles.monthTitle}>{monthYear.charAt(0).toUpperCase() + monthYear.slice(1)}</Text>
        <TouchableOpacity onPress={() => changeMonth(1)} style={styles.arrowButton}>
          <Ionicons name="chevron-forward" size={24} color={isDark ? '#fff' : '#333'} />
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Resumen Mensual</Text>
        
        <View style={styles.statRow}>
          <View style={[styles.dot, { backgroundColor: 'blue' }]} />
          <Text style={styles.statLabel}>Días Completos:</Text>
          <Text style={styles.statValue}>{stats.fullDays}</Text>
        </View>

        <View style={styles.statRow}>
          <View style={[styles.dot, { backgroundColor: 'red' }]} />
          <Text style={styles.statLabel}>Medios Días:</Text>
          <Text style={styles.statValue}>{stats.halfDays}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.statRow}>
          <Text style={[styles.statLabel, { fontWeight: 'bold' }]}>Total Asistencias:</Text>
          <Text style={[styles.statValue, { fontWeight: 'bold' }]}>{stats.fullDays + stats.halfDays}</Text>
        </View>
      </View>

      <View style={styles.previewContainer}>
        <Text style={styles.previewTitle}>Vista previa del mensaje:</Text>
        <View style={styles.previewBox}>
          <Text style={styles.previewText}>
            {getGreeting()}, {"\n\n"}
            Aquí está el resumen de los días trabajados para {monthYear}:{"\n\n"}
            - Días completos ({stats.fullDays}): {stats.fullDatesList.join(', ') || 'Ninguno'}{"\n"}
            - Medios días ({stats.halfDays}): {stats.halfDatesList.join(', ') || 'Ninguno'}
          </Text>
        </View>
      </View>

      <TouchableOpacity style={styles.emailButton} onPress={generateEmail}>
        <Ionicons name="mail" size={24} color="#fff" style={{ marginRight: 10 }} />
        <Text style={styles.emailButtonText}>Enviar por Correo</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const getStyles = (isDark: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: isDark ? '#121212' : '#f5f5f5',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    backgroundColor: isDark ? '#1e1e1e' : '#fff',
    padding: 15,
    borderRadius: 10,
    elevation: 2,
  },
  arrowButton: {
    padding: 5,
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: isDark ? '#fff' : '#333',
  },
  card: {
    backgroundColor: isDark ? '#1e1e1e' : '#fff',
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: isDark ? '#fff' : '#333',
    textAlign: 'center',
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  statLabel: {
    flex: 1,
    fontSize: 16,
    color: isDark ? '#ccc' : '#555',
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: isDark ? '#fff' : '#333',
  },
  divider: {
    height: 1,
    backgroundColor: isDark ? '#333' : '#eee',
    marginVertical: 10,
  },
  previewContainer: {
    marginBottom: 20,
  },
  previewTitle: {
    fontSize: 16,
    marginBottom: 10,
    color: isDark ? '#ccc' : '#555',
  },
  previewBox: {
    backgroundColor: isDark ? '#2c2c2c' : '#e0e0e0',
    padding: 15,
    borderRadius: 8,
  },
  previewText: {
    color: isDark ? '#ddd' : '#333',
    fontStyle: 'italic',
    lineHeight: 22,
  },
  emailButton: {
    backgroundColor: '#2196F3',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 15,
    borderRadius: 10,
    elevation: 3,
    marginBottom: 30,
  },
  emailButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default EmailScreen;
