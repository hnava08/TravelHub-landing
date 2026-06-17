import { useState } from 'react';
import { useI18n } from '../../context/I18nContext';
import { getCatalogImage } from '../../utils/catalogImages';

export default function AppCardImage({ item, kind = 'atractivo', alt }) {
  const { t } = useI18n();
  const [src, setSrc] = useState(() => getCatalogImage(item, kind));
  const label = alt || item?.nombre || item?.nombre_viaje || t('common.touristDestination');

  return (
    <div className="app-card__image-wrap">
      <img
        className="app-card__image"
        src={src}
        alt={label}
        loading="lazy"
        onError={() => setSrc(getCatalogImage({ categoria: 'mixta' }, kind))}
      />
    </div>
  );
}
