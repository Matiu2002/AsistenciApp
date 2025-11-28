import Holidays from 'date-holidays';

export const getChileanHolidays = (year: number) => {
  const hd = new Holidays('CL');
  const holidaysList = hd.getHolidays(year);
  
  const holidays: Record<string, { marked: boolean; dotColor?: string; activeOpacity?: number; textColor?: string; name?: string }> = {};

  holidaysList.forEach(h => {
    // Filter out non-public holidays (like bank holidays, e.g., Dec 31)
    if (h.type !== 'public') return;

    // date-holidays returns date as a string "YYYY-MM-DD HH:mm:ss"
    // We can just take the first 10 characters
    let dateStr = h.date.toString().substring(0, 10);

    // Manual override for Indigenous Peoples' Day in 2026
    if (year === 2026 && h.name.includes('Indígenas')) {
       dateStr = '2026-06-20';
    }

    holidays[dateStr] = { marked: false, name: h.name };
  });

  return holidays;
};
