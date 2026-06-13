/**
 * Notification Templates - Localized titles and bodies
 * Used by the notification service to provide translations
 */

const templates = {
  BOOKING_CREATED: {
    EN: {
      title: "Booking Created",
      body: "Your ticket for {{landmark}} is secured! Please review for payment."
    },
    AR: {
      title: "تم إنشاء الحجز",
      body: "تم تأمين تذكرتك لـ {{landmark}}! يرجى المراجعة للدفع."
    },
    FR: {
      title: "Réservation créée",
      body: "Votre billet pour {{landmark}} est sécurisé ! Veuillez vérifier pour le paiement."
    }
  },
  BOOKING_CANCELLED: {
    EN: {
      title: "Booking Cancelled",
      body: "Your trip to {{landmark}} has been cancelled."
    },
    AR: {
      title: "تم إلغاء الحجز",
      body: "تم إلغاء رحلتك إلى {{landmark}}."
    },
    FR: {
      title: "Réservation annulée",
      body: "Votre voyage à {{landmark}} a été annulé."
    }
  },
  PAYMENT_SUCCESS: {
    EN: {
      title: "Payment Confirmed!",
      body: "We received your payment of {{amount}} EGP."
    },
    AR: {
      title: "تم تأكيد الدفع!",
      body: "استلمنا دفعتك البالغة {{amount}} جنيه مصري."
    },
    FR: {
      title: "Paiement confirmé !",
      body: "Nous avons reçu votre paiement de {{amount}} EGP."
    }
  },
  ITINERARY_CONFIRMED: {
    EN: {
      title: "Itinerary Confirmed",
      body: "Your itinerary has been confirmed and is ready for your trip."
    },
    AR: {
      title: "تم تأكيد البرنامج",
      body: "تم تأكيد برنامجك السفري وهو جاهز لرحلتك."
    },
    FR: {
      title: "Itinéraire confirmé",
      body: "Votre itinéraire a été confirmé et est prêt pour votre voyage."
    }
  },
  ITINERARY_CANCELLED: {
    EN: {
      title: "Itinerary Cancelled",
      body: "Your itinerary has been cancelled."
    },
    AR: {
      title: "تم إلغاء البرنامج",
      body: "تم إلغاء برنامجك السفري."
    },
    FR: {
      title: "Itinéraire annulé",
      body: "Votre itinéraire a été annulé."
    }
  },
  GUIDE_ASSIGNED: {
    EN: {
      title: "Guide Assigned",
      body: "A guide has been assigned to your trip to {{landmark}}!"
    },
    AR: {
      title: "تم تعيين مرشد",
      body: "تم تعيين مرشد لرحلتك إلى {{landmark}}!"
    },
    FR: {
      title: "Guide assigné",
      body: "Un guide a été assigné à votre voyage à {{landmark}} !"
    }
  },
  GUIDE_APPROVED: {
    EN: {
      title: "Application Approved",
      body: "Congratulations! You are now an official Tour Guide."
    },
    AR: {
      title: "تمت الموافقة",
      body: "تهانينا! أنت الآن مرشد سياحي رسمي."
    },
    FR: {
      title: "Candidature approuvée",
      body: "Félicitations ! Vous êtes maintenant un guide touristique officiel."
    }
  },
  GUIDE_REJECTED: {
    EN: {
      title: "Application Rejected",
      body: "Your guide application was not approved. Please contact support for more information."
    },
    AR: {
      title: "تم الرفض",
      body: "لم تتم الموافقة على طلبك كمرشد. يرجى التواصل مع الدعم للمزيد من المعلومات."
    },
    FR: {
      title: "Candidature rejetée",
      body: "Votre candidature de guide n'a pas été approuvée. Veuillez contacter le support pour plus d'informations."
    }
  },
  NEW_ASSIGNMENT: {
    EN: {
      title: "New Tour Assigned",
      body: "You have been assigned to guide a group at {{landmark}}."
    },
    AR: {
      title: "مهمة جديدة",
      body: "تمت إضافتك كمرشد لمجموعة في {{landmark}}."
    },
    FR: {
      title: "Nouvelle affectation",
      body: "Vous avez été assigné pour guider un groupe à {{landmark}}."
    }
  },
  ASSIGNMENT_CANCELLED: {
    EN: {
      title: "Job Cancelled",
      body: "Your scheduled tour at {{landmark}} has been cancelled."
    },
    AR: {
      title: "تم إلغاء المهمة",
      body: "تم إلغاء برنامجك السياحي في {{landmark}}."
    },
    FR: {
      title: "Mission annulée",
      body: "Votre visite prévue à {{landmark}} a été annulée."
    }
  }
};

/**
 * Get localized notification content
 * @param {string} type - Notification type (e.g., 'BOOKING_CREATED')
 * @param {string} locale - User's locale (EN, AR, FR)
 * @param {object} params - Variables to replace in templates (e.g., { landmark: 'Pyramids' })
 * @returns {{ title: string, body: string }}
 */
const getNotificationContent = (type, locale = 'EN', params = {}) => {
  const template = templates[type];
  if (!template) {
    return { title: type, body: '' };
  }

  const localeTemplate = template[locale] || template['EN'];
  
  // Replace placeholders like {{landmark}} with actual values
  let title = localeTemplate.title;
  let body = localeTemplate.body;
  
  Object.keys(params).forEach(key => {
    const placeholder = `{{${key}}}`;
    title = title.replace(new RegExp(placeholder, 'g'), params[key]);
    body = body.replace(new RegExp(placeholder, 'g'), params[key]);
  });
  
  return { title, body };
};

/**
 * Get all available notification types
 * @returns {string[]}
 */
const getNotificationTypes = () => Object.keys(templates);

module.exports = {
  templates,
  getNotificationContent,
  getNotificationTypes
};