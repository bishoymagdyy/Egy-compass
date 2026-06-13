/**
 * Centralized Email HTML Templates for Notifications
 */

const emailWrapper = (content, dir = 'ltr') => `
<!DOCTYPE html>
<html lang="en" dir="${dir}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #fafaf8; margin: 0; padding: 0; color: #1c1b18; -webkit-font-smoothing: antialiased; }
    .container { max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px -5px rgba(154, 110, 0, 0.08), 0 8px 10px -6px rgba(154, 110, 0, 0.04); border: 1px solid rgba(154, 110, 0, 0.15); }
    .header { background-color: #ffffff; padding: 40px; text-align: center; position: relative; border-bottom: 1px solid #edebe6; }
    .header::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 4px; background: linear-gradient(90deg, #dab665, #9a6e00, #dab665); }
    .header h1 { color: #1c1b18; margin: 0; font-size: 28px; font-weight: 800; letter-spacing: 1px; font-family: 'Playfair Display', serif; }
    .header h1 span { color: #9a6e00; }
    .content { padding: 48px 40px; font-size: 16px; line-height: 1.7; }
    h2 { color: #9a6e00; font-size: 24px; font-weight: 700; margin-top: 0; margin-bottom: 24px; font-family: 'Playfair Display', serif; }
    .footer { background-color: #fafaf8; padding: 32px 40px; text-align: center; font-size: 14px; color: #635f56; border-top: 1px solid #edebe6; }
    .btn { display: inline-block; background-color: #9a6e00; color: #ffffff !important; padding: 16px 32px; border-radius: 12px; text-decoration: none; font-weight: 700; margin-top: 32px; text-align: center; transition: all 0.2s; box-shadow: 0 4px 6px -1px rgba(154, 110, 0, 0.2); }
    .btn:hover { background-color: #dab665; }
    .highlight { color: #9a6e00; font-weight: 600; }
    .ticket-box { background-color: #fafaf8; border: 1px solid #edebe6; border-radius: 12px; padding: 24px; margin: 32px 0; }
    .ticket-row { display: flex; justify-content: space-between; border-bottom: 1px dashed #c4c1b9; padding-bottom: 16px; margin-bottom: 16px; }
    .ticket-row:last-child { border-bottom: none; padding-bottom: 0; margin-bottom: 0; }
    .ticket-label { color: #635f56; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600; }
    .ticket-value { font-weight: 700; color: #1c1b18; font-size: 15px; }
    .divider { height: 1px; background-color: #edebe6; margin: 32px 0; }
    @media (max-width: 600px) { .container { margin: 20px; border-radius: 12px; } .content { padding: 32px 24px; } .header { padding: 32px 24px; } .ticket-row { flex-direction: column; gap: 4px; } }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Egy<span>Compass</span></h1>
    </div>
    <div class="content" style="direction: ${dir}; text-align: ${dir === 'rtl' ? 'right' : 'left'}">
      ${content}
    </div>
    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} Egy-Compass. All rights reserved.</p>
      <p>Discover the Wonders of Egypt</p>
    </div>
  </div>
</body>
</html>
`;

