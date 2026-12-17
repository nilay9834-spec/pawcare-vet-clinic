/** URL-friendly version of a service title, e.g. "Spay / Neuter (Cat)" becomes "spay-neuter-cat". */
export const slugify = (title: string) =>
  title.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
