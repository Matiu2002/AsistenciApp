import React, { useContext, useMemo } from 'react';
import { View, Text } from 'react-native';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import { AttendanceContext } from '../context/AttendanceContext';
import { ThemeContext } from '../context/ThemeContext';
import { getChileanHolidays } from '../utils/holidays';


LocaleConfig.locales['es'] = {
  monthNames: [
    'Enero',
    'Febrero',
    'Marzo',
    'Abril',
    'Mayo',
    'Junio',
    'Julio',
    'Agosto',
    'Septiembre',
    'Octubre',
    'Noviembre',
    'Diciembre'
  ],
  monthNamesShort: ['Ene.', 'Feb.', 'Mar.', 'Abr.', 'May.', 'Jun.', 'Jul.', 'Ago.', 'Sep.', 'Oct.', 'Nov.', 'Dic.'],
  dayNames: ['Domingo', 'Lunes', 'Martes', 'Miercoles', 'Jueves', 'Viernes', 'Sabado'],
  dayNamesShort: ['Dom.', 'Lun.', 'Mar.', 'Mie.', 'Jue.', 'Vie.', 'Sab.'],
  today: "Hoy"
};

LocaleConfig.defaultLocale = 'es';

const CalendarComponent = () => {
  const { markedDates, selectedDate, setSelectedDate } = useContext(AttendanceContext);
  const { theme } = useContext(ThemeContext);
  const [currentMonth, setCurrentMonth] = React.useState(new Date().toISOString().substring(0, 7));

  // Initialize with current year holidays +/- 1 year
  const [holidays, setHolidays] = React.useState(() => {
    const currentYear = new Date().getFullYear();
    return {
      ...getChileanHolidays(currentYear - 1),
      ...getChileanHolidays(currentYear),
      ...getChileanHolidays(currentYear + 1),
    };
  });

  // Track loaded years to avoid re-fetching
  const [loadedYears, setLoadedYears] = React.useState(() => {
    const currentYear = new Date().getFullYear();
    return [currentYear - 1, currentYear, currentYear + 1];
  });

  const finalMarkedDates = useMemo(() => {
    const combined: any = { ...holidays };
    
    // Adjust holiday colors based on current month
    Object.keys(combined).forEach(date => {
      const isCurrentMonth = date.substring(0, 7) === currentMonth;
      const color = isCurrentMonth ? '#FF0000' : '#8B0000';
      
      combined[date] = { 
        ...combined[date], 
        customStyles: {
          text: {
            color: color,
            fontWeight: 'bold'
          }
        }
      };
    });

    if (markedDates) {
      Object.keys(markedDates).forEach(date => {
        const existing = combined[date] || {};
        combined[date] = {
          ...existing,
          ...markedDates[date],
          customStyles: existing.customStyles // Preserve holiday styles if any
        };
      });
    }

    if (selectedDate) {
      const existing = combined[selectedDate] || {};
      const existingCustomStyles = existing.customStyles || {};
      
      combined[selectedDate] = {
        ...existing,
        selected: true,
        disableTouchEvent: true,
        customStyles: {
          ...existingCustomStyles,
          container: {
            ...(existingCustomStyles.container || {}),
            backgroundColor: 'orange',
            borderRadius: 20
          },
          text: {
            ...(existingCustomStyles.text || {}),
            color: 'white'
          }
        }
      };
    }
    return combined;
  }, [markedDates, selectedDate, holidays, currentMonth]);

  const calendarTheme = theme === 'dark' ? {
    backgroundColor: '#222',
    calendarBackground: '#222',
    textSectionTitleColor: '#fff',
    dayTextColor: '#fff',
    monthTextColor: '#fff',
    todayTextColor: '#ff9800',
    selectedDayBackgroundColor: '#ff9800',
    selectedDayTextColor: '#fff',
    arrowColor: '#fff',
    disabledArrowColor: '#555',
    dotColor: '#fff',
    selectedDotColor: '#222',
    textDisabledColor: '#555',
    'stylesheet.calendar.header': {
      week: {
        marginTop: 7,
        flexDirection: 'row',
        justifyContent: 'space-between',
        color: '#fff',
      }
    }
  } : {
    backgroundColor: '#fff',
    calendarBackground: '#fff',
    textSectionTitleColor: '#222',
    dayTextColor: '#222',
    monthTextColor: '#222',
    todayTextColor: '#ff9800',
    selectedDayBackgroundColor: '#ff9800',
    selectedDayTextColor: '#fff',
    arrowColor: '#222',
    disabledArrowColor: '#ccc',
    dotColor: '#222',
    selectedDotColor: '#fff',
    textDisabledColor: '#d9e1e8',
  };

  return (
    <View>
      <Calendar
        key={theme}
        firstDay={1}
        onDayPress={day => {
          setSelectedDate(day.dateString);
        }}
        onMonthChange={(month) => {
          setCurrentMonth(month.dateString.substring(0, 7));
          const year = month.year;
          if (!loadedYears.includes(year)) {
            const newHolidays = getChileanHolidays(year);
            setHolidays(prev => ({ ...prev, ...newHolidays }));
            setLoadedYears(prev => [...prev, year]);
          }
        }}
        markingType={'custom'}
        markedDates={finalMarkedDates}
        theme={calendarTheme}
      />
      {selectedDate && holidays[selectedDate] && (
        <Text style={{ 
          textAlign: 'center', 
          marginTop: 10, 
          color: theme === 'dark' ? '#fff' : '#222',
          fontSize: 16,
          fontWeight: '500'
        }}>
          {holidays[selectedDate].name}
        </Text>
      )}
    </View>
  );
};

export default CalendarComponent; 