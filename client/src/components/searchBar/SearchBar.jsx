import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./SearchBar.css";

function SearchBar({ searchTerm, onSearchChange }) {
  const [open, setOpen] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  return (
    <div className={`search-bar ${open ? "search-bar--open" : ""}`}>
      <button className="search-bar__toggle" type="button" aria-label={open ? "بستن جست‌وجو" : "باز کردن جست‌وجو"} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></svg>
      </button>
      <input ref={inputRef} type="search" aria-label="جست‌وجوی محصولات" placeholder="جست‌وجوی محصول..." value={searchTerm} onChange={(event) => onSearchChange(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { navigate("/#products"); setOpen(false); } }} tabIndex={open ? 0 : -1} />
    </div>
  );
}
export default SearchBar;
