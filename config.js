/**
 * GJ Practice - Runtime Environment Configuration Loader
 *
 * This file provides a client-side environment registry (window.__ENV__).
 * Values here are populated dynamically via deployment pipelines or local config.
 *
 * IMPORTANT SECURITY RULES:
 * - NEVER hardcode real API keys, passwords, or secret credentials in this file.
 * - This file is tracked in version control; only safe placeholders or dynamic injections belong here.
 * - For local development overrides, use config.local.js (git-ignored) or environment variables.
 */
window.__ENV__ = window.__ENV__ || {
  EMAILJS_PUBLIC_KEY: '',
  EMAILJS_TEMPLATE_ID: '',
  EMAILJS_SERVICE_ID: '',
  CONTACT_EMAIL: 'contact.gjpractice@gmail.com'
};

