import React, { useState } from 'react';
import { fetchJson } from '@/utils/request';
import { formatUtcDateTime } from '@/utils/formatters';

function MessagesMenu({ id }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [messages, setMessages] = useState([]);

  const handleClick = async () => {
    try {
      const result = await fetchJson(
        `${process.env.NEXT_PUBLIC_API_URL}/challenges/${id}/messages`,
        {
          method: 'GET',
          includeAuth: true,
        }
      );

      if (!result.ok) {
        return;
      }

      const list = Array.isArray(result.data)
        ? result.data
        : Array.isArray(result.data?.data)
          ? result.data.data
          : [];
      setMessages(list);
      setMenuOpen(true);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div>
      <div className="rounded-md bg-[#3B82F6] hover:bg-[#468dff]">
        <button type="button" onClick={handleClick} className="w-full">
          <span className="mx-auto my-auto flex h-10 items-center justify-center text-center text-lg font-semibold text-white">
            See Admin Messages
          </span>
        </button>
      </div>
      {menuOpen && (
        <div>
          {messages.map((message) => (
            <div
              key={
                message.id ||
                `${message.title || 'message'}-${message.createdAt || ''}-${message.content || ''}`
              }
            >
              <h3>{message.title || 'No title provided!'}</h3>
              <p>{message.content || 'No text provided!'}</p>
              <p>{formatUtcDateTime(message.createdAt, message.createdAt || '')}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MessagesMenu;
