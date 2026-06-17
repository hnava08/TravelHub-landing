export function toDatetimeLocal(value) {
  if (!value) return '';
  const raw = String(value).replace(' ', 'T');
  return raw.slice(0, 16);
}

export function canManageCatalog(rol) {
  return ['operador', 'dmo', 'admin'].includes(rol);
}

export function canManageExperiencias(rol) {
  return ['operador', 'admin'].includes(rol);
}

export function canEditExperiencia(experiencia, user) {
  if (!user || !experiencia) return false;
  if (user.rol === 'admin') return true;
  if (user.rol !== 'operador' || !user.id_operador) return false;
  return Number(experiencia.id_operador) === Number(user.id_operador);
}

export function canManageRutas(rol) {
  return ['dmo', 'admin'].includes(rol);
}

export function isTripOwner(viaje, userId) {
  return Number(viaje?.id_usuario) === Number(userId);
}

export function getNavItemsForRole(rol, t) {
  return [
    { to: '/app', label: t('nav.home'), end: true, icon: 'home' },
    { to: '/app/viajes', label: t('nav.trips'), icon: 'plane' },
    { to: '/app/mapa', label: t('nav.map'), icon: 'map' },
    {
      to: '/app/atractivos',
      label: canManageCatalog(rol) ? t('nav.atractivosMgmt') : t('nav.atractivos'),
      icon: 'pin',
    },
    {
      to: '/app/experiencias',
      label: canManageExperiencias(rol) ? t('nav.experienciasMgmt') : t('nav.experiencias'),
      icon: 'target',
    },
    { to: '/app/reservas', label: t('nav.reservas'), icon: 'ticket' },
    { to: '/app/plan', label: t('nav.plan'), icon: 'sparkles' },
    {
      to: '/app/rutas',
      label: canManageRutas(rol) ? t('nav.rutasMgmt') : t('nav.rutas'),
      icon: 'route',
    },
  ];
}

export function getRolePanelLabel(rol, t) {
  if (rol === 'operador') return t('panel.operator');
  if (rol === 'dmo') return t('panel.dmo');
  if (rol === 'admin') return t('panel.admin');
  return t('panel.traveler');
}
