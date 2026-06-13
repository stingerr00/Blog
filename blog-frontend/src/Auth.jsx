import React, { useState } from "react";
import axios from 'axios';


export default function Auth({ onLogin }) {
    const [isLogin, setIsLogin] = useState(true);

    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        if (e && e.preventDefault) {
        e.preventDefault();
        }
        
        setError('');
        console.log("Клик сработал, отправляем данные...");

        if (isLogin) {
        try {
            const formData = new URLSearchParams();
            formData.append('username', username);
            formData.append('password', password);

            const response = await axios.post('api/login', formData);

            if (response.data && response.data.access_token) {  
            onLogin(response.data.access_token);
            }
        } catch (err) {
            console.error("Ошибка входа:", err);
            setError(err.response?.data?.detail || 'Неверное имя пользователя или пароль');
        }
        } else {
        try {
            const response = await axios.post('/api/register', {
            username,
            email,
            password
            });

            if (response.data && response.data.access_token) {
            onLogin(response.data.access_token);
            }
        } catch (err) {
            console.error("Ошибка регистрации:", err);
            setError(err.response?.data?.detail || 'Ошибка регистрации');
        }
        }
    };


    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-[#0f172a] px-6 relative overflow-hidden">

            <div className="absolute top-1/4 left-1/3 w-72 h-72 bg-emerald-500/20 rounded-full blur-[120px] pointer-events-none"></div>

            <div className="absolute bottom-1/4 right-1/3 w-80 h-80 bg-blue-500/10 rounded-full blur-[100px] pointer-events-none"></div>
                <form
                onSubmit={handleSubmit}
                 className="w-full max-w-md bg-white/[0.03] border border-white/[0.08] p-8 rounded-2xl shadow-2xl shadow-black/80 backdrop-blur-xl transition-all duration-300"
                >

                    <div className="text-center mb-8">
                        <h2 className="text-3xl font-black text-white tracking-tight">
                            {isLogin ? 'Вход' : 'Регистрация'}
                        </h2>

                        <p className="text-sm text-slate-500 mt-2">
                            {isLogin ? 'Войдите в свой аккаунт' : 'Создайте аккаунт в нашем сообществе'}
                        </p>
                    </div>

                    {error && (
                        <div className="mb-5 p-4 text-sm bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl text-left font-medium flex items-center gap-2 transition-all duration-300 animate-fadeIn">
                            <span>⚠️</span>
                            <span>{error}</span>
                        </div>
                    )}

                    <div className="flex flex-col text-left">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                            Имя пользователя
                        </label>

                        <input
                         type="text"
                         required
                         value={username}
                         onChange={(e) => setUsername(e.target.value)}
                         placeholder="username"
                         className="w-full px-4 py-3 bg-slate-700/60 border border-slate-700/50 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all duration-200"
                        />
                    </div>

                    {!isLogin && (
                        <div className="flex flex-col text-left mt-5">
                            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                                Электронная почта
                            </label>
                            <input
                             type="email"
                             required
                             value={email}
                             onChange={(e) => setEmail(e.target.value)}
                             placeholder="example@mail.com"
                             className="w-full px-4 py-3 bg-slate-700/60 border border-slate-700/50 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all duration-200"
                            />
                        </div>
                    )}

                    <div className="flex flex-col text-left mt-5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                            Пароль
                        </label>
                        <input
                         type="password"
                         required
                         value={password}
                         onChange={(e) => setPassword(e.target.value)}
                         placeholder="password"
                         className="w-full px-4 py-3 bg-slate-700/60 border border-slate-700/50 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all duration-200"
                        />
                    </div>

                    <button
                     type="submit"
                     className="w-full py-3 mt-6 text-sm font-bold text-slate-900 bg-emerald-400 hover:bg-emerald-300 rounded-xl transition-all duration-200 uppercase tracking-wider font-semibold shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 hover:scale-[1.01] activate:scale-[0.99]"
                    >
                        {isLogin ? 'Войти' : 'Зарегистрироваться'}
                    </button>

                    <div className="mt-6 text-center border-t border-white/[0.66] pt-4">
                        <p className="text-sm text-slate-400">
                            {isLogin ? 'Ещё нет аккаунта?' : 'Уже есть аккаунт?'}
                            <span
                             onClick={() => {
                                 setIsLogin(!isLogin);
                                 setError('');
                             }}
                             className="text-emerald-400 font-medium ml-2 hover:underline transition-colors hover:text-emerald-300 cursor-pointer select-none"
                            >
                                {isLogin ? 'Зарегистрироваться' : 'Войти'}
                            </span>
                        </p>
                    </div>
                </form>
        </div>
    );
}