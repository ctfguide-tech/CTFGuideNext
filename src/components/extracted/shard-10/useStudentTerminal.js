import { useEffect, useRef, useState } from 'react';
import io from 'socket.io-client';

export function useStudentTerminal(challenge) {
  const [session, setSession] = useState(null);
  const socketRef = useRef(null);

  useEffect(() => {
    const socket = io('https://kana-server.ctfguide.com');
    socketRef.current = socket;
    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  // The gateway has no shell password. Use the assignment session identifier
  // for submission tracking, never its WebSocket ticket or account token.
  const identifier = session && session.challengeId === challenge?.id ? session.sessionId : '...';
  const emitDataAsk = () => {
    if (identifier !== '...') socketRef.current?.emit('data_ask', { whoami: identifier });
  };

  return { setSession, identifier, emitDataAsk };
}
