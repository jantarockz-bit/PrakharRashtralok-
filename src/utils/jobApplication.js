export const JOB_TARGET_EMAIL = 'prakhar.rashtralok@gmail.com';
export const JOB_WHATSAPP_NUMBER = '918381937371';
export const JOB_FORMSUBMIT_URL = `https://formsubmit.co/ajax/${JOB_TARGET_EMAIL}`;

export function validateJobApplication(rawData = {}) {
  const fullName = String(rawData.fullName || '').trim();
  const email = String(rawData.email || '').trim();
  const phoneNumber = String(rawData.phoneNumber || '').trim();
  const role = String(rawData.role || '').trim();
  const experience = String(rawData.experience || '').trim();

  if (fullName.length < 2) {
    return { valid: false, error: 'कृपया अपना पूरा नाम दर्ज करें।' };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { valid: false, error: 'कृपया सही ईमेल पता दर्ज करें।' };
  }

  const digits = phoneNumber.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) {
    return { valid: false, error: 'कृपया 10 अंकों का सही मोबाइल / WhatsApp नंबर दर्ज करें।' };
  }

  if (!role) {
    return { valid: false, error: 'कृपया आवेदन किया जाने वाला पद चुनें।' };
  }

  return {
    valid: true,
    normalized: {
      fullName,
      email,
      phoneNumber,
      role,
      experience: experience || 'नहीं लिखा गया',
    },
  };
}

export function buildWhatsAppApplicationMessage(data) {
  const lines = [
    '*नया जॉब आवेदन - प्रखर राष्ट्रलोक*',
    `• *नाम:* ${data.fullName}`,
    `• *ईमेल:* ${data.email}`,
    `• *मोबाइल / WhatsApp:* ${data.phoneNumber}`,
    `• *पद:* ${data.role}`,
    `• *पिछला अनुभव:* ${data.experience || 'नहीं लिखा गया'}`,
  ];
  return lines.join('\n');
}

export function buildWhatsAppApplicationUrl(data, whatsappNumber = JOB_WHATSAPP_NUMBER) {
  const cleanNumber = String(whatsappNumber || JOB_WHATSAPP_NUMBER).replace(/\D/g, '');
  const message = buildWhatsAppApplicationMessage(data);
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export function buildEmailApplicationPayload(data) {
  return {
    name: data.fullName,
    email: data.email,
    _replyto: data.email,
    phone: data.phoneNumber,
    role: data.role,
    experience: data.experience || 'नहीं लिखा गया',
    _subject: `नया जॉब आवेदन: ${data.role} - ${data.fullName} (प्रखर राष्ट्रलोक)`,
    _template: 'table',
    _captcha: 'false',
  };
}

export function buildMailtoFallbackUrl(data, targetEmail = JOB_TARGET_EMAIL) {
  const subject = `नया जॉब आवेदन: ${data.role} - ${data.fullName} (प्रखर राष्ट्रलोक)`;
  const body = [
    'प्रखर राष्ट्रलोक - जॉब आवेदन विवरण',
    `नाम: ${data.fullName}`,
    `ईमेल: ${data.email}`,
    `मोबाइल / WhatsApp: ${data.phoneNumber}`,
    `आवेदित पद: ${data.role}`,
    `पिछला अनुभव: ${data.experience || 'नहीं लिखा गया'}`,
  ].join('\n');

  return `mailto:${targetEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
