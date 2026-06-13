/**
 * Auto-schedules itinerary items by sequentially assigning dates and times.
 * 
 * @param {Array} items - The array of itinerary stops/items.
 * @param {String} startDateStr - The starting date in YYYY-MM-DD format.
 * @param {String} startTimeStr - The starting time in HH:MM format (24hr).
 * @returns {Array} - The modified array of items with date and time properties.
 */
export function autoScheduleItinerary(items, startDateStr, startTimeStr) {
  if (!items || items.length === 0) return items;

  let currentDate = new Date(startDateStr);
  let [currentHour, currentMin] = startTimeStr.split(":").map(Number);
  
  const scheduledItems = items.map(item => {
    // Format current date and time
    // Avoid timezone shift issues by strictly using the Date object parts
    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, "0");
    const day = String(currentDate.getDate()).padStart(2, "0");
    const date = `${year}-${month}-${day}T00:00:00.000Z`; // Keep ISO format for consistency if backend expects it
    
    // Format time to HH:MM (24-hour)
    const timeString = `${String(currentHour).padStart(2, "0")}:${String(currentMin).padStart(2, "0")}`;

    // Create the scheduled item
    const scheduledItem = {
      ...item,
      date,
      time: timeString
    };

    // Calculate next start time for the next item
    const duration = item.durationMinutes || 120; // default 2 hours
    const gap = 60; // 1 hour travel gap
    const totalMinutesToAdd = duration + gap;

    let newMin = currentMin + totalMinutesToAdd;
    let newHour = currentHour + Math.floor(newMin / 60);
    newMin = newMin % 60;

    // If the next stop would start at or after 18:00 (6:00 PM), push it to 09:00 AM next day
    if (newHour >= 18) {
      currentDate.setDate(currentDate.getDate() + 1);
      currentHour = 9;
      currentMin = 0;
    } else {
      currentHour = newHour;
      currentMin = newMin;
    }

    return scheduledItem;
  });

  return scheduledItems;
}