const templates = {
  BOOKING_CONFIRMED: {
    EN: {
      subject: (landmark) => `Ticket Confirmed: ${landmark} - Egy-Compass`,
      html: (userName, landmarkName, date, time) => emailWrapper(`
        <h2>Your Ticket is Ready! 🏛️</h2>
        <p>Hi <strong>${userName}</strong>,</p>
        <p>Your payment was successful and your booking for <span class="highlight">${landmarkName}</span> is fully confirmed.</p>
        
        <div class="ticket-box">
          <div style="display: flex; justify-content: space-between; border-bottom: 1px dashed #c4c1b9; padding-bottom: 16px; margin-bottom: 16px;">
            <div>
              <div class="ticket-label">Destination</div>
              <div class="ticket-value">${landmarkName}</div>
            </div>
          </div>
          <div style="display: flex; justify-content: space-between; border-bottom: 1px dashed #c4c1b9; padding-bottom: 16px; margin-bottom: 16px;">
            <div>
              <div class="ticket-label">Date</div>
              <div class="ticket-value">${new Date(date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
            </div>
            <div style="text-align: right;">
              <div class="ticket-label">Time</div>
              <div class="ticket-value">${time}</div>
            </div>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <div>
              <div class="ticket-label">Guest</div>
              <div class="ticket-value">${userName}</div>
            </div>
            <div style="text-align: right;">
              <div class="ticket-label">Status</div>
              <div class="ticket-value" style="color: #10b981;">PAID</div>
            </div>
          </div>
        </div>

        <p>Please present this confirmation or your digital ticket from your dashboard when you arrive.</p>
        <div style="text-align: center;">
          <a href="#" class="btn" style="color: #ffffff !important;">View in Dashboard</a>
        </div>
      `, 'ltr')
    },
    AR: {
      subject: (landmark) => `تأكيد التذكرة: ${landmark} - إيجي بوصلة`,
      html: (userName, landmarkName, date, time) => emailWrapper(`
        <h2>تذكرتك جاهزة! 🏛️</h2>
        <p>مرحباً <strong>${userName}</strong>،</p>
        <p>تمت عملية الدفع بنجاح وتم تأكيد حجزك لـ <span class="highlight">${landmarkName}</span> بالكامل.</p>
        
        <div class="ticket-box">
          <div style="display: flex; justify-content: space-between; border-bottom: 1px dashed #c4c1b9; padding-bottom: 16px; margin-bottom: 16px;">
            <div>
              <div class="ticket-label">الوجهة</div>
              <div class="ticket-value">${landmarkName}</div>
            </div>
          </div>
          <div style="display: flex; justify-content: space-between; border-bottom: 1px dashed #c4c1b9; padding-bottom: 16px; margin-bottom: 16px;">
            <div>
              <div class="ticket-label">التاريخ</div>
              <div class="ticket-value">${new Date(date).toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
            </div>
            <div style="text-align: left;">
              <div class="ticket-label">الوقت</div>
              <div class="ticket-value">${time}</div>
            </div>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <div>
              <div class="ticket-label">الضيف</div>
              <div class="ticket-value">${userName}</div>
            </div>
            <div style="text-align: left;">
              <div class="ticket-label">الحالة</div>
              <div class="ticket-value" style="color: #10b981;">مدفوعة</div>
            </div>
          </div>
        </div>

        <p>يرجى إبراز هذا التأكيد أو تذكرتك الرقمية من لوحة التحكم الخاصة بك عند وصولك.</p>
        <div style="text-align: center;">
          <a href="#" class="btn" style="color: #ffffff !important;">عرض في لوحة التحكم</a>
        </div>
      `, 'rtl')
    },
    FR: {
      subject: (landmark) => `Billet confirmé : ${landmark} - Egy-Compass`,
      html: (userName, landmarkName, date, time) => emailWrapper(`
        <h2>Votre Billet est Prêt ! 🏛️</h2>
        <p>Bonjour <strong>${userName}</strong>,</p>
        <p>Votre paiement a réussi et votre réservation pour <span class="highlight">${landmarkName}</span> est entièrement confirmée.</p>
        
        <div class="ticket-box">
          <div style="display: flex; justify-content: space-between; border-bottom: 1px dashed #c4c1b9; padding-bottom: 16px; margin-bottom: 16px;">
            <div>
              <div class="ticket-label">Destination</div>
              <div class="ticket-value">${landmarkName}</div>
            </div>
          </div>
          <div style="display: flex; justify-content: space-between; border-bottom: 1px dashed #c4c1b9; padding-bottom: 16px; margin-bottom: 16px;">
            <div>
              <div class="ticket-label">Date</div>
              <div class="ticket-value">${new Date(date).toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
            </div>
            <div style="text-align: right;">
              <div class="ticket-label">Heure</div>
              <div class="ticket-value">${time}</div>
            </div>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <div>
              <div class="ticket-label">Invité</div>
              <div class="ticket-value">${userName}</div>
            </div>
            <div style="text-align: right;">
              <div class="ticket-label">Statut</div>
              <div class="ticket-value" style="color: #10b981;">PAYÉ</div>
            </div>
          </div>
        </div>

        <p>Veuillez présenter cette confirmation ou votre billet numérique de votre tableau de bord à votre arrivée.</p>
        <div style="text-align: center;">
          <a href="#" class="btn" style="color: #ffffff !important;">Voir le Tableau de Bord</a>
        </div>
      `, 'ltr')
    }
  },
  PAYMENT_SUCCESS: {
    EN: {
      subject: () => 'Payment Receipt - Egy-Compass',
      html: (userName, amount, referenceType) => emailWrapper(`
        <h2>Payment Successful! ✨</h2>
        <p>Hi <strong>${userName}</strong>,</p>
        <p>We've successfully processed your payment of <span class="highlight">${amount} EGP</span>.</p>
        <p>Your ${referenceType === 'Itinerary' ? 'custom trip itinerary' : 'tour booking'} is now fully confirmed.</p>
        <div class="divider"></div>
        <p style="color: #64748b; font-size: 14px;">If you have any questions, feel free to contact our support team.</p>
      `, 'ltr')
    },
    AR: {
      subject: () => 'إيصال الدفع - إيجي بوصلة',
      html: (userName, amount, referenceType) => emailWrapper(`
        <h2>عملية الدفع ناجحة! ✨</h2>
        <p>مرحباً <strong>${userName}</strong>،</p>
        <p>لقد قمنا بمعالجة دفعتك البالغة <span class="highlight">${amount} جنيه مصري</span> بنجاح.</p>
        <p>تم الآن تأكيد ${referenceType === 'Itinerary' ? 'برنامج رحلتك المخصص' : 'حجز جولتك'} بالكامل.</p>
        <div class="divider"></div>
        <p style="color: #64748b; font-size: 14px;">إذا كان لديك أي أسئلة، فلا تتردد في الاتصال بفريق الدعم لدينا.</p>
      `, 'rtl')
    },
    FR: {
      subject: () => 'Reçu de paiement - Egy-Compass',
      html: (userName, amount, referenceType) => emailWrapper(`
        <h2>Paiement Réussi ! ✨</h2>
        <p>Bonjour <strong>${userName}</strong>,</p>
        <p>Nous avons traité avec succès votre paiement de <span class="highlight">${amount} EGP</span>.</p>
        <p>Votre ${referenceType === 'Itinerary' ? 'itinéraire de voyage personnalisé' : 'réservation de visite'} est maintenant entièrement confirmé.</p>
        <div class="divider"></div>
        <p style="color: #64748b; font-size: 14px;">Si vous avez des questions, n'hésitez pas à contacter notre équipe d'assistance.</p>
      `, 'ltr')
    }
  },
  GUIDE_APPROVED: {
    EN: {
      subject: () => 'Welcome to the Team! - Egy-Compass',
      html: (userName) => emailWrapper(`
        <h2>Welcome to the Team! 🎉</h2>
        <p>Hi <strong>${userName}</strong>,</p>
        <p>Congratulations! Your application to become a Tour Guide has been <span class="highlight" style="color: #10b981;">approved</span>.</p>
        <p>We're thrilled to have you join our platform to share the wonders of Egypt with tourists from around the world.</p>
        <div style="text-align: center;">
          <a href="#" class="btn" style="color: #ffffff !important;">Go to Dashboard</a>
        </div>
      `, 'ltr')
    },
    AR: {
      subject: () => 'مرحباً بك في الفريق! - إيجي بوصلة',
      html: (userName) => emailWrapper(`
        <h2>مرحباً بك في الفريق! 🎉</h2>
        <p>مرحباً <strong>${userName}</strong>،</p>
        <p>تهانينا! تمت <span class="highlight" style="color: #10b981;">الموافقة</span> على طلبك لتصبح مرشداً سياحياً.</p>
        <p>نحن سعداء بانضمامك إلى منصتنا لمشاركة عجائب مصر مع السياح من جميع أنحاء العالم.</p>
        <div style="text-align: center;">
          <a href="#" class="btn" style="color: #ffffff !important;">الذهاب للوحة التحكم</a>
        </div>
      `, 'rtl')
    },
    FR: {
      subject: () => 'Bienvenue dans l\'équipe ! - Egy-Compass',
      html: (userName) => emailWrapper(`
        <h2>Bienvenue dans l'équipe ! 🎉</h2>
        <p>Bonjour <strong>${userName}</strong>,</p>
        <p>Félicitations ! Votre candidature pour devenir guide touristique a été <span class="highlight" style="color: #10b981;">approuvée</span>.</p>
        <p>Nous sommes ravis de vous compter parmi nous pour partager les merveilles de l'Égypte avec des touristes du monde entier.</p>
        <div style="text-align: center;">
          <a href="#" class="btn" style="color: #ffffff !important;">Aller au tableau de bord</a>
        </div>
      `, 'ltr')
    }
  },
  AUTH_VERIFY: {
    EN: {
      subject: () => 'Verify your email - Egy-Compass',
      html: (userName, verificationUrl) => emailWrapper(`
        <h2>Welcome to Egy-Compass! 🌍</h2>
        <p>Hi <strong>${userName}</strong>,</p>
        <p>Thank you for registering with us. To complete your account setup and unlock all features, please verify your email address.</p>
        <div style="text-align: center; margin: 40px 0;">
          <a href="${verificationUrl}" class="btn" style="color: #ffffff !important;">Verify Email Address</a>
        </div>
        <p style="color: #64748b; font-size: 14px;">This link will expire in 24 hours. If you didn't create an account, you can safely ignore this email.</p>
      `, 'ltr')
    }
  },
  AUTH_RESET: {
    EN: {
      subject: () => 'Password Reset Request - Egy-Compass',
      html: (userName, resetUrl) => emailWrapper(`
        <h2>Password Reset 🔒</h2>
        <p>Hi <strong>${userName}</strong>,</p>
        <p>We received a request to reset the password for your Egy-Compass account. If you made this request, please click the button below:</p>
        <div style="text-align: center; margin: 40px 0;">
          <a href="${resetUrl}" class="btn" style="color: #ffffff !important;">Set New Password</a>
        </div>
        <p style="color: #64748b; font-size: 14px;">This link will expire in 1 hour. If you didn't request a password reset, please ignore this email.</p>
      `, 'ltr')
    }
  }
};

