  const fs = require('fs');

const keysToAdd = {
  en: {
    when_start: 'When does your trip start?',
    booking_processing: 'Reserving your trip and scheduling stops... Please wait.',
    pick_start_hint: 'Pick your start date and we will automatically schedule all your stops.',
    start_date: 'Start Date',
    start_time: 'Preferred Start Time',
    confirm_and_proceed: 'Confirm & Proceed to Checkout',
    error_booking: 'Could not complete booking. Please try again.',
    login_to_book: 'Please log in or create an account to book this itinerary.',
    morning: 'Morning (9:00 AM)',
    midday: 'Midday (12:00 PM)',
    afternoon: 'Afternoon (2:00 PM)',
    evening: 'Evening (5:00 PM)',
    pick_a_date: 'Pick a date...',
    book_this_trip: 'Book This Trip'
  },
  ar: {
    when_start: 'متى تبدأ رحلتك؟',
    booking_processing: 'جاري حجز رحلتك وجدولة المحطات... يرجى الانتظار.',
    pick_start_hint: 'اختر تاريخ البدء وسنقوم بجدولة جميع محطاتك تلقائياً.',
    start_date: 'تاريخ البدء',
    start_time: 'وقت البدء المفضل',
    confirm_and_proceed: 'تأكيد والمتابعة للدفع',
    error_booking: 'تعذر إتمام الحجز. يرجى المحاولة مرة أخرى.',
    login_to_book: 'يرجى تسجيل الدخول أو إنشاء حساب لحجز هذه الرحلة.',
    morning: 'الصباح (٩:٠٠ ص)',
    midday: 'الظهيرة (١٢:٠٠ م)',
    afternoon: 'بعد الظهر (٢:٠٠ م)',
    evening: 'المساء (٥:٠٠ م)',
    pick_a_date: 'اختر تاريخاً...',
    book_this_trip: 'احجز هذه الرحلة'
  },
  fr: {
    when_start: 'Quand commence votre voyage?',
    booking_processing: 'Réservation de votre voyage en cours... Veuillez patienter.',
    pick_start_hint: 'Choisissez une date de départ et nous planifierons automatiquement tous vos arrêts.',
    start_date: 'Date de Départ',
    start_time: 'Heure de Départ Préférée',
    confirm_and_proceed: 'Confirmer et Passer au Paiement',
    error_booking: 'Impossible de finaliser la réservation. Veuillez réessayer.',
    login_to_book: 'Veuillez vous connecter pour réserver cet itinéraire.',
    morning: 'Matin (9h00)',
    midday: 'Midi (12h00)',
    afternoon: 'Après-midi (14h00)',
    evening: 'Soir (17h00)',
    pick_a_date: 'Choisir une date...',
    book_this_trip: 'Réserver ce Voyage'
  }
};

['en', 'ar', 'fr'].forEach(lang => {
  const filePath = `messages/${lang}.json`;
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  
  if (!data.Itineraries) data.Itineraries = {};
  if (!data.Itineraries.Detail) data.Itineraries.Detail = {};
  
  Object.assign(data.Itineraries.Detail, keysToAdd[lang]);
  
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
});
console.log('Translations successfully merged.');
