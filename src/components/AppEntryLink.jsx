import { Link } from 'react-router-dom';
import { APP_ENTRY_TAB } from '../utils/navigation';

export default function AppEntryLink({ to, className, children, onClick, ...rest }) {
  return (
    <Link to={to} className={className} onClick={onClick} {...APP_ENTRY_TAB} {...rest}>
      {children}
    </Link>
  );
}
