import React, { useState, useEffect } from 'react';
import { fetchJson } from '@/utils/request';

const TAB_ENDPOINTS = {
  'Tab 1': 'https://api.example.com/tab1',
  'Tab 2': 'https://api.example.com/tab2',
  'Tab 3': 'https://api.example.com/tab3',
};

const DEFAULT_ENDPOINT = 'https://api.example.com/default';

function TabContent({ activeTab }) {
  const [data, setData] = useState([]);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    const loadTabData = async () => {
      const endpoint = TAB_ENDPOINTS[activeTab] || DEFAULT_ENDPOINT;
      try {
        const result = await fetchJson(endpoint, { signal: controller.signal });
        if (!cancelled && result.ok && Array.isArray(result.data)) {
          setData(result.data);
        }
      } catch (error) {
        if (error?.name !== 'AbortError') {
          console.error('Failed to fetch tab content:', error);
        }
      }
    };

    loadTabData();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [activeTab]);

  return (
    <div>
      {data.map((item) => (
        <div key={item.id}>{item.name}</div>
      ))}
    </div>
  );
}

export default TabContent;
