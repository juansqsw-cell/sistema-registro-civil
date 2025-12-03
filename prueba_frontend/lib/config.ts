// lib/config.ts

export const PUBLIC_PATHS = [
  '/',
  '/login',
  '/register',
  '/forgot-password',
  '/verify-email'
];

export const AUTH_REQUIRED_PATHS = [
  '/user/*',
  '/admin/*',
  '/dashboard/*'
];