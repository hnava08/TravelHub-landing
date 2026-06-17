import { useI18n } from '../../context/I18nContext';
import AppIcon from './AppIcon';

export default function ItineraryDragBoard({ atractivos, dias, onDropAtractivo }) {
  const { t } = useI18n();

  const handleDragStart = (e, atractivo) => {
    e.dataTransfer.setData('application/json', JSON.stringify(atractivo));
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleDrop = (e, dia) => {
    e.preventDefault();
    try {
      const raw = e.dataTransfer.getData('application/json');
      const atractivo = JSON.parse(raw);
      onDropAtractivo(dia, atractivo);
    } catch {
      /* ignore invalid drop */
    }
  };

  return (
    <section className="app-drag-board">
      <h2 className="app-section-title app-section-title--icon">
        <AppIcon name="layers" size={20} /> {t('app.dragBoardTitle')}
      </h2>
      <p className="app-hint">{t('app.dragHint')}</p>
      <div className="app-drag-board__pool">
        {atractivos.slice(0, 12).map((a) => (
          <div
            key={a.id_atractivo}
            className="app-drag-chip"
            draggable
            onDragStart={(e) => handleDragStart(e, a)}
          >
            {a.nombre}
          </div>
        ))}
      </div>
      <div className="app-drag-board__days">
        {dias?.map((dia) => (
          <div
            key={dia.id_dia}
            className="app-drag-day"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => handleDrop(e, dia)}
          >
            <strong>
              {t('app.mapDay')} {dia.numero_dia}
            </strong>
            <span>{dia.fecha?.slice(0, 10)}</span>
            <p className="app-drag-day__drop">{t('app.dropHere')}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
