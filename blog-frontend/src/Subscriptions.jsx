import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { UserMinus, Users, UserCheck } from 'lucide-react';

export default function Subscriptions() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [subTab, setSubTab] = useState('following'); 

  const fetchLists = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) { navigate('/auth'); return; }

      const response = await axios.get('api/users/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setUser(response.data);
    } catch (err) {
      console.error("Ошибка загрузки списков:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLists();
  }, []);

  const handleUnsubscribe = async (authorId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post('api/users/' + authorId + '/subscribe', {}, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchLists();
    } catch (err) {
      alert("Не удалось отписаться");
    }
  };

  if (loading) return <div className="min-h-screen w-full flex items-center justify-center bg-[#0f172a] text-emerald-400 font-bold">Загрузка списков...</div>;
  if (!user) return null;

  const currentList = subTab === 'following' ? (user.following || []) : (user.followers || []);

  return (
    <div className="min-h-screen w-full bg-[#0f172a] text-slate-300 antialiased relative overflow-x-hidden">
      
      <div className="fixed top-[-10%] right-[-10%] w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[150px] pointer-events-none z-0"></div>
      <div className="fixed bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-[150px] pointer-events-none z-0"></div>

      <div className="max-w-4xl mx-auto px-6 pt-8 relative z-10 text-left">
        <Link to="/" className="text-sm font-semibold text-slate-400 hover:text-emerald-400 transition-colors">
          ← Вернуться в ленту
        </Link>
      </div>

      <main className="max-w-4xl mx-auto px-6 py-12 relative z-10 text-left">
        <h1 className="text-3xl font-black text-white mb-8 tracking-tight flex items-center gap-3">
          <Users className="text-emerald-400" size={32} /> Управление аудиторией
        </h1>

        <div className="flex items-center gap-2 mb-8 border-b border-white/[0.04] pb-4">
          <button
            onClick={() => setSubTab('following')}
            className={`px-5 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all ${
              subTab === 'following' ? 'bg-emerald-400 text-slate-900 font-black shadow-lg' : 'text-slate-400 bg-white/[0.02]'
            }`}
          >
            Мои подписки ({user.following_count})
          </button>
          <button
            onClick={() => setSubTab('followers')}
            className={`px-5 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all ${
              subTab === 'followers' ? 'bg-emerald-400 text-slate-900 font-black shadow-lg' : 'text-slate-400 bg-white/[0.02]'
            }`}
          >
            Мои подписчики ({user.followers_count})
          </button>
        </div>

        {currentList.length === 0 ? (
          <div className="p-12 text-center bg-slate-900/20 border border-white/[0.04] rounded-2xl text-slate-500 text-sm backdrop-blur-sm">
            {subTab === 'following' 
              ? 'Вы еще ни на кого не подписаны.' 
              : 'У вас пока нет подписчиков. Публикуйте больше крутых постов, чтобы привлечь аудиторию!'}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {currentList.map((u) => (
              <div key={u.id} className="flex items-center justify-between p-4 bg-slate-900/40 border border-white/[0.04] backdrop-blur-sm rounded-2xl group hover:border-white/[0.08] transition-all">
                
                <Link to={`/user/${u.id}`} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-800 border border-white/[0.06] flex items-center justify-center font-bold text-emerald-400 text-sm uppercase overflow-hidden">
                    {u.avatar_url ? <img src={u.avatar_url} alt="Аватар" className="w-full h-full object-cover" /> : u.username.slice(0, 1)}
                  </div>
                  <div className="flex flex-col text-left">
                    <span className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">@{u.username}</span>
                    <span className="text-xs text-slate-500">{u.first_name ? `${u.first_name} ${u.last_name || ''}` : 'Блогер'}</span>
                  </div>
                </Link>

                {subTab === 'following' ? (
                  <button
                    onClick={() => handleUnsubscribe(u.id)}
                    className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all"
                    title="Отписаться"
                  >
                    <UserMinus size={18} />
                  </button>
                ) : (
                  <div className="p-2 text-emerald-500 bg-emerald-500/5 rounded-xl border border-emerald-500/10" title="Ваш подписчик">
                    <UserCheck size={18} />
                  </div>
                )}

              </div>
            ))}
          </div>
        )}

      </main>
    </div>
  );
}