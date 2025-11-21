import React, { useContext } from 'react';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import { AttendanceContext } from '../context/AttendanceContext';
import { ThemeContext } from '../context/ThemeContext';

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
  };

  return (
    <Calendar
      key={theme}
      firstDay={1}
      onDayPress={day => {
        setSelectedDate(day.dateString);
      }}
      markedDates={{
        ...(markedDates || {}),
        [selectedDate]: {
          ...(markedDates?.[selectedDate] || {}),
          selected: true,
          disableTouchEvent: true,
          selectedColor: 'orange'
        }
      }}
      theme={calendarTheme}
    />
  );
};

export default CalendarComponent; 