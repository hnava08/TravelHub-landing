import AppIcon from './AppIcon';

export default function SearchField({
  value,
  onChange,
  placeholder,
  className = '',
  id,
  ...rest
}) {
  return (
    <label className={`search-field ${className}`.trim()} htmlFor={id}>
      <AppIcon name="search" size={18} className="search-field__icon" />
      <input
        id={id}
        type="search"
        className="search-field__input"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        {...rest}
      />
    </label>
  );
}
