import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Plus, Search, SlidersHorizontal, Heart } from 'lucide-react';


export default function Blog({ onLogout, currentUser }) {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');

    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [sortOrder, setSortOrder] = useState('new');
    const [allCategories, setAllCategories] = useState([]);
    const [selectedFilterCatIds, setSelectedFilterCatIds] = useState([]);


    
    const fetchPosts = async () => {
        setLoading(true);
        try {
        const token = localStorage.getItem('token');
        const baseUrl = activeTab === 'all' 
            ? 'api/posts'
            : 'api/posts/subscriptions';

        const params = new URLSearchParams();
        
        params.append('sort', sortOrder);

        if (searchQuery && searchQuery.trim()) {
            params.append('search', searchQuery.trim());
        }

        if (selectedFilterCatIds.length > 0) {
            selectedFilterCatIds.forEach(id => {
            params.append('category_ids', id);
            });
        }

        const finalUrl = `${baseUrl}?${params.toString()}`;

        const response = await axios.get(finalUrl, {
            headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        });

        setPosts(response.data);
        } catch (err) {
        if (!axios.isCancel(err)) {
            console.error('Ошибка при загрузке постов:', err);
        }
        } finally {
        setLoading(false);
        }
    };

    useEffect(() => {
        const fetchCats = async () => {
        try {
            const res = await axios.get('api/categories');
            setAllCategories(res.data);
        } catch (err) {
            console.error("Не удалось загрузить категории для сайдбара", err);
        }
        };
        fetchCats();
    }, []);

    useEffect(() => {
        fetchPosts();
    }, [activeTab, sortOrder, selectedFilterCatIds]);

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
        fetchPosts();
        }, 300);
        return () => clearTimeout(delayDebounceFn);
    }, [searchQuery]);

    const handleToggleFilterCategory = (catId) => {
        if (selectedFilterCatIds.includes(catId)) {
        setSelectedFilterCatIds(selectedFilterCatIds.filter(id => id !== catId));
        } else {
        setSelectedFilterCatIds([...selectedFilterCatIds, catId]);
        }
    };


    return (
        <div className='min-h-screen w-full bg-[#0f172a] text-slate-300 antialiased'>

            <div className='fixed top-[-10%] left-[-10%] w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[150px] pointer-events-none z-0'></div>
            <div className="fixed bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-[150px] pointer-events-none z-0"></div>

            <header className="sticky top-0 z-50 bg-slate-900/60 backdrop-blur-md border-b border-white/[0.05] flex items-center justify-between py-6 px-8">
                <h1 className="text-xl font-extrabold text-white tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                    MIND<span className="text-emerald-400">FLOW</span>
                </h1>

                <div className="flex items-center gap-10">
                    <nav className="flex items-center gap-8 text-xs font-bold uppercase tracking-widest">
                        <Link to="/" className="text-emerald-400 hover:text-emerald-200 transition-colors">
                            Лента
                        </Link>

                        <Link to="/profile" className="text-slate-400 hover:text-white transition-colors">
                            Профиль
                        </Link>

                        <Link to="/subscriptions" className="text-slate-400 hover:text-white transition-colors">
                            Подписки
                        </Link>
                    </nav>

                    {currentUser && (
                        <span className='text-xs bg-white/[0.04] border border-white/[0.08] text-slate-300 px-3 py-1.5 rounded-xl font-bold tracking-wide'>
                            @{currentUser.username}
                        </span>
                    )}

                    <button
                    onClick={onLogout}
                    className="px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-300 bg-slate-800/40 border border-slate-700/50 rounded-xl hover:text-white transition-all duration-200"
                    >
                        Выйти
                    </button>
                </div>
                </header>

            <main className='max-w-6xl mx-auto px-6 py-12'>
                <h1 className='text-4xl font-black text-white mb-8 tracking-tight text-left'>
                    Свежие публикации
                </h1>

                <div className='flex items-center gap-2 mb-8 border-b border-white/[0.04] pb-4 text-left'>
                    
                    <button
                     type='button'
                     onClick={() => setActiveTab('all')}
                     className={`px-5 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-200 select-none ${
                        activeTab === 'all'
                            ? 'bg-emerald-400 text-slate-900 font-black shadow-lg shadow-emerald-500/10'
                            : 'text-slate-400 hover:text-white bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.04]'
                     }`}
                    >
                        Все публикации
                    </button>

                    <button
                     type='button'
                     onClick={() => setActiveTab('subs')}
                     className={`px-5 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-200 select-none ${
                        activeTab === 'subs'
                            ? 'bg-emerald-400 text-slate-900 font-black shadow-lg shadow-emerald-500/10'
                            : 'text-slate-400 hover:text-white bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.04]'
                     }`}
                    >
                        Мои подписки
                    </button>
                </div>

                <div className="w-full flex items-center gap-4 mb-8 text-left animate-fadeIn">
                    <div className="relative w-full flex items-center group">
                    <Search size={18} className="absolute left-4 text-slate-500 group-focus-within:text-emerald-400 transition-colors pointer-events-none" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Поиск публикаций по названию или автору @username..."
                        className="w-full pl-12 pr-4 py-3 bg-slate-900/40 border border-white/[0.04] backdrop-blur-md rounded-2xl text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all text-sm leading-relaxed shadow-xl shadow-black/20"
                    />
                    {searchQuery && (
                        <button onClick={() => setSearchQuery('')} className="absolute right-4 text-slate-500 hover:text-white transition-colors text-sm font-bold">×</button>
                    )}
                    </div>

                    <button
                     type="button"
                     onClick={() => setIsSidebarOpen(true)} 
                     className="p-3 bg-slate-900/40 border border-white/[0.04] backdrop-blur-md text-slate-400 hover:text-emerald-400 rounded-2xl transition-all duration-200 shadow-xl shadow-black/20 shrink-0 cursor-pointer hover:scale-[1.03] active:scale-[0.97]"
                     title='Открыть фильтры и сортировку'
                    >
                        <SlidersHorizontal size={20} />
                    </button>
                </div>

                {/* 3. ИЗОЛИРОВАННАЯ ЗОНА ЗАГРУЗКИ И ВЫВОДА ЛЕНТЫ ПОСТОВ */}
                {loading ? (
                    <div className="py-20 text-center text-emerald-400 font-bold animate-pulse">
                    Обновление ленты публикаций...
                    </div>
                ) : posts.length === 0 ? (
                    <div className="p-12 text-center bg-slate-900/20 border border-white/[0.04] rounded-2xl text-slate-500 text-sm max-w-xl mx-auto mt-8 backdrop-blur-sm">
                    <span className="text-2xl block mb-3">📭</span>
                    {activeTab === 'all' 
                        ? 'В блоге еще нет ни одной публикации. Будьте первыми!' 
                        : 'В вашей ленте подписок пока пусто. Подпишитесь на интересных авторов в общей ленте!'}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-fadeIn">
                    {posts.map((post) => (
                        <div 
                         key={post.id} 
                         className="flex flex-col justify-between p-6 bg-slate-900/40 border border-white/[0.04] backdrop-blur-sm rounded-3xl hover:-translate-y-1.5 hover:border-slate-700/50 hover:shadow-2xl hover:shadow-emerald-500/5 transition-all duration-300 group text-left"
                        >
                        <div>
                        <div className="flex items-center gap-2 mb-4">
                            <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2.5 py-1 rounded-lg font-bold tracking-wide uppercase border border-emerald-500/20">
                            @{post.author?.username}
                            </span>
                            <span className="text-[10px] text-slate-500 font-medium">
                            {new Date(post.created_at).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}
                            </span>
                        </div>

                        <h2 className="text-xl font-bold text-white mb-3 group-hover:text-emerald-400 transition-colors line-clamp-1 overflow-hidden text-ellipsis">
                            <Link to={`/posts/${post.id}`} className="hover:underline">
                            {post.title}
                            </Link>
                        </h2>
                        
                        <p className="text-slate-400 text-sm leading-relaxed mb-6 line-clamp-3 overflow-hidden text-ellipsis">
                            {post.content}
                        </p>
                        </div>

                        {post.categories && post.categories.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-4 select-none">
                            {post.categories.map((cat) => (
                            <span
                                key={cat.id}
                                className="px-2 py-0.5 text-[10px] font-bold text-slate-400 bg-white/[0.02] border border-white/[0.04] rounded-md tracking-wide shrink-0"
                            >
                                {cat.display_name}
                            </span>
                            ))}
                        </div>
                        )}


                        <div className="flex items-center justify-between pt-4 border-t border-white/[0.04]">
                        <Link 
                            to={`/posts/${post.id}`} 
                            className="text-xs font-bold uppercase tracking-wider text-emerald-400/80 hover:text-emerald-400 transition-colors"
                        >
                            Читать далее →
                        </Link>

                        {post.likes_count > 0 && (
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 select-none">
                        <Heart size={13} className="text-rose-500/60" fill="currentColor" />
                        <span>{post.likes_count}</span>
                        </div>
                        )}
                        </div>
                    </div>
                    ))}
                    </div>
                )}
                
            </main>

            <Link
             to="/post/create"
             className='fixed bottom-8 right-8 w-14 h-14 bg-emerald-400 hover:bg-emerald-300 text-slate-900 rounded-full flex items-center justify-center text-3xl font-light shadow-2xl shadow-emerald-500/20 hover:shadow-emerald-500/40 transition-all duration-300 hover:scale-110 hover:rotate-90 active:scale-95 z-50'
            >
                <Plus size={24} className='stroke-[3]' />
            </Link>

                {/* ========================================================= */}
                {/* ВЫЕЗЖАЮЩИЙ БОКОВОЙ САЙДБАР ФИЛЬТРОВ (DRAWER)             */}
                {/* ========================================================= */}
                <div 
                    onClick={() => setIsSidebarOpen(false)}
                    className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity duration-300 text-left ${
                    isSidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                    }`}
                />

                <div className={`fixed top-0 right-0 h-screen w-80 bg-slate-900/80 border-l border-white/[0.06] backdrop-blur-xl z-50 p-6 flex flex-col justify-between shadow-2xl transition-transform duration-300 ease-out text-left ${
                    isSidebarOpen ? 'translate-x-0' : 'translate-x-full'
                }`}>
                    <div>
                    <div className="flex items-center justify-between mb-8 border-b border-white/[0.04] pb-4">
                        <h3 className="text-sm font-black text-white uppercase tracking-wider">Фильтры ленты</h3>
                        <button 
                        onClick={() => setIsSidebarOpen(false)}
                        className="text-slate-500 hover:text-white transition-colors text-lg font-bold cursor-pointer"
                        >
                        ×
                        </button>
                    </div>

                    <div className="mb-8">
                        <label className="block text-[10px] font-bold uppercase tracking-widest text-emerald-400/80 mb-3">Хронология</label>
                        <div className="grid grid-cols-2 gap-2">
                        <button
                            type="button"
                            onClick={() => setSortOrder('new')}
                            className={`py-2 text-[11px] font-bold rounded-xl transition-all cursor-pointer uppercase tracking-wider ${
                            sortOrder === 'new' ? 'bg-emerald-400 text-slate-900 font-black shadow-lg' : 'bg-white/[0.02] text-slate-400 border border-white/[0.04]'
                            }`}
                        >
                            Свежие
                        </button>
                        <button
                            type="button"
                            onClick={() => setSortOrder('old')}
                            className={`py-2 text-[11px] font-bold rounded-xl transition-all cursor-pointer uppercase tracking-wider ${
                            sortOrder === 'old' ? 'bg-emerald-400 text-slate-900 font-black shadow-lg' : 'bg-white/[0.02] text-slate-400 border border-white/[0.04]'
                            }`}
                        >
                            Старые
                        </button>
                        </div>
                    </div>

                    <div>
                        <label className="block text-[10px] font-bold uppercase tracking-widest text-emerald-400/80 mb-3">Категории контента</label>
                        <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1 border-t border-b border-white/[0.02] py-3 custom-scrollbar">
                        {allCategories.map((cat) => {
                            const isChecked = selectedFilterCatIds.includes(cat.id);
                            return (
                            <label 
                                key={cat.id} 
                                className="flex items-center justify-between p-2.5 bg-black/20 hover:bg-black/40 border border-white/[0.02] rounded-xl cursor-pointer select-none transition-colors group"
                            >
                                <span className="text-xs font-semibold text-slate-300 group-hover:text-white transition-colors">
                                {cat.display_name}
                                </span>
                                <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => handleToggleFilterCategory(cat.id)}
                                className="w-4 h-4 rounded border-white/[0.1] bg-slate-950 text-emerald-400 focus:ring-0 focus:ring-offset-0 accent-emerald-400 cursor-pointer"
                                />
                            </label>
                            );
                        })}
                        </div>
                    </div>
                    </div>

                    {(selectedFilterCatIds.length > 0 || sortOrder !== 'new') && (
                    <button
                        onClick={() => {
                        setSelectedFilterCatIds([]);
                        setSortOrder('new');
                        setIsSidebarOpen(false);
                        }}
                        className="w-full py-3 text-[10px] font-bold uppercase tracking-wider text-red-400 bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 rounded-xl transition-all cursor-pointer"
                    >
                        Сбросить все фильтры
                    </button>
                    )}
        </div>

        </div>
    )
}