export function formatDateForDisplay(isoDate: string | null): string {
  if (!isoDate) {
    return 'No due date';
  }
  return isoDate.split('T')[0];
}

export function isValidDateInput(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) {
    return true;
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return false;
  }

  const parsed = new Date(`${trimmed}T00:00:00Z`);
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().startsWith(trimmed)
  );
}
