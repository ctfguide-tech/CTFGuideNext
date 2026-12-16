import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Dialog } from '@headlessui/react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch, faBug, faLock, faUserSecret, faNetworkWired, faBrain, faTerminal } from '@fortawesome/free-solid-svg-icons';
import request from '@/utils/request';

const SearchModal = ({ showSearchModal, setShowSearchModal }) => {
  const [search, setSearch] = useState('');
  const [results, setResults] = useState(null);
  const debouncedSearchTerm = useDebounce(search, 100);

  useEffect(() => {
    if (!debouncedSearchTerm) return undefined;
    let cancelled = false;
    const controller = new AbortController();
    const endpoint = process.env.NEXT_PUBLIC_API_URL;
    const url = `${endpoint}/search/${encodeURIComponent(debouncedSearchTerm)}`;

    request(url, 'GET', null, { signal: controller.signal })
      .then((res) => {
        if (!cancelled && res?.results) {
          setResults(res.results);
        }
      })
      .catch((err) => {
        if (err?.name !== 'AbortError') {
          console.log(err);
        }
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [debouncedSearchTerm]);

  return (
    <Dialog
      open={Boolean(showSearchModal)}
      onClose={() => setShowSearchModal(false)}
      className="relative z-50"
    >
      <div
        className="fixed inset-0 bg-black bg-opacity-70"
        style={{ backdropFilter: 'blur(2px)' }}
        aria-hidden="true"
      />
      <div className="fixed inset-0 z-10 flex items-center justify-center p-4">
        <Dialog.Panel className="relative transform overflow-hidden rounded-lg bg-neutral-800 px-4 pb-4 pt-5 text-left shadow-xl transition-opacity sm:my-8 sm:w-full sm:p-6 sm:max-w-3xl sm:mx-auto sm:rounded-xl sm:shadow-2xl sm:ring-1 sm:ring-white/10">
          <Dialog.Title className="sr-only">
            Search challenges, users, or competitions
          </Dialog.Title>
          <div className="px-4 py-5 sm:px-6 mx-auto">
            <div className="flex items-center mx-auto">
              <FontAwesomeIcon icon={faSearch} className="w-5 h-5 mr-1 text-white" aria-hidden="true" />
              <label htmlFor="search-modal-input" className="sr-only">
                Search for challenges, users, or competitions
              </label>
              <input
                id="search-modal-input"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  if (e.target.value === '') setResults(null);
                }}
                placeholder="Search for challenges, users, or competitions"
                className="w-full border-0 text-xl focus:ring-0 bg-transparent text-white"
              />
            </div>

            {results && search && (
              <div className="mt-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(results.challenges || []).map((result) => (
                    <Link
                      key={result.id}
                      href={`/challenges/${result.id}`}
                      onClick={() => setShowSearchModal(false)}
                      className="block p-3 bg-neutral-700 hover:bg-neutral-600 rounded-lg cursor-pointer"
                    >
                      <span className="block text-md text-white font-semibold">
                        <i className="fas fa-tasks fa-fw mr-2" aria-hidden="true" />
                        {result.title}
                      </span>
                    </Link>
                  ))}

                  {(results.users || []).map((result) => (
                    <Link
                      key={result.id || result.username}
                      href={`/users/${result.username}`}
                      onClick={() => setShowSearchModal(false)}
                      className="block p-3 bg-neutral-700 hover:bg-neutral-600 rounded-lg cursor-pointer"
                    >
                      <span className="block text-md text-white font-semibold">
                        <i className="fas fa-user fa-fw mr-2" aria-hidden="true" />
                        {result.username}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <p className="mt-10 text-xl text-white font-semibold mb-4 hidden">Search by Category</p>
            <div className="flex flex-wrap gap-2 hidden">
              <button
                type="button"
                className="px-4 py-2 rounded bg-blue-500 bg-opacity-50 border border-blue-800 hover:brightness-110 text-white flex items-center gap-2"
              >
                <FontAwesomeIcon icon={faBug} className="w-4 h-4" />
                <span>Web Exploitation</span>
              </button>
              <button
                type="button"
                className="px-4 py-2 rounded bg-green-500 bg-opacity-50 border border-green-800 hover:brightness-110 text-white flex items-center gap-2"
              >
                <FontAwesomeIcon icon={faLock} className="w-4 h-4" />
                <span>Cryptography</span>
              </button>
              <button
                type="button"
                className="px-4 py-2 rounded bg-red-500 bg-opacity-50 border border-red-800 hover:brightness-110 text-white flex items-center gap-2"
              >
                <FontAwesomeIcon icon={faUserSecret} className="w-4 h-4" />
                <span>Reverse Engineering</span>
              </button>
              <button
                type="button"
                className="px-4 py-2 rounded bg-yellow-500 bg-opacity-50 border border-yellow-800 hover:brightness-110 text-white flex items-center gap-2"
              >
                <FontAwesomeIcon icon={faNetworkWired} className="w-4 h-4" />
                <span>Networking</span>
              </button>
              <button
                type="button"
                className="px-4 py-2 rounded bg-purple-500 bg-opacity-50 border border-purple-800 hover:brightness-110 text-white flex items-center gap-2"
              >
                <FontAwesomeIcon icon={faBrain} className="w-4 h-4" />
                <span>Forensics</span>
              </button>
              <button
                type="button"
                className="px-4 py-2 rounded bg-pink-500 bg-opacity-50 border border-pink-800 hover:brightness-110 text-white flex items-center gap-2"
              >
                <FontAwesomeIcon icon={faTerminal} className="w-4 h-4" />
                <span>Binary Exploitation</span>
              </button>
            </div>
          </div>
          <div className="px-4 py-5 sm:p-6" />
        </Dialog.Panel>
      </div>
    </Dialog>
  );
};

function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

export default SearchModal;

