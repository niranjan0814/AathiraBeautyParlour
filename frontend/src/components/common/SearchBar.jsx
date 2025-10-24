// frontend/src/components/common/SearchBar.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useDebounce } from '../../hooks/useDebounce';

const SearchBar = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef(null);
  const navigate = useNavigate();
  
  const debouncedQuery = useDebounce(query, 300);
  
  useEffect(() => {
    if (debouncedQuery.length >= 2) {
      performSearch(debouncedQuery);
    } else {
      setResults(null);
      setShowResults(false);
    }
  }, [debouncedQuery]);
  
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowResults(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  const performSearch = async (searchQuery) => {
    setLoading(true);
    try {
      const response = await axios.get('/api/search', {
        params: { query: searchQuery }
      });
      setResults(response.data.data);
      setShowResults(true);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleServiceClick = (service) => {
    navigate(`/services/${service.slug}`);
    setQuery('');
    setShowResults(false);
  };
  
  const handleBlogClick = (post) => {
    navigate(`/blog/${post.slug}`);
    setQuery('');
    setShowResults(false);
  };
  
  const clearSearch = () => {
    setQuery('');
    setResults(null);
    setShowResults(false);
  };
  
  return (
    <div className="relative w-full max-w-2xl" ref={searchRef}>
      <div className="relative">
        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results && setShowResults(true)}
          placeholder="Search services, blog posts..."
          className="w-full pl-12 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
        />
        {query && (
          <button
            onClick={clearSearch}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
      
      {/* Search Results Dropdown */}
      {showResults && results && (
        <div className="absolute w-full mt-2 bg-white rounded-lg shadow-xl border border-gray-200 max-h-96 overflow-y-auto z-50">
          {loading ? (
            <div className="p-4 text-center text-gray-500">
              Searching...
            </div>
          ) : (
            <>
              {/* Services */}
              {results.services && results.services.length > 0 && (
                <div className="p-2">
                  <h3 className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase">Services</h3>
                  {results.services.map(service => (
                    <button
                      key={service._id}
                      onClick={() => handleServiceClick(service)}
                      className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 rounded-lg transition"
                    >
                      <img
                        src={service.images?.[0]?.url || '/placeholder.jpg'}
                        alt={service.name}
                        className="w-12 h-12 rounded object-cover"
                      />
                      <div className="flex-1 text-left">
                        <p className="font-medium text-gray-900">{service.name}</p>
                        <p className="text-sm text-gray-500">{service.category}</p>
                      </div>
                      <span className="text-pink-600 font-semibold">LKR {service.price}</span>
                    </button>
                  ))}
                </div>
              )}
              
              {/* Blog Posts */}
              {results.blog && results.blog.length > 0 && (
                <div className="p-2 border-t border-gray-100">
                  <h3 className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase">Blog Posts</h3>
                  {results.blog.map(post => (
                    <button
                      key={post._id}
                      onClick={() => handleBlogClick(post)}
                      className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 rounded-lg transition"
                    >
                      <img
                        src={post.featuredImage?.url || '/placeholder.jpg'}
                        alt={post.title}
                        className="w-12 h-12 rounded object-cover"
                      />
                      <div className="flex-1 text-left">
                        <p className="font-medium text-gray-900 line-clamp-1">{post.title}</p>
                        <p className="text-sm text-gray-500">{post.category}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
              
              {/* No Results */}
              {(!results.services || results.services.length === 0) &&
               (!results.blog || results.blog.length === 0) && (
                <div className="p-8 text-center text-gray-500">
                  <p>No results found for "{query}"</p>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;