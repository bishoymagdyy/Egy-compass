export function generateTimeSlots(landmark) {
  const defaultSlots = ["09:00 AM", "11:00 AM", "01:00 PM", "03:00 PM"];
  if (!landmark?.openingHours || !landmark?.defaultDurationMinutes) return defaultSlots;

  const openingStr = landmark.openingHours.toLowerCase();
  const duration = landmark.defaultDurationMinutes;

  if (openingStr.includes("24 hours")) {
    const slots = [];
    const interval = Math.max(1, Math.floor(duration / 60));
    for (let i = 8; i < 20; i += interval) { // Generate from 8am to 8pm
      const hour = i % 12 === 0 ? 12 : i % 12;
      const ampm = i < 12 ? "AM" : "PM";
      slots.push(`${hour.toString().padStart(2, '0')}:00 ${ampm}`);
    }
    return slots;
  }

  const timeRegex = /(\d{1,2}):(\d{2})\s*(am|pm)?/ig;
  const matches = [...landmark.openingHours.matchAll(timeRegex)];
  
  if (matches.length >= 2) {
    const parseMin = (match) => {
      let h = parseInt(match[1], 10);
      const m = parseInt(match[2], 10);
      const ampm = match[3] ? match[3].toUpperCase() : null;
      if (ampm === "PM" && h !== 12) h += 12;
      if (ampm === "AM" && h === 12) h = 0;
      return h * 60 + m;
    };

    const startMin = parseMin(matches[0]);
    let endMin = parseMin(matches[1]);
    
    // If endMin is less than startMin, it might cross midnight (e.g. 9 PM to 2 AM)
    if (endMin < startMin) endMin += 24 * 60;

    if (duration <= 0) return defaultSlots;

    const slots = [];
    let currentMin = startMin;
    
    while (currentMin + duration <= endMin) {
      let h = Math.floor(currentMin / 60) % 24;
      let m = currentMin % 60;
      const ampm = h >= 12 ? "PM" : "AM";
      const displayH = h % 12 === 0 ? 12 : h % 12;
      slots.push(`${displayH.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')} ${ampm}`);
      currentMin += duration;
    }
    return slots.length > 0 ? slots : defaultSlots;
  }
  
  return defaultSlots;
}
