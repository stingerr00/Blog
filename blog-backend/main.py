from fastapi import FastAPI, Depends, HTTPException, status, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session, joinedload
import models
import schemas
from database import engine, get_db, SessionLocal
from security import hash_password, verify_password, create_access_token, get_current_user_id
from typing import List, Optional
from sqlalchemy import desc, asc, or_
from datetime import datetime


models.Base.metadata.create_all(bind=engine)

app = FastAPI(title='Blog API')

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


INITIAL_CATEGORIES = [
    {"name": "it", "display_name": "💻 IT и Технологии"},
    {"name": "humor", "display_name": "🎭 Юмор и Мемы"},
    {"name": "sport", "display_name": "⚽ Спорт и Здоровье"},
    {"name": "food", "display_name": "🥑 Еда и Рецепты"},
    {"name": "travel", "display_name": "✈️ Путешествия"},
    {"name": "psychology", "display_name": "🧠 Психология"},
    {"name": "career", "display_name": "💼 Карьера и Бизнес"},
    {"name": "finance", "display_name": "💵 Финансы и Инвестиции"},
    {"name": "science", "display_name": "🔬 Наука и Образование"},
    {"name": "design", "display_name": "🎨 Дизайн и Искусство"}
]


@app.on_event("startup")
def startup_populate_categories():
    db = SessionLocal()
    try:
        count = db.query(models.Category).count()
        if count == 0:
            print("База категорий пуста. Начинаем автозаполнение...")
            for cat in INITIAL_CATEGORIES:
                db_cat = models.Category(name=cat["name"], display_name=cat["display_name"])
                db.add(db_cat)
            db.commit()
            print("10 стартовых категорий успешно добавлены в PostgreSQL!")
    except Exception as e:
        print(f"Ошибка автозаполнения категорий: {e}")
    finally:
        db.close()


@app.post("/register", response_model=schemas.TokenResponse)
def register_user(user_data: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.username == user_data.username).first()
    if db_user:
        raise HTTPException(status_code=400, detail='Username already registered')
    
    db_email = db.query(models.User).filter(models.User.email == user_data.email).first()
    if db_email:
        raise HTTPException(status_code=400, detail='Email already registered')
    
    new_user = models.User(
        username=user_data.username,
        email=user_data.email,
        hashed_password=hash_password(user_data.password)
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    token_data = {'sub': new_user.username, 'user_id': new_user.id}
    token = create_access_token(data=token_data)

    return {"access_token": token, "token_type": "bearer"}


@app.post("/login", response_model=schemas.TokenResponse)
def login_user(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    user = db.query(models.User).filter(models.User.username == form_data.username).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password"
        )
    
    if not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password"
        )
    
    token_data = {"sub": user.username, "user_id": user.id}
    token = create_access_token(data=token_data)

    return {"access_token": token, "token_type": "bearer"}


@app.get("/users/me", response_model=schemas.UserResponse)
def get_me(
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id)
):
    user = db.query(models.User).options(joinedload(models.User.followers), joinedload(models.User.following)).filter(models.User.id == current_user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user.followers_count = len(user.followers)
    user.following_count = len(user.following)
    
    return user


@app.put("/users/me", response_model=schemas.UserResponse)
def update_profile(
    user_data: schemas.UserUpdate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id)
):
    user = db.query(models.User).filter(models.User.id == current_user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail='User not found')
    
    if user_data.first_name is not None:
        user.first_name = user_data.first_name
    if user_data.last_name is not None:
        user.last_name = user_data.last_name
    if user_data.bio is not None:
        user.bio = user_data.bio
    if user_data.avatar_url is not None:
        user.avatar_url = user_data.avatar_url

    db.commit()
    db.refresh(user)

    return user


@app.get("/users/{user_id}", response_model=schemas.UserResponse)
def get_user_profile(
    user_id: int,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id)
):
    user = db.query(models.User).filter(models.User.id == user_id).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    me = db.query(models.User).filter(models.User.id == current_user_id).first()

    user.followers_count = len(user.followers)
    user.following_count = len(user.following)

    user.is_subscribed = me in user.followers
    
    return user


