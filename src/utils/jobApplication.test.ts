import test from 'node:test';
import assert from 'node:assert/strict';
import {
  JOB_TARGET_EMAIL,
  JOB_WHATSAPP_NUMBER,
  validateJobApplication,
  buildWhatsAppApplicationUrl,
  buildEmailApplicationPayload,
  buildMailtoFallbackUrl,
} from './jobApplication.js';

test('validateJobApplication accepts valid Hindi and English fields', () => {
  const result = validateJobApplication({
    fullName: 'राहुल वर्मा',
    email: 'rahul@example.com',
    phoneNumber: '+91 98765 43210',
    role: 'Field Reporter',
    experience: '2 साल की ग्राउंड रिपोर्टिंग',
  });

  assert.equal(result.valid, true);
  assert.equal(result.normalized.fullName, 'राहुल वर्मा');
  assert.equal(result.normalized.role, 'Field Reporter');
});

test('validateJobApplication rejects short phone number and missing role', () => {
  const badPhone = validateJobApplication({
    fullName: 'Amit Kumar',
    email: 'amit@example.com',
    phoneNumber: '12345',
    role: 'Content Writer',
  });
  assert.equal(badPhone.valid, false);

  const missingRole = validateJobApplication({
    fullName: 'Amit Kumar',
    email: 'amit@example.com',
    phoneNumber: '9876543210',
    role: '',
  });
  assert.equal(missingRole.valid, false);
});

test('buildWhatsAppApplicationUrl builds wa.me URL for official number with encoded details', () => {
  const url = buildWhatsAppApplicationUrl({
    fullName: 'Amit Verma',
    email: 'amit@example.com',
    phoneNumber: '9876543210',
    role: 'Video Editor',
    experience: 'Premiere Pro',
  });

  assert.ok(url.startsWith(`https://wa.me/${JOB_WHATSAPP_NUMBER}?text=`));
  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.ok(decoded.includes('Amit Verma'));
  assert.ok(decoded.includes('Video Editor'));
  assert.ok(decoded.includes('9876543210'));
});

test('buildEmailApplicationPayload and buildMailtoFallbackUrl target official editorial email', () => {
  const data = {
    fullName: 'Suresh',
    email: 'suresh@example.com',
    phoneNumber: '9988776655',
    role: 'Anchor',
    experience: 'News studio',
  };

  const payload = buildEmailApplicationPayload(data);
  assert.equal(payload._replyto, 'suresh@example.com');
  assert.equal(payload.phone, '9988776655');
  assert.ok(payload._subject.includes('Anchor'));

  const mailto = buildMailtoFallbackUrl(data);
  assert.ok(mailto.startsWith(`mailto:${JOB_TARGET_EMAIL}?subject=`));
  assert.ok(decodeURIComponent(mailto).includes('News studio'));
});
