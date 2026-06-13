import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

export default function CreatePost() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  
  const [allCategories, setAllCategories] = useState([]);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get('/api/categories');
        if (Array.isArray(response.data)) {
          setAllCategories(response.data);
        } else if (response.data && Array.isArray(response.data.categories)) {
          setAllCategories(response.data.categories);
        } else if (response.data && Array.isArray(response.data.data)) {
          setAllCategories(response.data.data);
        } else {
          setAllCategories([]);
        }
      } catch (err) {
        console.error("Не удалось загрузить категории:", err);
      }
    };
    fetchCategories();
  }, []);

  const handleToggleCategory = (id) => {
    setError('');
    
    if (selectedCategoryIds.includes(id)) {
      setSelectedCategoryIds(selectedCategoryIds.filter(catId => catId !== id));
    } else {
      if (selectedCategoryIds.length >= 4) {
        setError('Максимально можно выбрать только 4 категории для одной публикации');
        return;
      }
      setSelectedCategoryIds([...selectedCategoryIds, id]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim() || !content.trim()) {
      setError('Пожалуйста, заполните все поля');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.post(
        '/api/posts',
        { 
          title, 
          content,
          category_ids: selectedCategoryIds
        },
        {
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );

      navigate('/');
    } catch (err) {
      console.error("Ошибка создания поста:", err);
      setError(err.response?.data?.detail || 'Не удалось опубликовать post');
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#0f172a] text-slate-300 antialiased flex items-center justify-center px-6 py-12 relative overflow-y-auto">
      
      <div className="absolute top-1/4 left-1/3 w-72 h-72 bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/3 w-80 h-80 bg-blue-500/5 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="w-full max-w-2xl bg-white/[0.03] border border-white/[0.08] p-10 rounded-3xl shadow-2xl shadow-black/80 backdrop-blur-xl relative z-10 my-auto">
        
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-black text-white tracking-tight">Новая публикация</h2>
          <Link to="/" className="text-sm text-slate-500 hover:text-emerald-400 transition-colors">Отмена</Link>
        </div>

        {error && (
          <div className="mb-6 p-4 text-sm bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-left">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6 text-left">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 pl-1">Заголовок статьи</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Придумайте сочный заголовок..."
              className="w-full px-4 py-3 bg-black/40 border border-white/[0.05] rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 pl-1">
              Выберите категории (можно несколько)
            </label>
            <div className="flex flex-wrap gap-2">
              {Array.isArray(allCategories) && allCategories.map((cat) => {
                const isSelected = selectedCategoryIds.includes(cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleToggleCategory(cat.id)}
                    className={`px-3 py-2 text-xs font-bold rounded-xl border transition-all duration-200 select-none cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-400 text-slate-900 border-emerald-400 font-black shadow-lg shadow-emerald-500/10'
                        : 'bg-white/[0.01] text-slate-400 border-white/[0.05] hover:border-white/[0.15] hover:text-white'
                    }`}
                  >
                    {cat.display_name}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 pl-1">Текст публикации</label>
            <textarea
              rows="6"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Расскажите вашу историю здесь..."
              className="w-full px-4 py-3 bg-black/40 border border-white/[0.05] rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all leading-relaxed resize-none text-sm"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 text-sm font-bold text-slate-900 bg-emerald-400 hover:bg-emerald-300 rounded-xl transition-all uppercase tracking-wider shadow-lg shadow-emerald-500/10 hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
          >
            Опубликовать в ленту
          </button>
        </form>
      </div>
    </div>
  );
}