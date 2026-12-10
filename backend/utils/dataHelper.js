
export function parseEventDates(rawDate) {
  if (Array.isArray(rawDate)) {
    const startMs = Number(rawDate[0]);
    const endMs = rawDate[1] !== undefined ? Number(rawDate[1]) : null;

    return {
      startDate: Number.isFinite(startMs) ? new Date(startMs) : null,
      endDate: Number.isFinite(endMs) ? new Date(endMs) : null,
    };
  }

  const parsed = new Date(rawDate);
  return {
    startDate: Number.isNaN(parsed.getTime()) ? null : parsed,
    endDate: null,
  };
}