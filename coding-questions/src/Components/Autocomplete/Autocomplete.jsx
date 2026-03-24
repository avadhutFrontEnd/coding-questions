import { useState, useEffect, useRef, useCallback } from "react";
import useDebounce from "./useDebounce";

function Autocomplete({ fetchSuggestions, onSelect, placeholder = "Search..." }) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [cache, setCache] = useState(new Map());

  const inputRef = useRef(null);
  const listRef = useRef(null);
  const debouncedQuery = useDebounce(query, 300);

  
  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setSuggestions([]);
      setIsOpen(false);
      return;
    }

    // Check cache first
    if (cache.has(debouncedQuery)) {
      setSuggestions(cache.get(debouncedQuery));
      setIsOpen(true);
      return;
    }

    setIsLoading(true);
    setError(null);

    fetchSuggestions(debouncedQuery)
      .then((data) => {
        setSuggestions(data);
        setCache((prev) => new Map(prev).set(debouncedQuery, data));
        setIsOpen(true);
        setSelectedIndex(-1);
      })
      .catch((error) => {
        setError(error.message);
        setSuggestions([]);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [debouncedQuery, fetchSuggestions, cache]);

  // Handle keyboard navigation
  const handleKeyDown = useCallback(
    (e) => {
      if (!isOpen || suggestions.length === 0) {
        if (e.key === "ArrowDown" && suggestions.length > 0) {
          setIsOpen(true);
        }
        return;
      }

      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setSelectedIndex((prev) =>
            prev < suggestions.length - 1 ? prev + 1 : prev
          );
          break;
        case "ArrowUp":
          e.preventDefault();
          setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
          break;
        case "Enter":
          e.preventDefault();
          if (selectedIndex >= 0) {
            handleSelect(suggestions[selectedIndex]);
          }
          break;
        case "Escape":
          setIsOpen(false);
          setSelectedIndex(-1);
          inputRef.current?.blur();
          break;
      }
    },
    [isOpen, suggestions, selectedIndex]
  );

  // Handle selection
  const handleSelect = useCallback(
    (item) => {
      setQuery(item.name || item.title || item);
      setIsOpen(false);
      setSelectedIndex(-1);
      onSelect?.(item);
      inputRef.current?.blur();
    },
    [onSelect]
  );

  // Highlight matched text
  const highlightText = (text, query) => {
    if (!query.trim()) return text;

    const parts = text.split(new RegExp(`(${query})`, "gi"));
    return parts.map((part, index) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <mark key={index}>{part}</mark>
      ) : (
        part
      )
    );
  };

  return (
    <div className="autocomplete">
      <div className="autocomplete-input-wrapper">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (suggestions.length > 0) {
              setIsOpen(true);
            }
          }}
          onBlur={() => {
            setTimeout(() => {
              setIsOpen(false);
            }, 200);
          }}
          placeholder={placeholder}
          className="autocomplete-input"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-haspopup="listbox"
        />
        {isLoading && <span className="autocomplete-spinner">⏳</span>}
        {isOpen && (
          <ul
            ref={listRef}
            className="autocomplete-suggestions"
            role="listbox"
            aria-labelledby="autocomplete-label"
            aria-activedescendant={selectedIndex}
          >
            {error && <li>Error: {error}</li>}
            {!error && suggestions.length === 0 && !isLoading && (
              <li className="autocomplete-empty" role="option">
                No results found
              </li>
            )}
            {suggestions.map((suggestion, index) => {
              const displayText =
                suggestion.name || suggestion.title || suggestion;
              return (
                <li
                  key={item.id || index}
                  className={`autocomplete-suggestion ${
                    index === selectedIndex ? "selected" : ""
                  }`}
                  role="option"
                  aria-selected={index === selectedIndex}
                  onClick={() => {
                    handleSelect(suggestion);
                  }}
                  onMouseEnter={() => setSelectedIndex(index)}
                >
                  {highlightText(displayText, query)}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

export default Autocomplete;