@app.post("/users/{user_id}/subscribe")
def toogle_subscribe(
    user_id: int,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id)
):
    if user_id == current_user_id:
        raise HTTPException(status_code=400, detail="You cannot subscribe to yourself")
    
    target_user = db.query(models.User).filter(models.User.id == user_id).first()
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    current_user = db.query(models.User).filter(models.User.id == current_user_id).first()

    if target_user in current_user.following:
        current_user.following.remove(target_user)
        db.commit()
        return {"status": "unsubscribed", "message": f"You unsubscribed from {target_user.username}"}
    else:
        current_user.following.append(target_user)
        db.commit()
        return {"status": "subscribed", "message": f"You subscribed to {target_user.username}"}


@app.post("/posts", response_model=schemas.PostResponse, status_code=status.HTTP_201_CREATED)
def create_post(
    post_data: schemas.PostCreate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id)
):
    new_post = models.Post(
        title=post_data.title,
        content=post_data.content,
        user_id=current_user_id
    )

    if post_data.category_ids:
        selected_categories = db.query(models.Category).filter(models.Category.id.in_(post_data.category_ids)).all()
        new_post.categories = selected_categories
    
    if post_data.category_ids:
        if len(post_data.category_ids) > 4:
            raise HTTPException(status_code=400, detail="Too many categories")
        
        selected_categories = db.query(models.Category).filter(models.Category.id.in_(post_data.category_ids)).all()
        new_post.categories = selected_categories

    db.add(new_post)
    db.commit()
    db.refresh(new_post)
    return new_post


@app.get("/posts", response_model=List[schemas.PostResponse])
def get_posts(
    search: Optional[str] = None,
    sort: str = "new",
    category_ids: Optional[List[int]] = Query(None),
    db: Session = Depends(get_db)
):
    query = db.query(models.Post).options(joinedload(models.Post.author))

    if category_ids:
        query = query.filter(models.Post.categories.any(models.Category.id.in_(category_ids)))
    if search:
        search_filter = f"%{search.lower()}%"
        query = query.filter(or_(models.Post.title.ilike(search_filter), models.User.username.ilike(search_filter)))
    
    if sort == "old": query = query.order_by(asc(models.Post.created_at))
    else: query = query.order_by(desc(models.Post.created_at))
    
    posts = query.all()

    for post in posts:
        post.likes_count = len(post.likes)
        post.is_liked = False

    return posts


@app.get("/posts/user/{user_id}", response_model=List[schemas.PostResponse])
def get_user_posts(user_id: int, db: Session = Depends(get_db)):
    user_exists = db.query(models.User).filter(models.User.id == user_id).first()
    if not user_exists:
        raise HTTPException(status_code=404, detail="User not found")
    
    posts = (
        db.query(models.Post)
        .options(joinedload(models.Post.author))
        .filter(models.Post.user_id == user_id)
        .order_by(desc(models.Post.created_at))
        .all()
    )

    return posts


@app.get("/posts/subscriptions", response_model=List[schemas.PostResponse])
def get_subscribed_posts(
    search: Optional[str] = None,
    sort: str = "new",
    category_ids: Optional[List[int]] = Query(None),
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id)
):
    user = db.query(models.User).filter(models.User.id == current_user_id).first()
    following_ids = [followed_user.id for followed_user in user.following]

    if not following_ids:
        return []
    
    query = (
        db.query(models.Post)
        .options(joinedload(models.Post.author))
        .filter(models.Post.user_id.in_(following_ids))
    )

    if category_ids:
        query = query.filter(models.Post.categories.any(models.Category.id.in_(category_ids)))
    
    if search:
        search_filter = f"%{search.lower()}%"
        query = query.filter(
            or_(
                models.Post.title.ilike(search_filter),
                models.User.username.ilike(search_filter)
            )
        )
    
    if sort == "old":
        query = query.order_by(asc(models.Post.created_at))
    else:
        query = query.order_by(desc(models.Post.created_at))
    
    posts = query.all()
    
    me = db.query(models.User).filter(models.User.id == current_user_id).first()

    for post in posts:
        post.likes_count = len(post.likes)
        post.is_liked = me in post.likes

    return posts


@app.get("/posts/{post_id}", response_model=schemas.PostResponse)
def get_post_detail(
    post_id: int, 
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id)
):
    post = (
        db.query(models.Post)
        .options(
            joinedload(models.Post.author),
            joinedload(models.Post.comments).joinedload(models.Comment.author)
        )
        .filter(models.Post.id == post_id)
        .first()
    )
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
        
    me = db.query(models.User).filter(models.User.id == current_user_id).first()
    
    post.likes_count = len(post.likes)
    post.is_liked = me in post.likes

    post.comments = [c for c in post.comments if c.parent_id is None]
    return post



