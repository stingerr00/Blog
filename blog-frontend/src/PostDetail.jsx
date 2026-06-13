import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, createMemoryRouter } from 'react-router-dom';
import axios from 'axios';
import { Pencil, Trash2, Check, X, Heart } from 'lucide-react';


export default function PostDetail() {
    const { id } = useParams();

    const navigate = useNavigate();

    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [currentUser, setCurrentUser] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editTitle, setEditTitle] = useState('');
    const [editContent, setEditContent] = useState('');

    const [commentText, setCommentText] = useState('');
    const [replyText, setReplyText] = useState('');
    const [activeReplyId, setActiveReplyId] = useState(null);
    const [editingCommentId, setEditingCommentId] = useState(null);
    const [editText, setEditText] = useState('');

    const [allCategories, setAllCategories] = useState([]);
    const [editCategoryIds, setEditCategoryIds] = useState([]);

    const currentUserId = currentUser?.id || null;

    const fetchPostAndUser = async () => {
        try {
            const token = localStorage.getItem('token');

            const postResponse = await axios.get('/api/posts/' + id, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setPost(postResponse.data);
            setEditTitle(postResponse.data.title);
            setEditContent(postResponse.data.content);
            
            const currentCatIds = postResponse.data.categories?.map(c => c.id) || [];
            setEditCategoryIds(currentCatIds);

            const catResponse = await axios.get('/api/categories');
            setAllCategories(catResponse.data);

            if (token) {
                const userResponse = await axios.get('/api/users/me', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                setCurrentUser(userResponse.data);
            }
        } catch (err) {
            console.error("Ошибка загрузки данных:", err);
            setError(err.response?.data?.detail || 'Произошла ошибка при загрузке');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPostAndUser();
    }, [id]);

    const handleToggleLike = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(`/api/posts/${id}/like`, {}, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            setPost({
                ...post,
                likes_count: response.data.likes_count,
                is_liked: response.data.status === 'liked'
            });
        } catch (err) {
            console.error("Ошибка при переключении лайка:", err)
        }
    }

    const handleDelete = async () => {
        if (!window.confirm('Вы уверены, что хотите удалить этот пост?')) return;
        
        try {
        const token = localStorage.getItem('token');
        const response = await axios.delete('/api/posts/' + id, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.status === 204 || response.status === 200) {
            navigate('/');
        }
        } catch (err) {
        if (err.response?.status === 204) {
            navigate('/');
            return;
        }

        console.error("Ошибка при удалении:", err);
        alert(err.response?.data?.detail || 'Не удалось удалить пост');
        }
    };

    const handleToggleEditCategory = (catId) => {
        if (editCategoryIds.includes(catId)) {
        setEditCategoryIds(editCategoryIds.filter(id => id !== catId));
        } else {
        if (editCategoryIds.length >= 4) {
            alert('Максимально можно выбрать только 4 категории');
            return;
        }
        setEditCategoryIds([...editCategoryIds, catId]);
        }
    };



    const handleSaveUpdate = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.put('/api/posts/' + id,
                { title: editTitle, content: editContent, category_ids: editCategoryIds },
                { headers: { 'Authorization': `Bearer ${token}` }}
            );
            setPost(response.data);
            setIsEditing(false);
        } catch (err) {
            alert(err.response?.data?.detail || 'Не удалось обновить пост');
        }
    };

    const handleSendComment = async (e) => {
        e.preventDefault();
        if (!commentText.trim()) return;

        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(`/api/posts/${id}/comments`,
                { content: commentText, parent_id: null },
                { headers: { 'Authorization': `Bearer ${token}` } }
            );

            setPost({ ...post, comments: [...post.comments, response.data] });
            setCommentText('');
        } catch (err) {
            console.error("Ошибка отправки комментария:", err);
            alert(err.response?.data?.detail || "Не удалось отправить комментарий");
        }
    };

    const handleSendReply = async (parentId) => {
        if (!replyText.trim()) return;

        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(`/api/posts/${id}/comments`,
                { content: replyText, parent_id: parentId },
                { headers: { 'Authorization': `Bearer ${token}` } }
            );

            const updatedComments = post.comments.map(c => {
                if (c.id == parentId) {
                    return { ...c, replies: [...c.replies, response.data] };
                }
                return c;
            });

            setPost({ ...post, comments: updatedComments });
            setReplyText('');
            setActiveReplyId(null);
        } catch (err) {
            console.error("Ошибка отправки ответа:", err)
            alert(err.response?.data?.detail || "Не удалось отправить ответ");
        }
    };

    const handleDeleteComment = async (commentId, parentId = null) => {
        if (!window.confirm("Удалить этот комментарий?")) return;

        try {
            const token = localStorage.getItem('token');
      await axios.delete(`/api/comments/${commentId}`,{
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (parentId) {
        const updatedComments = post.comments.map(c => {
            if (c.id == parentId) {
                return { ...c, replies: c.replies.filter(r => r.id !== commentId) };
            }
            return c;
        });
        setPost({ ...post, comments: updatedComments });
      } else {
        setPost({ ...post, comments: post.comments.filter(c => c.id !== commentId) });
      }
        } catch (err) {
            console.error("Ошибка удаления комментария:", err);
            alert(err.response?.data?.detail || "Не удалось удалить комментарий");
        }
    };

    const handleSaveEditComment = async (commentId, parentId = null) => {
        if (!editText.trim()) return;
        try {
            const token = localStorage.getItem('token');
            const response = await axios.put(`/api/comments/${commentId}`,
                { content: editText },
                { headers: { 'Authorization': `Bearer ${token}` } }
            );

            if (parentId !== null && parentId !== undefined) {
                const updated = post.comments.map(c => {
                    if (c.id === parentId) {
                        const safeReplies = c.replies || [];
                        return { ...c, replies: safeReplies.map(r => r.id === commentId ? response.data : r) };
                    }
                    return c;
                });
                setPost({ ...post, comments: updated });
            } else {
                const updated = post.comments.map(c => c.id === commentId ? response.data : c);
                setPost({ ...post, comments: updated });
            }
            setEditingCommentId(null);
        } catch (err) {
            console.error("Ошибка при изменении комментария:", err);
            alert("Не удалось изменить комментарий");
        }
    };

    if (loading) {
        return (
            <div className='min-h-screen w-full flex items-center justify-center bg-[#0f172a] text-emerald-400 font-bold'>
                Загрузка публикации...
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#0f172a] text-slate-300 gap-4">
                <div className='text-red-400 font-medium text-lg'>⚠️ {error}</div>
                <Link to={'/'} className='text-emerald-400 hover:underline text-sm'>Вернуться на главную</Link>
            </div>
        );
    }

      return (
        <div className="min-h-screen w-full bg-[#0f172a] text-slate-300 antialiased relative overflow-x-hidden">
        
        <div className="fixed top-[-10%] right-[-10%] w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[150px] pointer-events-none z-0"></div>
        <div className="fixed bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-[150px] pointer-events-none z-0"></div>

        <div className="max-w-4xl mx-auto px-6 pt-8 relative z-10 text-left">
            <Link to="/" className="text-sm font-semibold text-slate-400 hover:text-emerald-400 transition-colors flex items-center gap-2">
            ← Назад в ленту
            </Link>
        </div>

        <main className="max-w-4xl mx-auto px-6 py-12 relative z-10 text-left">
            
            <article className="bg-slate-900/40 border border-white/[0.04] backdrop-blur-md p-10 rounded-3xl shadow-2xl shadow-black/50">
            
            <div className="flex flex-wrap items-center justify-between gap-6 border-b border-white/[0.06] pb-6 mb-8">
                
                <div className="flex items-center gap-3">
                <Link 
                    to={`/user/${post.user_id}`} 
                    className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-black flex items-center justify-center text-sm uppercase select-none hover:scale-105 transition-transform overflow-hidden shadow-md shadow-black/20"
                >
                    {post.author?.avatar_url ? (
                    <img src={post.author.avatar_url} alt="Аватар" className="w-full h-full object-cover" />
                    ) : (
                    post.author?.username?.slice(0, 1)
                    )}
                </Link>

                <div className="flex flex-col text-left">
                    <Link to={`/user/${post.user_id}`} className="text-sm font-bold text-white hover:text-emerald-400 transition-colors">
                    @{post.author?.username}
                    </Link>
                    <span className="text-xs text-slate-500 font-medium tracking-wide mt-0.5">
                        {new Date(post.created_at).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })} в {' '}
                        {new Date(post.created_at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}

                        {post.updated_at && (
                        <span 
                            className="ml-2 text-[10px] text-emerald-400/60 font-medium italic bg-emerald-500/5 px-1.5 py-0.5 rounded border border-emerald-500/10"
                            title={`Отредактировано: ${new Date(post.updated_at).toLocaleDateString('ru-RU')} в ${new Date(post.updated_at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}`}
                        >
                            (изменено)
                        </span>
                        )}
                    </span>
                </div>
                </div>

                {post.user_id === currentUserId && (
                <div className="flex items-center gap-2 border-l border-white/[0.08] pl-4">
                    {!isEditing ? (
                    <>
                        <button onClick={() => setIsEditing(true)} className="p-2 text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-xl transition-all duration-200" title="Редактировать"><Pencil size={18} /></button>
                        <button onClick={handleDelete} className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all duration-200" title="Удалить"><Trash2 size={18} /></button>
                    </>
                    ) : (
                    <>
                        <button onClick={handleSaveUpdate} className="p-2 text-emerald-400 hover:bg-emerald-500/10 rounded-xl transition-all duration-200" title="Сохранить изменения"><Check size={18} /></button>
                        <button onClick={() => { setIsEditing(false); setEditTitle(post.title); setEditContent(post.content); }} className="p-2 text-red-400 hover:bg-red-500/10 rounded-xl transition-all duration-200" title="Отменить"><X size={18} /></button>
                    </>
                    )}
                </div>
                )}
            </div>

            {!isEditing ? (
                <>
                <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight leading-tight mb-6 break-words">
                    {post.title}
                </h1>

                {/* БЛОК КАТЕГОРИЙ СТАТЬИ */}
                {post.categories && post.categories.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6 animate-fadeIn">
                    {post.categories.map((cat) => (
                    <span
                        key={cat.id}
                        className="px-2.5 py-1 text-[11px] font-bold text-slate-400 bg-white/[0.02] border border-white/[0.05] rounded-lg select-none tracking-wide"
                    >
                        {cat.display_name}
                    </span>
                    ))}
                </div>
                )}

                <p className="text-slate-300 text-base sm:text-lg leading-relaxed whitespace-pre-line break-words">
                    {post.content}
                </p>

                {editingCommentId === null && (
                <div className="flex items-center gap-3 pt-6 border-t border-white/[0.04] w-fit animate-fadeIn select-none">
                  <button
                    type="button"
                    onClick={handleToggleLike}
                    className={`flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer hover:scale-105 active:scale-95 border ${
                      post.is_liked
                        ? 'bg-rose-500/10 text-rose-400 border-rose-500/20 shadow-lg shadow-rose-500/5'
                        : 'bg-white/[0.01] text-slate-400 border-white/[0.04] hover:border-white/[0.15] hover:text-white'
                    }`}
                  >
                    <Heart size={16} fill={post.is_liked ? "currentColor" : "none"} />
                    <span>{post.likes_count || 0}</span>
                  </button>
                  <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-widest">
                    {post.is_liked ? 'Вам понравилось' : 'Оценить публикацию'}
                  </span>
                </div>
              )}
                </>
            ) : (
                <div className="space-y-4">
                <input 
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full text-2xl font-bold bg-black/40 border border-white/[0.08] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50"
                />

                <div className="py-2">
                <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-2 pl-1">
                    Изменить категории статьи
                </label>
                <div className="flex flex-wrap gap-1.5">
                    {allCategories.map((cat) => {
                    const isSelected = editCategoryIds.includes(cat.id);
                    return (
                        <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleToggleEditCategory(cat.id)}
                        className={`px-2.5 py-1.5 text-[11px] font-bold rounded-lg border transition-all duration-200 select-none cursor-pointer ${
                            isSelected
                            ? 'bg-emerald-400 text-slate-900 border-emerald-400 font-black'
                            : 'bg-white/[0.01] text-slate-400 border-white/[0.05] hover:text-white'
                        }`}
                        >
                        {cat.display_name}
                        </button>
                    );
                    })}
                </div>
                </div>

                <textarea 
                    rows="10"
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="w-full text-base bg-black/40 border border-white/[0.08] rounded-xl px-4 py-3 text-slate-300 focus:outline-none focus:border-emerald-500/50 resize-none leading-relaxed"
                />
                </div>
            )}

            </article>

            {/* СЕКЦИЯ КОММЕНТАРИЕВ */}
            <div className="mt-12 max-w-4xl mx-auto">
            <h2 className="text-xl font-black text-white mb-6 tracking-tight text-left">
                Обсуждение ({post.comments?.length + post.comments?.reduce((acc, c) => acc + (c.replies?.length || 0), 0) || 0})
            </h2>

            {/* ФОРМА ОТПРАВКИ ГЛАВНОГО КОММЕНТАРИЯ */}
            <form onSubmit={handleSendComment} className="mb-10 flex gap-4 items-start">
                <div className="w-9 h-9 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center text-xs uppercase select-none shrink-0 shadow-md overflow-hidden">
                {currentUser?.avatar_url ? (
                    <img src={currentUser.avatar_url} alt="Мой аватар" className="w-full h-full object-cover" />
                ) : (
                    currentUser?.username?.slice(0, 1) || 'Ю'
                )}
                </div>
                <div className="w-full flex flex-col items-end gap-3">
                <textarea
                    rows="3"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Написать комментарий к публикации..."
                    className="w-full px-4 py-3 bg-slate-900/40 border border-white/[0.04] rounded-2xl text-white text-sm focus:outline-none focus:border-emerald-500/50 resize-none leading-relaxed backdrop-blur-sm"
                />
                <button
                    type="submit"
                    className="px-5 py-2 text-xs font-bold text-slate-900 bg-emerald-400 hover:bg-emerald-300 rounded-xl transition-all uppercase tracking-wider shadow-lg shadow-emerald-500/10 active:scale-[0.98]"
                >
                    Отправить
                </button>
                </div>
            </form>

            {/* ВЫВОД ДРЕВА КОММЕНТАРИЕВ */}
            <div className="space-y-6 relative z-10">
                {post.comments?.length === 0 ? (
                <div className="p-8 text-center bg-slate-900/20 border border-white/[0.04] rounded-2xl text-slate-500 text-sm backdrop-blur-sm">
                    Здесь пока нет комментариев. Станьте первым, кто выразит свое мнение!
                </div>
                ) : (
                post.comments?.map((comment) => (
                    <div key={comment.id} className="space-y-3 block w-full">
                    
                    {/* ========================================================= */}
                    {/* КОРНЕВОЙ КОММЕНТАРИЙ (УРОВЕНЬ 1)                          */}
                    {/* ========================================================= */}
                    <div className="p-5 bg-slate-900/30 border border-white/[0.04] backdrop-blur-sm rounded-2xl flex items-start gap-4 transition-all hover:border-white/[0.08]">
                        <div className="w-8 h-8 rounded-full bg-slate-800 border border-white/[0.06] flex items-center justify-center font-bold text-emerald-400 text-xs uppercase overflow-hidden shrink-0 shadow-sm">
                            <Link
                             to={`/user/${comment.user_id}`}
                             className="w-8 h-8 rounded-full bg-slate-800 border border-white/[0.06] flex items-center justify-center font-bold text-emerald-400 text-xs uppercase overflow-hidden shrink-0 shadow-sm hover:scale-105 transition-transform"
                            >
                                {comment.author?.avatar_url ? <img src={comment.author.avatar_url} alt="Аватар" className="w-full h-full object-cover" /> : comment.author?.username?.slice(0, 1)}
                            </Link>
                            
                        </div>
                        
                        <div className="flex flex-col w-full text-left">
                        <div className="flex items-center justify-between w-full">
                            <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-white">
                                <Link
                                 to={`/user/${comment.user_id}`}
                                 className='text-sm font-bold text-white hover:text-emerald-400 transition-colors'
                                >
                                    @{comment.author?.username}
                                </Link>
                                
                            </span>
                            <span className="text-[10px] text-slate-500 font-medium">
                                {new Date(comment.created_at).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })} в {new Date(comment.created_at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            {comment.is_edited && <span className="text-[10px] text-emerald-400/60 font-medium italic">(измен.)</span>}
                            </div>

                            {/* Инструменты модерации/редактирования */}
                            <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold">
                            {comment.user_id === currentUserId && editingCommentId !== comment.id && (
                                <button onClick={() => { setEditingCommentId(comment.id); setEditText(comment.content); }} className="hover:text-emerald-400 text-[11px] uppercase tracking-wider">Изм.</button>
                            )}
                            {(comment.user_id === currentUserId || post.user_id === currentUserId) && (
                                <button onClick={() => handleDeleteComment(comment.id)} className="hover:text-red-400 text-sm ml-1">×</button>
                            )}
                            </div>
                        </div>

                        {/* Тело коммента: либо текст, либо инпут редактирования */}
                        {editingCommentId === comment.id ? (
                            <div className="mt-2 flex flex-col items-end gap-2 w-full">
                            <textarea value={editText} onChange={(e) => setEditText(e.target.value)} className="w-full p-3 bg-black/40 border border-white/[0.08] rounded-xl text-white text-sm focus:outline-none focus:border-emerald-500/50 resize-none" rows="2" />
                            <div className="flex gap-2 text-xs">
                                <button onClick={() => setEditingCommentId(null)} className="text-slate-400 hover:underline">Отмена</button>
                                <button onClick={() => handleSaveEditComment(comment.id)} className="text-emerald-400 font-bold hover:underline">Сохранить</button>
                            </div>
                            </div>
                        ) : (
                            <p className="text-slate-300 text-sm mt-1.5 leading-relaxed break-words whitespace-pre-line">{comment.content}</p>
                        )}
                        
                        {/* Кнопка "Ответить" доступна ТОЛЬКО на корневом уровне */}
                        {editingCommentId !== comment.id && (
                            <button
                            onClick={() => { setActiveReplyId(activeReplyId === comment.id ? null : comment.id); setReplyText(''); }}
                            className="text-[10px] font-bold text-emerald-400/80 hover:text-emerald-400 mt-3 text-left w-fit transition-colors uppercase tracking-wider"
                            >
                            {activeReplyId === comment.id ? 'Отмена' : 'Ответить'}
                            </button>
                        )}
                        </div>
                    </div>

                    {/* ПОЛЕ ВВОДА ОТВЕТА */}
                    {activeReplyId === comment.id && (
                        <div className="ml-12 flex gap-3 items-start animate-fadeIn w-[calc(100%-3rem)]">
                        <textarea rows="2" value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder={`Ответить @${comment.author?.username}...`} className="w-full px-4 py-2.5 bg-black/40 border border-white/[0.05] rounded-xl text-white text-sm focus:outline-none focus:border-emerald-500/50 resize-none leading-relaxed" />
                        <button onClick={() => handleSendReply(comment.id)} className="px-4 py-2.5 text-xs font-bold text-slate-900 bg-emerald-400 hover:bg-emerald-300 rounded-xl transition-all uppercase tracking-wider shrink-0 shadow-lg shadow-emerald-500/10">Ответить</button>
                        </div>
                    )}

                    {/* ========================================================= */}
                    {/* ДОЧЕРНИЕ ОТВЕТЫ (УРОВЕНЬ 2)                               */}
                    {/* ========================================================= */}
                    {comment.replies?.map((reply) => (
                        <div key={reply.id} className="ml-12 flex items-start gap-4 p-4 bg-slate-950/20 border border-white/[0.02] rounded-2xl transition-all hover:border-white/[0.04] w-[calc(100%-3rem)]">
                        <div className="w-7 h-7 rounded-full bg-slate-900 border border-white/[0.04] flex items-center justify-center font-bold text-emerald-500 text-[10px] uppercase overflow-hidden shrink-0 shadow-sm">
                            <Link
                             to={`/user/${reply.user_id}`}
                             className='w-7 h-7 rounded-full bg-slate-900 border border-white/[0.04] flex items-center justify-center font-bold text-emerald-500 text-[10px] uppercase overflow-hidden shrink-0 shadow-sm hover:scale-105 transition-transform'
                            >
                                {reply.author?.avatar_url ? <img src={reply.author.avatar_url} alt="Аватар" className="w-full h-full object-cover" /> : reply.author?.username?.slice(0, 1)}
                            </Link>
                            
                        </div>
                        
                        <div className="flex flex-col w-full text-left">
                            <div className="flex items-center justify-between w-full">
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-white">
                                    <Link
                                     to={`/user/${reply.user_id}`}
                                     className='text-xs font-bold text-white hover:text-emerald-400 transition-colors'
                                    >
                                        @{reply.author?.username}
                                    </Link>
                                    
                                </span>
                                <span className="text-[10px] text-slate-600 font-medium">
                                {new Date(reply.created_at).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })} в {new Date(reply.created_at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
                                </span>
                                {reply.is_edited && <span className="text-[10px] text-emerald-400/60 font-medium italic">(измен.)</span>}
                            </div>
                            
                            {/* Инструменты модерации ответов второго уровня */}
                            <div className="flex items-center gap-2 text-slate-600 text-xs font-semibold">
                                {reply.user_id === currentUserId && editingCommentId !== reply.id && (
                                <button onClick={() => { setEditingCommentId(reply.id); setEditText(reply.content); }} className="hover:text-emerald-400 text-[10px] uppercase tracking-wider">Изм.</button>
                                )}
                                {(reply.user_id === currentUserId || post.user_id === currentUserId) && (
                                <button onClick={() => handleDeleteComment(reply.id, comment.id)} className="hover:text-red-400 text-sm ml-1">×</button>
                                )}
                            </div>
                            </div>

                            {/* Тело ответа: либо текст, либо инпут редактирования */}
                            {editingCommentId === reply.id ? (
                            <div className="mt-2 flex flex-col items-end gap-2 w-full">
                                <textarea value={editText} onChange={(e) => setEditText(e.target.value)} className="w-full p-2.5 bg-black/40 border border-white/[0.08] rounded-xl text-white text-sm focus:outline-none focus:border-emerald-500/50 resize-none" rows="2" />
                                <div className="flex gap-2 text-xs">
                                <button onClick={() => setEditingCommentId(null)} className="text-slate-400 hover:underline">Отмена</button>
                                <button onClick={() => handleSaveEditComment(reply.id, comment.id)} className="text-emerald-400 font-bold hover:underline">Сохранить</button>
                                </div>
                            </div>
                            ) : (
                            <p className="text-slate-400 text-sm mt-1 leading-relaxed break-words whitespace-pre-line">
                                <span className="text-emerald-400/50 font-medium mr-1.5">@{comment.author?.username}</span>,{' '}
                                {reply.content}
                            </p>
                            )}
                        </div>
                        </div>
                    ))}

                    </div>
                ))
                )}
            </div>
            </div>

        </main>
        </div>
    );

}