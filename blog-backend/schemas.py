from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List


class UserBase(BaseModel):
    username: str
    email: str

class UserCreate(UserBase):
    password: str

class UserShortResponse(BaseModel):
    id: int
    username: str
    avatar_url: Optional[str] = None

    class Config:
        from_attributes = True
    
class UserResponse(UserBase):
    id: int
    username: str
    email: str

    first_name: Optional[str] = None
    last_name: Optional[str] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = None

    followers_count: int = 0
    following_count: int = 0

    followers: List[UserShortResponse] = []
    following: List[UserShortResponse] = []

    is_subscribed: bool = False

    class Config:
        from_attributes = True

class UserLogin(BaseModel):
    username: str
    password: str

class UserUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = None


class CategoryResponse(BaseModel):
    id: int
    name: str
    display_name: str

    class Config:
        from_attributes = True


class CommentCreate(BaseModel):
    content: str
    parent_id: Optional[int] = None

class CommentResponse(BaseModel):
    id: int
    content: str
    created_at: datetime
    is_edited: bool
    post_id: int
    user_id: int
    parent_id: Optional[int] = None
    author: UserShortResponse

    replies: List['CommentResponse'] = []

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str


class PostCreate(BaseModel):
    title: str
    content: str
    category_ids: List[int] = []


class PostResponse(BaseModel):
    id: int
    title: str
    content: str
    created_at: datetime
    updated_at: Optional[datetime] = None
    user_id: int
    author: UserShortResponse

    comments: List[CommentResponse] = []
    categories: List[CategoryResponse] = []

    likes_count: int = 0
    is_liked: bool = False

    class Config:
        from_attributes = True

class PostUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    category_ids: List[int] = []

    class Config:
        from_attributes = True


CommentResponse.model_rebuild()
PostResponse.model_rebuild()
UserResponse.model_rebuild()