@app.put("/posts/{post_id}", response_model=schemas.PostResponse)
def update_post(
    post_id: int,
    post_data: schemas.PostUpdate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id)
):
    post = db.query(models.Post).filter(models.Post.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    if post.user_id != current_user_id:
        raise HTTPException(status_code=403, detail="Not enough permissions (You are not the author)")
    
    if post_data.category_ids is not None:
        if len(post_data.category_ids) > 4:
            raise HTTPException(status_code=400, detail="Too many categories")
            
        selected_categories = db.query(models.Category).filter(models.Category.id.in_(post_data.category_ids)).all()
        post.categories = selected_categories

    post.title = post_data.title
    post.content = post_data.content
    post.updated_at = datetime.utcnow()
    
    if post_data.category_ids is not None:
        selected_categories = db.query(models.Category).filter(models.Category.id.in_(post_data.category_ids)).all()
        post.categories = selected_categories

    db.commit()
    db.refresh(post)
    return post


@app.delete("/posts/{post_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_post(
    post_id: int,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id)
):
    post = db.query(models.Post).filter(models.Post.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    if post.user_id != current_user_id:
        raise HTTPException(status_code=403, detail="Not enough permissions (You are not the author)")
    
    db.delete(post)
    db.commit()

    return None



@app.post("/posts/{post_id}/like")
def toogle_post_like(
    post_id: int,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id)
):
    post = db.query(models.Post).filter(models.Post.id == post_id).first()
    if not post:
        HTTPException(status_code=404, detail="Post not found")

    user = db.query(models.User).filter(models.User.id == current_user_id).first()

    if user in post.likes:
        post.likes.remove(user)
        db.commit()
        return {"status": "unliked", "likes_count": len(post.likes)}
    else:
        post.likes.append(user)
        db.commit()
        return {"status": "liked", "likes_count": len(post.likes)}


@app.post("/posts/{post_id}/comments", response_model=schemas.CommentResponse)
def create_comment(
    post_id: int,
    comment_data: schemas.CommentCreate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id)
):
    post = db.query(models.Post).filter(models.Post.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    if comment_data.parent_id:
        parent_comment = db.query(models.Comment).filter(models.Comment.id == comment_data.parent_id).first()
        if not parent_comment:
            raise HTTPException(status_code=404, detail="Parent comment not found")
        
        if parent_comment.parent_id is not None:
            raise HTTPException(status_code=400, detail="Deep nesting is not allowed")
    
    new_comment = models.Comment(
        content=comment_data.content,
        post_id=post_id,
        user_id=current_user_id,
        parent_id=comment_data.parent_id
    )
    db.add(new_comment)
    db.commit()
    db.refresh(new_comment)
    return new_comment


@app.put("/comments/{comment_id}", response_model=schemas.CommentResponse)
def update_comment(
    comment_id: int,
    comment_data: schemas.CommentCreate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id)
):
    comment = db.query(models.Comment).filter(models.Comment.id == comment_id).first()
    if not comment:
        raise HTTPException(status_code=404, detail="Comment not found")
    
    if comment.user_id != current_user_id:
        raise HTTPException(status_code=403, detail="Not authorized to edit this comment")
    
    comment.content = comment_data.content
    comment.is_edited = True

    db.commit()
    db.refresh(comment)
    return comment


@app.delete("/comments/{comment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_comment(
    comment_id: int,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id)
):
    comment = db.query(models.Comment).filter(models.Comment.id == comment_id).first()
    if not comment:
        raise HTTPException(status_code=404, detail="Comment not found")
    
    post = db.query(models.Post).filter(models.Post.id == comment.post_id).first()
    if comment.user_id != current_user_id and post.user_id != current_user_id:
        raise HTTPException(status_code=403, detail="Not authorized to delete this comment")
    
    db.delete(comment)
    db.commit()
    return None


@app.get("/categories", response_model=List[schemas.CategoryResponse])
def get_all_categories(db: Session = Depends(get_db)):
    return db.query(models.Category).all()