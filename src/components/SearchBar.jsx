export default function SearchBar({ value, onChange, placeholder = 'Search...' }) {
  return (
    <div style={{ position: 'relative', marginBottom: 12 }}>
      <svg
        width="18" height="18"
        fill="none" stroke="var(--gray-400)" strokeWidth="2"
        viewBox="0 0 24 24"
        style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }}
      >
        <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
      </svg>
      <input
        type="search"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        style={{ paddingLeft: 42 }}
      />
    </div>
  );
}
