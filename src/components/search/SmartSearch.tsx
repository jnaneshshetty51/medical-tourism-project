'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X, Mic, TrendingUp, Clock, Image as ImageIcon, MapPin, Building2, ArrowRight } from 'lucide-react';
import styles from './SmartSearch.module.css';

interface SearchResult {
  id: string;
  type: 'treatment' | 'hospital' | 'destination';
  title: string;
  subtitle?: string;
  description?: string;
  image?: string;
  url: string;
  category?: string;
  relevance: number;
}

interface SearchSuggestion {
  text: string;
  type: string;
  category?: string;
}

export default function SmartSearch() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [popularSearches, setPopularSearches] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isListening, setIsListening] = useState(false);
  const [correction, setCorrection] = useState<string>('');
  const [loading, setLoading] = useState(false);
  
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Load recent searches from localStorage
    const recent = localStorage.getItem('recent-searches');
    if (recent) {
      setRecentSearches(JSON.parse(recent));
    }

    // Fetch popular searches
    fetchPopularSearches();

    // Initialize voice recognition
    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setQuery(transcript);
        setIsListening(false);
        performSearch(transcript);
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }

    // Click outside to close
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (query.length >= 2) {
      fetchSuggestions();
    } else {
      setSuggestions([]);
      setResults([]);
      setCorrection('');
    }
  }, [query, selectedCategory]);

  const fetchPopularSearches = async () => {
    try {
      const response = await fetch('/api/search/popular');
      if (response.ok) {
        const data = await response.json();
        setPopularSearches(data.searches || []);
      }
    } catch (error) {
      console.error('Error fetching popular searches:', error);
    }
  };

  const fetchSuggestions = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/search/suggest?q=${encodeURIComponent(query)}&category=${selectedCategory}`);
      if (response.ok) {
        const data = await response.json();
        setSuggestions(data.suggestions || []);
        setResults(data.results || []);
        setCorrection(data.correction || '');
      }
    } catch (error) {
      console.error('Error fetching suggestions:', error);
    } finally {
      setLoading(false);
    }
  };

  const performSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) return;

    // Save to recent searches
    const updated = [searchQuery, ...recentSearches.filter(s => s !== searchQuery)].slice(0, 10);
    setRecentSearches(updated);
    localStorage.setItem('recent-searches', JSON.stringify(updated));

    // Perform full search
    setLoading(true);
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}&category=${selectedCategory}`);
      if (response.ok) {
        const data = await response.json();
        setResults(data.results || []);
        setCorrection(data.correction || '');
      }
    } catch (error) {
      console.error('Error performing search:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(query);
  };

  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    setQuery(suggestion.text);
    performSearch(suggestion.text);
  };

  const handleResultClick = (result: SearchResult) => {
    // Save to recent
    const updated = [result.title, ...recentSearches.filter(s => s !== result.title)].slice(0, 10);
    setRecentSearches(updated);
    localStorage.setItem('recent-searches', JSON.stringify(updated));
    
    router.push(result.url);
    setIsOpen(false);
  };

  const handleVoiceSearch = () => {
    if (!recognitionRef.current) {
      alert('Voice search is not supported in your browser');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      setIsListening(true);
      recognitionRef.current.start();
    }
  };

  const handleClearSearch = () => {
    setQuery('');
    setSuggestions([]);
    setResults([]);
    setCorrection('');
    inputRef.current?.focus();
  };

  const handleRecentSearchClick = (search: string) => {
    setQuery(search);
    performSearch(search);
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem('recent-searches');
  };

  const CATEGORIES = [
    { value: 'all', label: 'All', icon: '🔍' },
    { value: 'treatments', label: 'Treatments', icon: '💊' },
    { value: 'hospitals', label: 'Hospitals', icon: '🏥' },
    { value: 'destinations', label: 'Destinations', icon: '📍' },
  ];

  return (
    <div className={styles.container} ref={searchRef}>
      {/* Search Input */}
      <div className={styles.searchBox} onClick={() => setIsOpen(true)}>
        <Search size={20} className={styles.searchIcon} />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsOpen(true)}
          placeholder="Search treatments, hospitals, destinations..."
          className={styles.searchInput}
        />
        {query && (
          <button onClick={handleClearSearch} className={styles.clearButton}>
            <X size={18} />
          </button>
        )}
        <button
          onClick={handleVoiceSearch}
          className={`${styles.voiceButton} ${isListening ? styles.listening : ''}`}
          title="Voice search"
        >
          <Mic size={18} />
        </button>
      </div>

      {/* Dropdown */}
      {isOpen && (
        <div className={styles.dropdown}>
          {/* Category Filters */}
          <div className={styles.categories}>
            {CATEGORIES.map(cat => (
              <button
                key={cat.value}
                onClick={() => setSelectedCategory(cat.value)}
                className={`${styles.categoryButton} ${selectedCategory === cat.value ? styles.active : ''}`}
              >
                <span>{cat.icon}</span>
                {cat.label}
              </button>
            ))}
          </div>

          {/* Correction Suggestion */}
          {correction && (
            <div className={styles.correction}>
              <span>Did you mean:</span>
              <button onClick={() => {
                setQuery(correction);
                performSearch(correction);
              }} className={styles.correctionLink}>
                "{correction}"
              </button>
            </div>
          )}

          {/* Auto-Suggestions */}
          {suggestions.length > 0 && (
            <div className={styles.section}>
              <div className={styles.sectionTitle}>Suggestions</div>
              {suggestions.map((suggestion, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSuggestionClick(suggestion)}
                  className={styles.suggestionItem}
                >
                  <Search size={16} className={styles.itemIcon} />
                  <span className={styles.itemText}>{suggestion.text}</span>
                  {suggestion.category && (
                    <span className={styles.itemCategory}>{suggestion.category}</span>
                  )}
                  <ArrowRight size={16} className={styles.itemArrow} />
                </button>
              ))}
            </div>
          )}

          {/* Visual Results */}
          {results.length > 0 && (
            <div className={styles.section}>
              <div className={styles.sectionTitle}>
                Results ({results.length})
              </div>
              {results.map(result => (
                <button
                  key={result.id}
                  onClick={() => handleResultClick(result)}
                  className={styles.resultItem}
                >
                  {result.image ? (
                    <img src={result.image} alt={result.title} className={styles.resultImage} />
                  ) : (
                    <div className={styles.resultImagePlaceholder}>
                      {result.type === 'treatment' && '💊'}
                      {result.type === 'hospital' && '🏥'}
                      {result.type === 'destination' && '📍'}
                    </div>
                  )}
                  <div className={styles.resultContent}>
                    <div className={styles.resultTitle}>{result.title}</div>
                    {result.subtitle && (
                      <div className={styles.resultSubtitle}>{result.subtitle}</div>
                    )}
                    {result.description && (
                      <div className={styles.resultDescription}>{result.description}</div>
                    )}
                    <div className={styles.resultMeta}>
                      {result.type === 'treatment' && <span>💊 Treatment</span>}
                      {result.type === 'hospital' && <span>🏥 Hospital</span>}
                      {result.type === 'destination' && <span>📍 Destination</span>}
                      {result.category && <span>• {result.category}</span>}
                    </div>
                  </div>
                  <ArrowRight size={20} className={styles.resultArrow} />
                </button>
              ))}
            </div>
          )}

          {/* Recent Searches */}
          {!query && recentSearches.length > 0 && (
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <div className={styles.sectionTitle}>
                  <Clock size={16} />
                  Recent Searches
                </div>
                <button onClick={clearRecentSearches} className={styles.clearAllButton}>
                  Clear all
                </button>
              </div>
              {recentSearches.map((search, idx) => (
                <button
                  key={idx}
                  onClick={() => handleRecentSearchClick(search)}
                  className={styles.recentItem}
                >
                  <Clock size={16} className={styles.itemIcon} />
                  <span className={styles.itemText}>{search}</span>
                  <ArrowRight size={16} className={styles.itemArrow} />
                </button>
              ))}
            </div>
          )}

          {/* Popular Searches */}
          {!query && popularSearches.length > 0 && (
            <div className={styles.section}>
              <div className={styles.sectionTitle}>
                <TrendingUp size={16} />
                Popular Searches
              </div>
              {popularSearches.slice(0, 5).map((search, idx) => (
                <button
                  key={idx}
                  onClick={() => handleRecentSearchClick(search)}
                  className={styles.popularItem}
                >
                  <TrendingUp size={16} className={styles.itemIcon} />
                  <span className={styles.itemText}>{search}</span>
                  <ArrowRight size={16} className={styles.itemArrow} />
                </button>
              ))}
            </div>
          )}

          {/* No Results */}
          {query && !loading && results.length === 0 && suggestions.length === 0 && (
            <div className={styles.noResults}>
              <div className={styles.noResultsIcon}>🔍</div>
              <h4>No results found</h4>
              <p>Try different keywords or browse our categories</p>
              <div className={styles.quickLinks}>
                <a href="/treatments">View Treatments</a>
                <a href="/hospitals">View Hospitals</a>
                <a href="/destinations">View Destinations</a>
              </div>
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className={styles.loading}>
              <div className={styles.loadingSpinner} />
              <span>Searching...</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

