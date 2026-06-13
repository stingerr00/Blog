import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function UserProfile() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [followersCount, setFollowersCount] = useState(0);
  
  const [isSubscribed, setIsSubscribed] = useState(false);

    const fetchUserProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          navigate('/auth');
          return;
        }

        const meResponse = await axios.get('api/users/me', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const myId = meResponse.data.id;

        if (String(id) === String(myId)) {
          navigate('/profile', { replace: true });
          return;
        }

        const userResponse = await axios.get('api/users/' + id, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const targetUser = userResponse.data;
        setUser(targetUser);

        setFollowersCount(targetUser.followers_count);

        setIsSubscribed(targetUser.is_subscribed);

        const amISubscribed = meResponse.data.following_ids?.includes(targetUser.id) || false;

        const postsResponse = await axios.get('api/posts/user/' + id);
        setUserPosts(postsResponse.data);

      } catch (err) {
        console.error("Ошибка загрузки профиля:", err);
        if (err.response?.status === 404) {
          setUser(null);
        }
        if (err.response?.status === 401) {
          localStorage.removeItem('token');
          navigate('/auth');
        }
      } finally {
        setLoading(false);
      }
    };



  useEffect(() => {
    fetchUserProfile();
  }, [id]);

  const handleToggleSubscribe = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('api/users/' + id + '/subscribe', {},
        {
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );

      if (response.data.status === 'subscribed') {
        setIsSubscribed(true);
        setFollowersCount(prev => prev + 1);
      } else {
        setIsSubscribed(false);
        setFollowersCount(prev => prev - 1);
      }
    } catch (err) {
      console.error("Ошибка при подписке:", err);
      alert(err.response?.data?.detail || "Не удалось изменить статус подписки")
    }
  };

  if (loading) return <div className="min-h-screen w-full flex items-center justify-center bg-[#0f172a] text-emerald-400 font-bold">Загрузка профиля...</div>;
  if (!user) return <div className="min-h-screen w-full flex items-center justify-center bg-[#0f172a] text-slate-400">Пользователь не найден</div>;

  return (
    <div className="min-h-screen w-full bg-[#0f172a] text-slate-300 antialiased relative overflow-x-hidden">
      
      <div className="fixed top-[-10%] left-[-10%] w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[150px] pointer-events-none z-0"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-[150px] pointer-events-none z-0"></div>

      <div className="max-w-4xl mx-auto px-6 pt-8 relative z-10 text-left">
        <Link to="/" className="text-sm font-semibold text-slate-400 hover:text-emerald-400 transition-colors">
          ← Вернуться в ленту
        </Link>
      </div>

      <main className="max-w-4xl mx-auto px-6 py-12 relative z-10 text-left">
        
        <div className="bg-slate-900/40 border border-white/[0.04] backdrop-blur-md p-10 rounded-3xl shadow-2xl shadow-black/50">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 relative">
            
            <div className="md:col-span-1 flex flex-col items-center text-center border-b md:border-b-0 md:border-r border-white/[0.06] pb-8 md:pb-0 md:pr-6">
              
              <div className="w-32 h-32 rounded-full shadow-2xl shadow-black/50 border-2 border-white/[0.08] overflow-hidden flex items-center justify-center bg-slate-800 mb-5">
                {user.avatar_url ? (
                  <img src={user.avatar_url} alt="Аватар" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-4xl font-black text-emerald-400 uppercase select-none">{user.username?.slice(0, 1)}</span>
                )}
              </div>

              <h2 className="text-lg font-bold text-slate-400 mb-4">@{user.username}</h2>

              <button 
                onClick={handleToggleSubscribe}
                className={`w-full py-2.5 mb-6 text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-200 select-none ${
                  isSubscribed 
                    ? 'bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700/50 hover:text-white' 
                    : 'bg-emerald-400 text-slate-900 hover:bg-emerald-300 shadow-lg shadow-emerald-500/10 active:scale-[0.98]'
                }`}
              >
                {isSubscribed ? 'Вы подписаны' : 'Подписаться'}
              </button>

              <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-slate-500 bg-black/20 px-4 py-2 rounded-xl border border-white/[0.02]">
                <div>
                  <span className="text-white font-bold mr-1">{user.following_count}</span> подписок
                  </div>
                <div className="text-white/20">|</div>
                <div>
                  <span className="text-emerald-400 font-bold mr-1">{followersCount}</span> подписчиков
                  </div>
              </div>
            </div>

            <div className="md:col-span-2 flex flex-col justify-start pt-2 md:pl-4">
              <h1 className="text-3xl font-black text-white tracking-tight mb-6">
                {user.first_name || user.last_name ? `${user.first_name || ''} ${user.last_name || ''}`.trim() : 'Блогер'}
              </h1>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-emerald-400/80 mb-3">О себе</h3>
                <p className="text-slate-300 text-base leading-relaxed whitespace-pre-line break-words bg-black/10 p-5 rounded-2xl border border-white/[0.02] min-h-[120px]">
                  {user.bio || 'Этот автор еще ничего не рассказал о себе.'}
                </p>
              </div>
            </div>

          </div>
        </div>

        <div className="mt-12">
          <h2 className="text-xl font-black text-white mb-6 tracking-tight">Последние публикации автора</h2>
          {userPosts.length === 0 ? (
            <div className="p-8 text-center bg-slate-900/20 border border-white/[0.04] rounded-2xl text-slate-500 text-sm">У этого автора пока нет публикаций.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {userPosts.slice(0, 3).map((post) => (
                <div key={post.id} className="flex flex-col justify-between p-6 bg-slate-900/40 border border-white/[0.04] backdrop-blur-sm rounded-2xl hover:-translate-y-1 hover:border-slate-700/60 hover:shadow-lg transition-all duration-300 group text-left">
                  <div>
                    <h3 className="text-base font-bold text-white mb-2 group-hover:text-emerald-400 transition-colors line-clamp-1 overflow-hidden text-ellipsis">
                      <Link to={`/posts/${post.id}`} className="hover:underline">{post.title}</Link>
                    </h3>
                    <p className="text-slate-400 text-xs leading-relaxed mb-4 line-clamp-3 overflow-hidden text-ellipsis">{post.content}</p>
                  </div>
                  <div className="text-[10px] text-slate-500 font-medium tracking-wide pt-3 border-t border-white/[0.04]">
                    {new Date(post.created_at).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </main>
    </div>
  );
}