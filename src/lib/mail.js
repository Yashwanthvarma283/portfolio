/**
 * Build a Gmail web compose URL that opens Gmail directly with prefilled fields.
 */
export function buildGmailComposeUrl({ to, subject = '', body = '' }) {
  const params = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to: to || '',
  });
  if (subject) params.set('su', subject);
  if (body) params.set('body', body);
  return `https://mail.google.com/mail/?${params.toString()}`;
}
