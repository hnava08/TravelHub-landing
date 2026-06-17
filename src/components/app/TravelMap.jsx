import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useI18n } from '../../context/I18nContext';
import { DEFAULT_MAP_CENTER } from '../../utils/mapHelpers';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

function markerIcon(order, active) {
  return L.divIcon({
    className: '',
    html: `<span class="travel-map__pin${active ? ' travel-map__pin--active' : ''}"><span class="travel-map__pin-label">${order ?? '•'}</span></span>`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -28],
  });
}

function buildPopup(marker, t) {
  const lines = [
    `<strong>${marker.label}</strong>`,
    marker.category ? `<span>${marker.category}</span>` : null,
    marker.meta ? `<small>${marker.meta}</small>` : null,
    marker.day ? t('map.popupDay', { day: marker.day }) : null,
    marker.order ? t('map.popupStop', { order: marker.order }) : null,
  ].filter(Boolean);
  return lines.join('<br>');
}

export default function TravelMap({
  markers = [],
  height = 360,
  connect = false,
  activeId = null,
  onMarkerSelect,
  className = '',
}) {
  const { t } = useI18n();
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const lineRef = useRef(null);
  const markerRefs = useRef({});

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, { zoomControl: true, scrollWheelZoom: true });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;
    layerRef.current = L.layerGroup().addTo(map);
    map.setView([DEFAULT_MAP_CENTER.lat, DEFAULT_MAP_CENTER.lng], 12);

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
      lineRef.current = null;
      markerRefs.current = {};
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerRef.current;
    if (!map || !group) return;

    group.clearLayers();
    if (lineRef.current) {
      map.removeLayer(lineRef.current);
      lineRef.current = null;
    }
    markerRefs.current = {};

    if (markers.length === 0) {
      map.setView([DEFAULT_MAP_CENTER.lat, DEFAULT_MAP_CENTER.lng], 12);
      return;
    }

    const latlngs = [];

    markers.forEach((marker, index) => {
      const pos = [marker.lat, marker.lng];
      latlngs.push(pos);
      const id = marker.id ?? index;
      const leafletMarker = L.marker(pos, {
        icon: markerIcon(marker.order ?? index + 1, String(activeId) === String(id)),
      })
        .addTo(group)
        .bindPopup(buildPopup(marker, t));

      leafletMarker.on('click', () => {
        onMarkerSelect?.(id);
        leafletMarker.openPopup();
      });

      markerRefs.current[id] = leafletMarker;
    });

    if (connect && latlngs.length > 1) {
      lineRef.current = L.polyline(latlngs, {
        color: '#2a6f6f',
        weight: 4,
        opacity: 0.85,
        dashArray: '8 6',
      }).addTo(map);
    }

    map.fitBounds(latlngs, { padding: [36, 36], maxZoom: 15 });
  }, [markers, connect, activeId, onMarkerSelect, t]);

  useEffect(() => {
    if (activeId == null) return;
    const map = mapRef.current;
    const marker = markerRefs.current[activeId];
    if (!map || !marker) return;
    map.flyTo(marker.getLatLng(), Math.max(map.getZoom(), 14), { duration: 0.6 });
    marker.openPopup();
  }, [activeId]);

  return (
    <div className={`travel-map-wrap ${className}`.trim()}>
      <div ref={containerRef} className="travel-map" style={{ height }} aria-label={t('map.ariaLabel')} />
      {markers.length === 0 && (
        <p className="app-hint travel-map__hint">{t('map.fallbackHint')}</p>
      )}
    </div>
  );
}
