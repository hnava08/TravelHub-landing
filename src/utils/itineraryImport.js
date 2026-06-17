function parseIcsDate(raw) {
  if (!raw) return null;
  const value = raw.trim().replace(/^[^:]*:/, '').replace(/[^\dTZ]/g, '');
  if (value.length >= 15) {
    const y = value.slice(0, 4);
    const m = value.slice(4, 6);
    const d = value.slice(6, 8);
    const hh = value.slice(9, 11) || '09';
    const mm = value.slice(11, 13) || '00';
    return `${y}-${m}-${d}T${hh}:${mm}`;
  }
  if (value.length >= 8) {
    const y = value.slice(0, 4);
    const m = value.slice(4, 6);
    const d = value.slice(6, 8);
    return `${y}-${m}-${d}T09:00`;
  }
  return null;
}

function unfoldIcs(text) {
  return text.replace(/\r?\n[ \t]/g, '');
}

export function parseItineraryICS(text) {
  const unfolded = unfoldIcs(text);
  const events = [];
  const chunks = unfolded.split('BEGIN:VEVENT').slice(1);

  chunks.forEach((chunk) => {
    const block = chunk.split('END:VEVENT')[0] ?? chunk;
    const summary = block.match(/^SUMMARY:(.+)$/m)?.[1]?.trim();
    const dtstart = block.match(/^DTSTART[^:]*:(.+)$/m)?.[1];
    const description = block.match(/^DESCRIPTION:(.+)$/m)?.[1]?.replace(/\\n/g, '\n').trim();
    const location = block.match(/^LOCATION:(.+)$/m)?.[1]?.trim();
    const fecha_hora = parseIcsDate(dtstart);

    if (!summary || !fecha_hora) return;

    events.push({
      titulo: summary,
      descripcion: description || location || '',
      fecha_hora,
      tipo_evento: 'visita',
    });
  });

  return events.sort((a, b) => a.fecha_hora.localeCompare(b.fecha_hora));
}

export async function readItineraryICSFile(file) {
  const text = await file.text();
  return parseItineraryICS(text);
}
