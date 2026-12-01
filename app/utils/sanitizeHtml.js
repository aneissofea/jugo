export function sanitizeHtml(htmlContent) {
  if (!htmlContent) return '';

  let sanitized = htmlContent;

  // Remove dangerous tags completely (security risk)
  sanitized = sanitized.replace(/<script\b[^>]*>.*?<\/script>/gi, '');
  sanitized = sanitized.replace(/<style\b[^>]*>.*?<\/style>/gi, '');
  sanitized = sanitized.replace(/<object\b[^>]*>.*?<\/object>/gi, '');
  sanitized = sanitized.replace(/<embed\b[^>]*\/?>/gi, '');
  sanitized = sanitized.replace(/<link\b[^>]*\/?>/gi, '');

  // Remove media elements
  sanitized = sanitized.replace(/<img\b[^>]*\/?>/gi, '');
  sanitized = sanitized.replace(/<video\b[^>]*>.*?<\/video>/gi, '');
  sanitized = sanitized.replace(/<audio\b[^>]*>.*?<\/audio>/gi, '');
  sanitized = sanitized.replace(/<iframe\b[^>]*>.*?<\/iframe>/gi, '');

  // Remove interactive elements but keep their content
  sanitized = sanitized.replace(/<a\b[^>]*>(.*?)<\/a>/gi, '$1');
  sanitized = sanitized.replace(/<button\b[^>]*>(.*?)<\/button>/gi, '$1');

  // Remove form elements
  sanitized = sanitized.replace(/<(input|textarea|select|option|form|label)[^>]*>/gi, '');
  sanitized = sanitized.replace(/<\/(input|textarea|select|option|form|label)>/gi, '');

  // Remove structural tags but keep their content
  sanitized = sanitized.replace(/<(div|span|p|section|article|header|footer|nav|main|aside)\b[^>]*>/gi, '');
  sanitized = sanitized.replace(/<\/(div|span|p|section|article|header|footer|nav|main|aside)>/gi, '');

  // Remove heading tags but keep their content
  sanitized = sanitized.replace(/<(h1|h2|h3|h4|h5|h6)\b[^>]*>/gi, '');
  sanitized = sanitized.replace(/<\/(h1|h2|h3|h4|h5|h6)>/gi, '');

  // Remove list tags but keep their content
  sanitized = sanitized.replace(/<(ul|ol|li|dl|dt|dd)\b[^>]*>/gi, '');
  sanitized = sanitized.replace(/<\/(ul|ol|li|dl|dt|dd)>/gi, '');

  // Remove text formatting tags but keep their content
  sanitized = sanitized.replace(/<(strong|b|em|i|u|s|strike|del|ins|mark|small|sub|sup)\b[^>]*>/gi, '');
  sanitized = sanitized.replace(/<\/(strong|b|em|i|u|s|strike|del|ins|mark|small|sub|sup)>/gi, '');

  // Remove table tags but keep their content
  sanitized = sanitized.replace(/<(table|thead|tbody|tfoot|tr|td|th|caption|colgroup|col)\b[^>]*>/gi, '');
  sanitized = sanitized.replace(/<\/(table|thead|tbody|tfoot|tr|td|th|caption|colgroup|col)>/gi, '');

  // Remove blockquote, pre, code tags but keep their content
  sanitized = sanitized.replace(/<(blockquote|pre|code)\b[^>]*>/gi, '');
  sanitized = sanitized.replace(/<\/(blockquote|pre|code)>/gi, '');

  // Remove line breaks and horizontal rules
  sanitized = sanitized.replace(/<br\b[^>]*\/?>/gi, '');
  sanitized = sanitized.replace(/<hr\b[^>]*\/?>/gi, '');

  // Remove inline event handlers
  sanitized = sanitized.replace(/\son\w+="[^"]*"/gi, '');

  return sanitized;
}