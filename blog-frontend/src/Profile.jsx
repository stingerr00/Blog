import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Pencil, Check, X, LogOut } from 'lucide-react';


export default function Profile() {
  const [user, setUser] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isEditing, setIsEditing] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

    const fetchProfileData = async () => {
      try {
        const token = localStorage.getItem('token');
        
        if (!token) {
          navigate('/auth');
          return;
        }

        const response = await axios.get('api/users/me', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        setUser(response.data);

        setFirstName(response.data.first_name || '');
        setLastName(response.data.last_name || '');
        setBio(response.data.bio || '');
        setAvatarUrl(response.data.avatar_url || '');

        const postsResponse = await axios.get('api/posts/user/' + response.data.id);
        setUserPosts(postsResponse.data);
      } catch (err) {
        console.error("Ошибка загрузки профиля:", err);
        if (err.response?.status === 401) {
          localStorage.removeItem('token');
          navigate('/auth');
        }
      } finally {
        setLoading(false);
      }
    };


  useEffect(() => {
    fetchProfileData();
  }, []);

    const handleSaveProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        
        const response = await axios.put('api/users/me', 
          {
            first_name: firstName,
            last_name: lastName,
            bio: bio,
            avatar_url: avatarUrl
          },
          { headers: { 'Authorization': `Bearer ${token}` } }
        );
        
        setUser(response.data);
        setIsEditing(false);
        alert('Профиль успешно обновлен!');
      } catch (err) {
        console.error("Ошибка при сохранении профиля:", err);
        alert(err.response?.data?.detail || 'Не удалось обновить профиль');
      }
    };


  if (loading) return <div className='min-h-screen w-full flex items-center justify-center bg-[#0f172a] text-emerald-400 font-bold'>Загрузка профиля...</div>;

  if (!user) return <div className='min-h-screen w-full flex items-center justify-center bg-[#0f172a] text-emerald-400 font-bold'>Загрузка данных...</div>

  return (
    <div className='min-h-screen w-full bg-[#0f172a] text-slate-300 antialiased relative overflow-x-hidden'>

      <div className="fixed top-[-10%] left-[-10%] w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[150px] pointer-events-none z-0"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-[150px] pointer-events-none z-0"></div>

      <div className="max-w-4xl mx-auto px-6 pt-8 relative z-10 text-left">
        <Link to="/" className="text-sm font-semibold text-slate-400 hover:text-emerald-400 transition-colors">
          ← Вернуться в ленту
        </Link>
      </div>

      <main className='max-w-4xl mx-auto px-6 py-12 relative z-10 text-left'>
        <div className='bg-slate-900/40 border border-white/[0.04] backdrop-blur-md p-10 rounded-3xl shadow-2xl shadow-black/50'>

          <div className='grid grid-cols-1 md:grid-cols-3 gap-10 relative'>

            <div className='absolute top-0 right-0'>
              {!isEditing ? (
                <button
                 onClick={() => setIsEditing(true)}
                 className='p-2.5 text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-xl transition-all duration-200'
                 title='Редактировать профиль'
                >
                  <Pencil size={20} />
                </button>
              ) : (
                <div className='flex items-center gap-2'>
                  <button
                   onClick={handleSaveProfile}
                   className='p-2.5 text-emerald-400 hover:bg-emerald-500/10 rounded-xl transition-all duration-200'
                   title='Сохранить изменения'
                  >
                    <Check size={20} />
                  </button>
                  <button
                   onClick={() => {
                    setIsEditing(false);
                    setFirstName(user.first_name || '');
                    setLastName(user.last_name || '');
                    setBio(user.bio || '');
                    setAvatarUrl(user.avatar_url || '');
                   }}
                   className='p-2.5 text-red-400 hover:bg-red-500/10 rounded-xl transition-all duration-200'
                   title='Отменить'
                  >
                    <X size={20} />
                  </button>
                </div>
              )}
            </div>

            {/* ========================================================= */}
            {/* ЛЕВАЯ КОЛОНКА (Визитка: Аватарка, Юзернейм, Подписки)     */}
            {/* ========================================================= */}
            <div className='md:col-span-1 flex flex-col items-center text-center border-b md:border-b-0 md:border-r border-white/[0.06] pb-8 md:pb-0 md:pr-6'>

              <div className='w-32 h-32 rounded-full shadow-2xl shadow-black/50 border-2 border-white/[0.08] overflow-hidden flex items-center justify-center bg-slate-800 relative group mb-5'>
                {user.avatar_url ? (
                  <img src={user.avatar_url} alt="Аватар" className='w-full h-full object-cover' />
                ): (
                  <span className='text-4xl font-black text-emerald-400 uppercase select-none'>
                    {user.username[0]}
                  </span>
                )}
              </div>

              <h2 className='text-lg font-bold text-slate-400 mb-4 tracking-wide'>
                @{user.username}
              </h2>

              <div className='flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-slate-500 bg-black/20 px-4 py-2 rounded-xl border border-white/[0.02]'>
                <div>
                  <span className='text-white font-bold mr-1'>{user.following_count}</span> подписок
                </div>
                <div className='text-white/20'>|</div>
                <div>
                  <span className='text-emerald-400 font-bold mr-1'>{user.followers_count}</span> подписчиков
                </div>
              </div>
            </div>

            {/* ========================================================= */}
            {/* ПРАВАЯ КОЛОНКА (Информация: Имя, Фамилия, О себе)         */}
            {/* ========================================================= */}
            <div className='md:col-span-2 flex flex-col justify-start pt-2 md:pl-4'>

              {!isEditing ? (
                <>
                  <h1 className='text-3xl font-black text-white tracking-tight mb-6'>
                    {user.first_name || user.last_name
                      ? `${user.first_name || ''} ${user.last_name || ''}`.trim()
                      : 'Имя не указано'
                    }
                  </h1>

                  <div>
                    <h3 className='text-xs font-bold uppercase tracking-widest text-emerald-400/80 mb-3'>
                      О себе
                    </h3>
                    <p className='text-slate-300 text-base leading-relaxed whitespace-pre-line break-words bg-black/10 p-5 rounded-2xl border border-white/[0.02] min-h-[120px]'>
                      {user.bio || 'Здесь пока ничего нет. Расскажите о себе!'}
                    </p>
                  </div>
                </>
              ) : (
                <div className='space-y-5'>
                  <h3 className='text-xs font-bold uppercase tracking-widest text-emerald-400/80 mb-1'>
                    Редактирование профиля
                  </h3>

                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label className='block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5 pl-1'>Имя</label>
                      <input
                       type="text"
                       value={firstName}
                       onChange={(e) => setFirstName(e.target.value)}
                       placeholder='Ваше имя'
                       className='w-full px-4 py-2.5 bg-black/40 border border-white/[0.08] rounded-xl text-white text-sm focus:outline-none focus:border-emerald-500/50'
                      />
                    </div>
                  </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5 pl-1">Фамилия</label>
                      <input 
                        type="text" 
                        value={lastName} 
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Ваша фамилия"
                        className="w-full px-4 py-2.5 bg-black/40 border border-white/[0.08] rounded-xl text-white text-sm focus:outline-none focus:border-emerald-500/50"
                      />
                    </div>

                  <div>
                    <label className='block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5 pl-1'>Ссылка на аватарку (URL)</label>
                    <input
                     type="text"
                     value={avatarUrl}
                     onChange={(e) => setAvatarUrl(e.target.value)}
                     placeholder='https://example.com'
                     className='w-full px-4 py-2.5 bg-black/40 border border-white/[0.08] rounded-xl text-white text-sm focus:outline-none focus:border-emerald-500/50'
                    />
                  </div>

                  <div>
                    <label className='block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5 pl-1'>О себе</label>
                    <textarea
                     rows='4'
                     value={bio}
                     onChange={(e) => setBio(e.target.value)}
                     placeholder='Расскажите о своих увлечениях, работе или блоге...'
                     className='w-full px-4 py-3 bg-black/40 border border-white/[0.08] rounded-xl text-slate-300 text-sm focus:outline-none focus:border-emerald-500/50 resize-none leading-relaxed'
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>

              <div className='mt-12'>
                <h2 className='text-xl font-black text-white mb-6 tracking-tight'>
                  Последние публикации автора
                </h2>

                {userPosts.length === 0 ?(
                  <div className='p-8 text-center bg-slate-900/20 border border-white/[0.04] rounded-2xl text-slate-500 text-sm'>
                    Вы ещё не создали ни одной публикации.
                  </div>
                ) : (
                  <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
                    {userPosts.slice(0, 3).map((post) => (
                      <div
                       key={post.id}
                       className='flex flex-col justify-between p-6 bg-slate-900/40 border border-white/[0.04] backdrop-blur-sm rounded-2xl hover:-translate-y-1 hover:border-slate-700/60 hover:shadow-lg transition-all duration-300 group text-left'
                      >
                        <div>
                          <h3 className='text-base font-bold text-white mb-2 grop-hover:text-emerald-400 transition-colors line-clamp-1 overflow-hidden text-ellipsis'>
                            <Link to={`/posts/${post.id}`} className='hover:underline'>
                              {post.title}
                            </Link>
                          </h3>
                          <p className='text-slate-400 text-xs leading-relaxed mb-4 line-clamp-3 overflow-hidden text-ellispis'>
                            {post.content}
                          </p>
                        </div>

                        <div className='text-[10px] text-slate-500 font-medium tracking-wide pt-3 border-t border-white/[0.04]'>
                          {new Date(post.created_at).toLocaleDateString('ru-RU', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
      </main>
    </div>
  )
}