const getBookingConfirmedEmail = (locale = 'EN', userName, landmarkName, date, time) => {
  const t = templates.BOOKING_CONFIRMED[locale] || templates.BOOKING_CONFIRMED['EN'];
  return { subject: t.subject(landmarkName), html: t.html(userName, landmarkName, date, time) };
};

const getPaymentSuccessEmail = (locale = 'EN', userName, amount, referenceType) => {
  const t = templates.PAYMENT_SUCCESS[locale] || templates.PAYMENT_SUCCESS['EN'];
  return { subject: t.subject(), html: t.html(userName, amount, referenceType) };
};

const getGuideApprovedEmail = (locale = 'EN', userName) => {
  const t = templates.GUIDE_APPROVED[locale] || templates.GUIDE_APPROVED['EN'];
  return { subject: t.subject(), html: t.html(userName) };
};

const getAuthVerifyEmail = (userName, verificationUrl) => {
  const t = templates.AUTH_VERIFY['EN'];
  return { subject: t.subject(), html: t.html(userName, verificationUrl) };
};

const getAuthResetEmail = (userName, resetUrl) => {
  const t = templates.AUTH_RESET['EN'];
  return { subject: t.subject(), html: t.html(userName, resetUrl) };
};

module.exports = {
  getBookingConfirmedEmail,
  getPaymentSuccessEmail,
  getGuideApprovedEmail,
  getAuthVerifyEmail,
  getAuthResetEmail
};
