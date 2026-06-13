const errorTranslations = {
  ar: {
    // Auth & Users
    'ERR_EMAIL_TAKEN': 'هذا البريد الإلكتروني مستخدم بالفعل.',
    'ERR_INVALID_GOOGLE_LINK': 'حساب جوجل هذا مرتبط بمستخدم آخر.',
    'ERR_INCORRECT_CREDENTIALS': 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
    'ERR_ACCOUNT_DEACTIVATED': 'تم إلغاء تنشيط حسابك.',
    'ERR_ACCOUNT_SUSPENDED': 'تم تعليق حسابك من قبل الإدارة.',
    'ERR_INVALID_REFRESH_TOKEN': 'انتهت صلاحية جلستك. يرجى تسجيل الدخول مرة أخرى.',
    'ERR_INVALID_VERIFICATION_TOKEN': 'رابط التحقق هذا غير صالح أو منتهي الصلاحية.',
    'ERR_INVALID_RESET_TOKEN': 'رابط إعادة تعيين كلمة المرور هذا غير صالح أو منتهي الصلاحية.',
    'ERR_USER_NOT_FOUND': 'لم نتمكن من العثور على حساب مرتبط بهذا البريد الإلكتروني.',
    'ERR_NO_REFRESH_TOKEN': 'لم يتم تقديم رمز تحديث الجلسة.',
    'ERR_UNAUTHORIZED': 'غير مصرح لك بالقيام بهذا الإجراء.',
    'ERR_EMAIL_NOT_VERIFIED': 'البريد الإلكتروني غير مفعل. تم إرسال رابط تفعيل جديد إلى صندوق الوارد الخاص بك.',
    'ERR_EMAIL_ALREADY_VERIFIED': 'تم التحقق من هذا البريد الإلكتروني بالفعل.',
    
    // Generic
    'INTERNAL_SERVER_ERROR': 'حدث خطأ داخلي في الخادم.',
    'BAD_REQUEST': 'طلب غير صالح.',
    'VALIDATION_ERROR': 'خطأ في التحقق من صحة البيانات.',
    'INVALID_ID': 'معرف غير صالح: {{value}}',
    'DUPLICATE_RESOURCE': 'قيمة مكررة للحقل: {{field}}',
    
    // Add more codes here as we refactor
  },
  fr: {
    // Auth & Users
    'ERR_EMAIL_TAKEN': 'Cet e-mail est déjà utilisé.',
    'ERR_INVALID_GOOGLE_LINK': 'Ce compte Google est lié à un autre utilisateur.',
    'ERR_INCORRECT_CREDENTIALS': 'L\'e-mail ou le mot de passe que vous avez saisi est incorrect.',
    'ERR_ACCOUNT_DEACTIVATED': 'Votre compte a été désactivé.',
    'ERR_ACCOUNT_SUSPENDED': 'Votre compte a été suspendu par un administrateur.',
    'ERR_INVALID_REFRESH_TOKEN': 'Votre session a expiré. Veuillez vous reconnecter.',
    'ERR_INVALID_VERIFICATION_TOKEN': 'Ce lien de vérification est invalide ou a expiré.',
    'ERR_INVALID_RESET_TOKEN': 'Ce lien de réinitialisation de mot de passe est invalide ou a expiré.',
    'ERR_USER_NOT_FOUND': 'Nous n\'avons pas pu trouver de compte associé à cet e-mail.',
    'ERR_NO_REFRESH_TOKEN': 'Aucun jeton de rafraîchissement n\'a été fourni.',
    'ERR_UNAUTHORIZED': 'Non autorisé.',
    'ERR_EMAIL_NOT_VERIFIED': 'Votre e-mail n\'est pas vérifié. Un nouveau lien de vérification a été envoyé à votre adresse.',
    'ERR_EMAIL_ALREADY_VERIFIED': 'Cet e-mail est déjà vérifié.',
    
    // Generic
    'INTERNAL_SERVER_ERROR': 'Erreur interne du serveur.',
    'BAD_REQUEST': 'Mauvaise requête.',
    'VALIDATION_ERROR': 'Erreur de validation.',
    'INVALID_ID': 'Identifiant invalide : {{value}}',
    'DUPLICATE_RESOURCE': 'Valeur en double pour le champ : {{field}}',
  }
};

const interpolate = (str, params) => {
  if (!params || typeof params !== 'object') return str;
  return str.replace(/\{\{([^{}]*)\}\}/g, (match, key) => {
    return typeof params[key] !== 'undefined' ? params[key] : match;
  });
};

const translateError = ({ code, message, params }, locale) => {
  if (!locale || locale === 'en') {
    // English is default message, just interpolate if it has {{}} template strings,
    // though usually English message will be regular template string `... ${var}`.
    // We can still interpolate it if needed.
    return interpolate(message, params);
  }
  
  if (code && errorTranslations[locale] && errorTranslations[locale][code]) {
    const template = errorTranslations[locale][code];
    return interpolate(template, params);
  }

  // Fallback to exactly matching the message if we haven't refactored it yet
  if (errorTranslations[locale] && errorTranslations[locale][message]) {
    return errorTranslations[locale][message];
  }
  
  return interpolate(message, params);
};

module.exports = { translateError, errorTranslations };
