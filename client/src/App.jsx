import { useState, useEffect, useRef } from 'react';
import { useSocket } from './socket.js';

export default function App() {
  const [username, setUsername] = useState('');
  const [message, setMessage] = useState('');
  const [isLogin, setIsLogin] = useState(true);

  const { isConnected, messages, users, typingUsers, connect, sendMessage, setTyping } = useSocket();
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (username.trim()) {
      connect(username);
      setIsLogin(false);
    }
  };

  if (isLogin) {
    return (
      <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
        {/* Background Blobs */}
        <div className="absolute inset-0">
          <div className="absolute w-96 h-96 bg-purple-500 rounded-full blur-3xl opacity-60 animate-blob top-10 left-10"></div>
          <div className="absolute w-96 h-96 bg-pink-500 rounded-full blur-3xl opacity-60 animate-blob animation-delay-2000 bottom-10 right-10"></div>
          <div className="absolute w-80 h-80 bg-blue-500 rounded-full blur-3xl opacity-50 animate-blob animation-delay-4000 top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"></div>
        </div>

        <div className="relative z-10 bg-white bg-opacity-10 backdrop-blur-xl rounded-3xl shadow-2xl p-16 max-w-md w-full border border-white border-opacity-30">
          <h1 className="text-8xl font-bold text-white text-center mb-8 tracking-tight">Chat</h1>
          <p className="text-2xl text-white text-center mb-12 opacity-90">Join the conversation</p>
          
          <form onSubmit={handleLogin}>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Your name"
              className="w-full px-8 py-6 text-2xl text-center text-white bg-white bg-opacity-20 rounded-2xl border-2 border-white border-opacity-40 placeholder-white placeholder-opacity-70 focus:outline-none focus:ring-4 focus:ring-pink-400 mb-8"
              autoFocus
            />
            <button className="w-full py-6 text-2xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 rounded-2xl hover:from-pink-600 hover:to-purple-700 transform hover:scale-105 transition duration-300 shadow-2xl text-white">
              Enter Chat
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex bg-gray-900 text-white">
      <div className="w-80 bg-gradient-to-b from-purple-900 to-indigo-900 p-8 flex flex-col">
        <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-pink-400 to-blue-400 bg-clip-text text-transparent">ChatApp</h1>
        <div className="flex-1">
          <p className="text-sm text-purple-300 mb-4">Online ({users.length})</p>
          {users.map(u => (
            <div key={u.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-white hover:bg-opacity-10">
              <div className="w-3 h-3 bg-green-400 rounded-full"></div>
              <span>{u.username}{u.username === username && " (You)"}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col">
        <div className="flex-1 overflow-y-auto p-8 space-y-4">
          {messages.map(m => (
            <div key={m.id} className={`flex ${m.username === username ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-xs px-6 py-4 rounded-3xl ${m.username === username ? 'bg-purple-600' : 'bg-gray-700'}`}>
                {m.username !== username && <p className="text-pink-400 text-xs font-bold">{m.username}</p>}
                <p>{m.message}</p>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={(e) => { e.preventDefault(); if(message.trim()){ sendMessage(message); setMessage(''); } }} className="p-6 bg-gray-800">
          <div className="flex gap-4">
            <input
              value={message}
              onChange={(e) => { setMessage(e.target.value); setTyping(e.target.value.length > 0); }}
              placeholder="Type a message..."
              className="flex-1 px-6 py-4 rounded-full bg-gray-700 focus:outline-none focus:ring-4 focus:ring-purple-500"
            />
            <button className="px-8 py-4 bg-gradient-to-r from-pink-600 to-purple-600 rounded-full font-bold hover:scale-105 transition">
              Send
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}