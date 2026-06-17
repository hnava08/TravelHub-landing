import { computeLegsForEvents } from '../../utils/geoMath';
import { useI18n } from '../../context/I18nContext';
import AppIcon from './AppIcon';

export default function TravelLegs({ eventos }) {
  const { t } = useI18n();
  const legs = computeLegsForEvents(eventos);
  if (!legs.length) return null;

  return (
    <ul className="app-travel-legs">
      {legs.map((leg) => (
        <li key={`${leg.from}-${leg.to}`}>
          <AppIcon name="walk" size={16} />{' '}
          {t('app.travelLegDetail', {
            from: leg.from,
            to: leg.to,
            minutes: leg.minutes,
            km: leg.km,
          })}
        </li>
      ))}
    </ul>
  );
}
