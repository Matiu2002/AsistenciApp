// Funciones utilitarias para la asistencia

export type AttendanceType = 'full' | 'half';

export function getAttendanceLabel(type: AttendanceType): string {
  return type === 'full' ? 'Día completo' : 'Medio día';
}

export const STORAGE_KEY = 'markedDates';

export const convertToMarkedDates = (data: {[key: string]: string}) => {
  const result: {[key: string]: any} = {};
  for (const key in data) {
    result[key] = {
      marked: true,
      dotColor: data[key] === 'completo' ? 'blue' : data[key] === 'medio' ? 'red' : undefined,
    };
  }
  return result;
};

export const convertToStorageFormat = (data: {[key: string]: any}) => {
  const result: {[key: string]: string} = {};
  for (const key in data) {
    if (data[key]?.dotColor === 'blue') result[key] = 'completo';
    else if (data[key]?.dotColor === 'red') result[key] = 'medio';
  }
  return result;
};

export const getDefaultMonth = () => {
  const today = new Date();
  const currentDay = today.getDate();
  if (currentDay <= 5) {
    const previousMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const month = String(previousMonth.getMonth() + 1).padStart(2, '0');
    const year = previousMonth.getFullYear();
    return `${year}-${month}`;
  } else {
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const year = today.getFullYear();
    return `${year}-${month}`;
  }
}; 