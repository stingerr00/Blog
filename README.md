# 🚀 Fullstack Blog Application with Docker

Современное веб-приложение для ведения блога с раздельной (decoupled) архитектурой фронтенда и бэкенда. Проект полностью контейнеризирован с помощью Docker и Docker Compose для быстрого и удобного развертывания одной командой.

## 🛠 Стек технологий

* **Frontend**: React, Tailwind CSS, Vite, Axios, Nginx (веб-сервер)
* **Backend**: Python 3.11, FastAPI, Uvicorn, SQLAlchemy, Pydantic v2 (pydantic-settings)
* **Database**: PostgreSQL 17

## 📦 Архитектура проекта

* `blog-frontend/` — Клиентская часть приложения (React + Vite). Скрипт собирается в оптимизированный Production-билд и раздается через легковесный веб-сервер Nginx, который также проксирует API-запросы на бэкенд, предотвращая ошибки CORS.
* `blog-backend/` — Серверная часть (REST API на FastAPI). Автоматически генерирует интерактивную документацию Swagger и управляет подключениями к БД.
* `docker-compose.yml` — Файл конфигурации оркестрации всех сервисов и базы данных.
* `.env` — Файл переменных окружения для централизованного управления секретами и портами.

## 🚀 Быстрый запуск

### Требования
Убедитесь, что на вашем компьютере установлены:
* [Docker Desktop](https://docker.com)
* Git

### Инструкция по развертыванию

1. **Клонируйте репозиторий:**
   ```bash
   git clone https://github.com
   cd ИМЯ_РЕПОЗИТОРИЯ
   ```

2. **Настройте переменные окружения:**
   Создайте файл `.env` в корневой директории (он автоматически считывается Docker Compose и бэкендом):
   ```env
   DOCKER_PORT_FRONTEND=5173
   DOCKER_PORT_BACKEND=8000

   # Секреты для PostgreSQL
   POSTGRES_USER=user
   POSTGRES_PASSWORD=password
   POSTGRES_DB=blog_db

   # Строка подключения для SQLAlchemy
   DATABASE_URL=postgresql://user:password@db:5432/blog_db

   # Секреты бэкенда (JWT токенизация)
   JWT_SECRET_KEY=your_secret_key
   JWT_ALGORITHM=HS256
   JWT_EXPIRE_DAYS=1
   ```

3. **Запустите проект в Docker:**
   Сборка образов и запуск всех контейнеров в фоновом режиме:
   ```bash
   docker compose up --build -d
   ```
   *Система Docker Compose автоматически проверит здоровье (Healthcheck) базы данных PostgreSQL 17 и включит бэкенд только после её полной готовности.*

## 🔗 Доступные адреса (Локально)

* **Сайт (Фронтенд)**: [http://localhost:5173](http://localhost:5173)
* **Сервер (Бэкенд API)**: [http://localhost:8000](http://localhost:8000)
* **Интерактивная документация API (Swagger)**: [http://localhost:8000/docs](http://localhost:8000/docs)

## 💾 Резервное копирование и перенос данных (Дамп)

Если вам необходимо перенести существующую базу данных в Docker-контейнер, используйте следующие команды (пример для PowerShell):

1. **Скопируйте ваш файл дампа `blog_dump.bak` внутрь контейнера:**
   ```powershell
   docker cp blog_dump.bak project-db-1:/tmp/blog_dump.bak
   ```
2. **Запустите восстановление структуры и данных:**
   ```powershell
   docker compose exec -T db pg_restore -U postgres -d blog_db --clean --no-owner --no-privileges /tmp/blog_dump.bak
   ```
3. **Перезапустите бэкенд для обновления сессий:**
   ```powershell
   docker compose restart backend
   ```

## 🛑 Остановка приложения

Чтобы остановить контейнеры без потери данных, выполните:
```bash
docker compose down
```
Если вам необходимо полностью очистить проект, включая базу данных и изолированные объемы (volumes):
```bash
docker compose down -v
```