import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { ApiError } from './api-error.js';

let transporter = null;

function getTransporter() {
  if (!env.GMAIL_USER || !env.GMAIL_APP_PASSWORD) {
    throw ApiError.badRequest('Gmail is not configured. Set GMAIL_USER and GMAIL_APP_PASSWORD in .env');
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: env.GMAIL_USER,
        pass: env.GMAIL_APP_PASSWORD,
      },
    });
  }

  return transporter;
}

/**
 * Send an email directly via Gmail SMTP (Nodemailer).
 * Call this function whenever you need to send an email — no queue or scheduler.
 *
 * @param {object} params
 * @param {string} params.to
 * @param {string} params.subject
 * @param {string} params.text
 * @param {string} [params.html]
 */
export async function sendEmail({ to, subject, text, html }) {
  if (!to?.trim()) {
    throw ApiError.badRequest('Recipient email (to) is required');
  }
  if (!subject?.trim()) {
    throw ApiError.badRequest('Email subject is required');
  }
  if (!text?.trim()) {
    throw ApiError.badRequest('Email text body is required');
  }

  const transport = getTransporter();

  const info = await transport.sendMail({
    from: env.GMAIL_USER,
    to: to.trim(),
    subject: subject.trim(),
    text: text.trim(),
    ...(html?.trim() ? { html: html.trim() } : {}),
  });

  return {
    success: true,
    messageId: info.messageId,
  };
}

export function isGmailConfigured() {
  return Boolean(env.GMAIL_USER && env.GMAIL_APP_PASSWORD);
}
