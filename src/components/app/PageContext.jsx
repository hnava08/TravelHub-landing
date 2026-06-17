import AppIcon from './AppIcon';

export default function PageContext({ icon, title, text, accent = 'teal' }) {
  return (
    <div className={`page-context page-context--${accent}`}>
      <span className="page-context__icon" aria-hidden="true">
        <AppIcon name={icon} size={22} />
      </span>
      <div className="page-context__body">
        <strong>{title}</strong>
        {text ? <p>{text}</p> : null}
      </div>
    </div>
  );
}
