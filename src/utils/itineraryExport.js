import { jsPDF } from 'jspdf';
import { translations } from '../i18n/translations';

function exportT(key, vars = {}) {
  const locale = localStorage.getItem('travelhub_locale') || 'es';
  const dict = translations[locale] ?? translations.es;
  let value = key.split('.').reduce((acc, part) => acc?.[part], dict) ?? key;
  if (typeof value === 'string') {
    return value.replace(/\{(\w+)\}/g, (_, part) =>
      vars[part] != null ? String(vars[part]) : `{${part}}`,
    );
  }
  return key;
}

function pad(n) {
  return String(n).padStart(2, '0');
}

function safeFileName(name) {
  return (
    String(name ?? 'itinerario')
      .replace(/[^\w\s-áéíóúñüÁÉÍÓÚÑÜ]/gi, '')
      .trim()
      .replace(/\s+/g, '_')
      .slice(0, 80) || 'itinerario'
  );
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function toIcsDate(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;
}

function buildItineraryPrintHtml(viaje) {
  const daysHtml = (viaje?.dias ?? [])
    .map((dia) => {
      const events = (dia.eventos ?? [])
        .map((evento) => {
          const when = evento.fecha_hora?.replace('T', ' ').slice(0, 16) ?? '';
          const place = evento.atractivo?.nombre ? ` · ${escapeHtml(evento.atractivo.nombre)}` : '';
          return `<li><strong>${escapeHtml(evento.titulo)}</strong><span>${escapeHtml(when)}${place}</span></li>`;
        })
        .join('');

      return `
        <section class="day">
          <h2>${exportT('export.dayHeading', { n: dia.numero_dia, date: escapeHtml(dia.fecha?.slice(0, 10) ?? '') })}</h2>
          ${events ? `<ul>${events}</ul>` : `<p class="empty">${exportT('export.emptyDay')}</p>`}
        </section>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(viaje.nombre_viaje)} — TravelHub</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: "Segoe UI", system-ui, sans-serif;
      color: #1c2b2d;
      margin: 0;
      padding: 2rem;
      line-height: 1.5;
    }
    header {
      border-bottom: 3px solid #2a6f6f;
      margin-bottom: 1.5rem;
      padding-bottom: 1rem;
    }
    h1 {
      margin: 0 0 0.35rem;
      color: #2a6f6f;
      font-size: 1.75rem;
    }
    .meta { color: #5a6b6d; margin: 0; }
    .day { margin: 1.25rem 0 1.75rem; page-break-inside: avoid; }
    .day h2 { font-size: 1.1rem; margin: 0 0 0.65rem; color: #d4654a; }
    ul { margin: 0; padding-left: 1.2rem; }
    li { margin-bottom: 0.55rem; }
    li span { display: block; color: #5a6b6d; font-size: 0.92rem; }
    .empty { color: #5a6b6d; font-style: italic; }
    footer {
      margin-top: 2rem;
      padding-top: 0.75rem;
      border-top: 1px solid #d8e3e3;
      font-size: 0.85rem;
      color: #5a6b6d;
    }
    @media print {
      body { padding: 1rem; }
    }
  </style>
</head>
<body>
  <header>
    <h1>${escapeHtml(viaje.nombre_viaje)}</h1>
    <p class="meta">
      ${escapeHtml(viaje.destino ?? exportT('common.noDestination'))}
      · ${escapeHtml(viaje.fecha_inicio?.slice(0, 10) ?? '')}
      → ${escapeHtml(viaje.fecha_fin?.slice(0, 10) ?? '')}
    </p>
    ${viaje.descripcion ? `<p class="meta">${escapeHtml(viaje.descripcion)}</p>` : ''}
  </header>
  ${daysHtml || `<p class="empty">${exportT('export.emptyTrip')}</p>`}
  <footer>${exportT('export.generatedBy')}</footer>
</body>
</html>`;
}

export function downloadItineraryICS(viaje) {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//TravelHub//ES', 'CALSCALE:GREGORIAN'];

  viaje?.dias?.forEach((dia) => {
    dia.eventos?.forEach((evento) => {
      const start = toIcsDate(evento.fecha_hora);
      if (!start) return;
      const endDate = new Date(evento.fecha_hora);
      endDate.setHours(endDate.getHours() + 1);
      const end = toIcsDate(endDate.toISOString());
      lines.push(
        'BEGIN:VEVENT',
        `UID:travelhub-${viaje.id_viaje}-${evento.id_evento}@travelhub`,
        `DTSTAMP:${toIcsDate(new Date().toISOString())}`,
        `DTSTART:${start}`,
        `DTEND:${end}`,
        `SUMMARY:${evento.titulo}`,
        `DESCRIPTION:${(evento.descripcion || viaje.nombre_viaje).replace(/\n/g, '\\n')}`,
        `LOCATION:${viaje.destino || ''}`,
        'END:VEVENT',
      );
    });
  });

  lines.push('END:VCALENDAR');
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${viaje.nombre_viaje.replace(/\s+/g, '_')}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/** Genera y descarga un archivo PDF del itinerario. */
export function downloadItineraryPDF(viaje, { limited = false } = {}) {
  if (!viaje) return false;

  try {
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const margin = 14;
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const maxWidth = pageWidth - margin * 2;
    let y = margin;

    const ensureSpace = (needed) => {
      if (y + needed > pageHeight - margin) {
        doc.addPage();
        y = margin;
      }
    };

    const writeLines = (text, { size = 11, style = 'normal', color = [28, 43, 45], lineGap = 5 } = {}) => {
      doc.setFontSize(size);
      doc.setFont('helvetica', style);
      doc.setTextColor(color[0], color[1], color[2]);
      const lines = doc.splitTextToSize(String(text ?? ''), maxWidth);
      const lineHeight = size * 0.42;
      lines.forEach((line) => {
        ensureSpace(lineHeight);
        doc.text(line, margin, y);
        y += lineHeight;
      });
      y += lineGap;
    };

    writeLines(viaje.nombre_viaje, { size: 18, style: 'bold', color: [42, 111, 111], lineGap: 2 });

    const meta = `${viaje.destino ?? exportT('common.noDestination')} · ${viaje.fecha_inicio?.slice(0, 10) ?? ''} → ${viaje.fecha_fin?.slice(0, 10) ?? ''}`;
    writeLines(meta, { size: 10, color: [90, 107, 109], lineGap: 3 });

    if (viaje.descripcion) {
      writeLines(viaje.descripcion, { size: 10, color: [90, 107, 109], lineGap: 4 });
    }

    ensureSpace(4);
    doc.setDrawColor(42, 111, 111);
    doc.setLineWidth(0.8);
    doc.line(margin, y, pageWidth - margin, y);
    y += 8;

    const dias = viaje.dias ?? [];
    if (!dias.length) {
      writeLines(exportT('export.emptyTrip'), { size: 10, style: 'italic', color: [90, 107, 109] });
    } else {
      dias.forEach((dia) => {
        ensureSpace(12);
        writeLines(
          exportT('export.dayHeading', { n: dia.numero_dia, date: dia.fecha?.slice(0, 10) ?? '' }),
          {
          size: 12,
          style: 'bold',
          color: [212, 101, 74],
          lineGap: 2,
          },
        );

        const eventos = dia.eventos ?? [];
        if (!eventos.length) {
          writeLines(exportT('export.emptyDay'), { size: 10, style: 'italic', color: [90, 107, 109] });
        } else {
          eventos.forEach((evento) => {
            ensureSpace(10);
            writeLines(evento.titulo, { size: 11, style: 'bold', lineGap: 1 });
            const when = evento.fecha_hora?.replace('T', ' ').slice(0, 16) ?? '';
            const place = evento.atractivo?.nombre ? ` · ${evento.atractivo.nombre}` : '';
            writeLines(`${when}${place}`, { size: 9, color: [90, 107, 109], lineGap: 4 });
          });
        }
        y += 2;
      });
    }

    ensureSpace(12);
    doc.setDrawColor(216, 227, 227);
    doc.setLineWidth(0.3);
    doc.line(margin, y, pageWidth - margin, y);
    y += 6;
    writeLines(exportT('export.generatedBy'), { size: 8, color: [90, 107, 109], lineGap: limited ? 2 : 0 });

    if (limited) {
      writeLines(exportT('export.freemiumPdfNote'), {
        size: 8,
        style: 'italic',
        color: [212, 101, 74],
        lineGap: 0,
      });
    }

    doc.save(`${safeFileName(viaje.nombre_viaje)}.pdf`);
    return true;
  } catch {
    return false;
  }
}

/** Descarga HTML del itinerario como respaldo si el navegador bloquea imprimir. */
export function downloadItineraryHtml(viaje) {
  const html = buildItineraryPrintHtml(viaje);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${viaje.nombre_viaje.replace(/\s+/g, '_')}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
