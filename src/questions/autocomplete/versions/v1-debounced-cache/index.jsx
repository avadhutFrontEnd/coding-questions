import Autocomplete from "./Autocomplete";
import "./Autocomplete.css";

function AutocompleteContainer() {
  const fetchSuggestions = async (query) => {
    // Simulate API call
    const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  };

  const handleSelect = (item) => {
    console.log('Selected:', item);
  };

  return (
    <Autocomplete
      fetchSuggestions={fetchSuggestions}
      onSelect={handleSelect}
      placeholder="Search for a user"
    />
  );
}

export default AutocompleteContainer;
