"""Signup / login / me endpoints."""
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app import auth, db

router = APIRouter(prefix="/auth", tags=["auth"])


class SignupRequest(BaseModel):
    name: str
    email: str
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str


@router.post("/signup")
def signup(req: SignupRequest):
    email = req.email.lower().strip()
    if "@" not in email or "." not in email:
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")
    if len(req.password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters.")
    if db.users().find_one({"email": email}):
        raise HTTPException(status_code=409, detail="An account with this email already exists.")

    result = db.users().insert_one({
        "name": req.name.strip(),
        "email": email,
        "password_hash": auth.hash_password(req.password),
        "created_at": datetime.now(timezone.utc),
    })
    user = db.users().find_one({"_id": result.inserted_id})
    return {"token": auth.create_token(str(user["_id"])), "user": auth.public_user(user)}


@router.post("/login")
def login(req: LoginRequest):
    user = db.users().find_one({"email": req.email.lower().strip()})
    if not user or not auth.verify_password(req.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Incorrect email or password.")
    return {"token": auth.create_token(str(user["_id"])), "user": auth.public_user(user)}


@router.get("/me")
def me(user: dict = Depends(auth.get_current_user)):
    return auth.public_user(user)
