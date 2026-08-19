// Converts a Vietnamese category name into a URL-safe id, e.g.
// "Bảo hiểm đơn hàng" -> "bao-hiem-don-hang". Used only when an admin
// creates a new category — existing ids never change.
export function slugify(input: string): string {
  const withoutDiacritics = input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/gi, 'd');
  const slug = withoutDiacritics
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'nhom';
}
