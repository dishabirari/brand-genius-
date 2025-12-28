from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, UploadFile, File
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
import google.generativeai as genai
import base64
import io
from PIL import Image
import json

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Configure Gemini AI
genai.configure(api_key=os.environ.get('EMERGENT_LLM_KEY'))

# JWT Configuration
JWT_SECRET = os.environ.get('JWT_SECRET_KEY')
JWT_ALGORITHM = os.environ.get('JWT_ALGORITHM', 'HS256')
JWT_EXPIRATION = int(os.environ.get('JWT_EXPIRATION_MINUTES', 43200))

# Security
security = HTTPBearer()

app = FastAPI()
api_router = APIRouter(prefix="/api")

# Models
class UserRegister(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    email: str
    name: str
    subscription_tier: str = "free"
    created_at: datetime

class BrandGenerationRequest(BaseModel):
    business_concept: str
    industry: str
    target_audience: str
    brand_personality: Optional[str] = None

class Brand(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    user_id: str
    name: str
    concept: str
    industry: str
    colors: List[str]
    typography: Dict[str, str]
    manifesto: str
    brand_voice: str
    logo_urls: List[str] = []
    created_at: datetime
    updated_at: datetime

class DocumentUpload(BaseModel):
    title: str
    content: str
    brand_id: Optional[str] = None

class Document(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    user_id: str
    brand_id: Optional[str]
    title: str
    original_content: str
    formatted_content: Optional[str] = None
    structure_analysis: Optional[Dict[str, Any]] = None
    status: str = "uploaded"
    created_at: datetime

class Project(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    user_id: str
    name: str
    brand_id: Optional[str]
    document_ids: List[str] = []
    status: str = "active"
    created_at: datetime

# Authentication helpers
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str, email: str) -> str:
    expiration = datetime.now(timezone.utc) + timedelta(minutes=JWT_EXPIRATION)
    payload = {
        "user_id": user_id,
        "email": email,
        "exp": expiration
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> Dict[str, str]:
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return {"user_id": payload["user_id"], "email": payload["email"]}
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

# AI Service Functions
async def generate_brand_identity(concept: str, industry: str, target_audience: str, personality: str = "") -> Dict[str, Any]:
    """Generate complete brand identity using Gemini"""
    model = genai.GenerativeModel('gemini-3-flash-preview')
    
    prompt = f"""You are a professional brand strategist. Create a comprehensive brand identity for:

Business Concept: {concept}
Industry: {industry}
Target Audience: {target_audience}
Brand Personality: {personality or 'Professional, trustworthy, modern'}

Generate a brand identity with:
1. Brand Name (creative, memorable, 1-2 words)
2. 3-Word Manifesto (powerful, actionable words that define the brand essence)
3. Brand Voice Description (tone, style, personality in 2-3 sentences)
4. Color Palette (5 colors with hex codes and psychology rationale)
5. Typography System (primary font for headings, body font, and why they work)
6. Key Brand Values (3-5 core values)

Return ONLY valid JSON in this exact format:
{{
  "name": "Brand Name",
  "manifesto": "Word1. Word2. Word3.",
  "brand_voice": "Description of tone and personality",
  "colors": [
    {{"hex": "#XXXXXX", "name": "Color Name", "usage": "Primary/Accent/Background", "psychology": "Why this color"}}
  ],
  "typography": {{
    "heading": "Font Name",
    "body": "Font Name",
    "rationale": "Why these fonts work together"
  }},
  "values": ["Value 1", "Value 2", "Value 3"]
}}"""
    
    response = await model.generate_content_async(prompt)
    result_text = response.text.strip()
    
    # Clean up markdown code blocks if present
    if result_text.startswith('```json'):
        result_text = result_text[7:-3].strip()
    elif result_text.startswith('```'):
        result_text = result_text[3:-3].strip()
    
    return json.loads(result_text)

async def generate_logo_image(brand_name: str, manifesto: str, colors: List[str]) -> str:
    """Generate logo using Gemini image generation"""
    model = genai.GenerativeModel('gemini-3-pro-image-preview')
    
    color_str = ", ".join(colors[:3])
    prompt = f"""Create a minimalist, professional logo for '{brand_name}'. 
Style: Clean, modern, geometric, memorable. 
Colors: Use {color_str}. 
Mood: {manifesto}. 
Output: Simple icon/mark suitable for brand identity, no text, white background."""
    
    response = await model.generate_content_async(prompt)
    
    # Extract image data
    if hasattr(response, 'candidates') and response.candidates:
        for part in response.candidates[0].content.parts:
            if hasattr(part, 'inline_data'):
                return base64.b64encode(part.inline_data.data).decode('utf-8')
    
    return ""

async def analyze_document_structure(content: str) -> Dict[str, Any]:
    """Analyze document structure using Gemini"""
    model = genai.GenerativeModel('gemini-3-flash-preview')
    
    prompt = f"""Analyze the structure of this document content:

{content[:3000]}

Identify and return JSON:
{{
  "structure": {{
    "title": "Main title or heading",
    "sections": [{{"heading": "Section name", "level": 1-3, "content_type": "text/list/table"}}],
    "word_count": number,
    "estimated_read_time": "X minutes"
  }},
  "content_quality": {{
    "readability_score": "Easy/Medium/Complex",
    "tone": "Professional/Casual/Technical",
    "issues": ["list of issues found"]
  }},
  "formatting_suggestions": ["Suggestion 1", "Suggestion 2"]
}}"""
    
    response = await model.generate_content_async(prompt)
    result_text = response.text.strip()
    
    if result_text.startswith('```json'):
        result_text = result_text[7:-3].strip()
    elif result_text.startswith('```'):
        result_text = result_text[3:-3].strip()
    
    return json.loads(result_text)

# Auth Endpoints
@api_router.post("/auth/register")
async def register(user_data: UserRegister):
    # Check if user exists
    existing = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "email": user_data.email,
        "password_hash": hash_password(user_data.password),
        "name": user_data.name,
        "subscription_tier": "free",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user_doc)
    
    token = create_token(user_id, user_data.email)
    return {
        "token": token,
        "user": {
            "id": user_id,
            "email": user_data.email,
            "name": user_data.name,
            "subscription_tier": "free"
        }
    }

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user or not verify_password(credentials.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user["id"], user["email"])
    return {
        "token": token,
        "user": {
            "id": user["id"],
            "email": user["email"],
            "name": user["name"],
            "subscription_tier": user.get("subscription_tier", "free")
        }
    }

@api_router.get("/auth/me")
async def get_me(current_user: Dict = Depends(get_current_user)):
    user = await db.users.find_one({"id": current_user["user_id"]}, {"_id": 0, "password_hash": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

# Brand Endpoints
@api_router.post("/brands/generate")
async def generate_brand(request: BrandGenerationRequest, current_user: Dict = Depends(get_current_user)):
    try:
        brand_data = await generate_brand_identity(
            request.business_concept,
            request.industry,
            request.target_audience,
            request.brand_personality or ""
        )
        
        # Generate logo
        color_hexes = [c.get("hex", "") for c in brand_data.get("colors", [])]
        logo_base64 = await generate_logo_image(
            brand_data.get("name", "Brand"),
            brand_data.get("manifesto", ""),
            color_hexes
        )
        
        return {
            "brand_data": brand_data,
            "logo_base64": logo_base64[:50] if logo_base64 else "",
            "message": "Brand generated successfully"
        }
    except Exception as e:
        logging.error(f"Brand generation error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to generate brand: {str(e)}")

@api_router.post("/brands/save")
async def save_brand(brand_data: Dict[str, Any], current_user: Dict = Depends(get_current_user)):
    brand_id = str(uuid.uuid4())
    
    colors = [c.get("hex", "") for c in brand_data.get("colors", [])]
    typography = brand_data.get("typography", {})
    
    brand_doc = {
        "id": brand_id,
        "user_id": current_user["user_id"],
        "name": brand_data.get("name", "Untitled Brand"),
        "concept": brand_data.get("concept", ""),
        "industry": brand_data.get("industry", ""),
        "colors": colors,
        "typography": {
            "heading": typography.get("heading", "Inter"),
            "body": typography.get("body", "Inter"),
            "rationale": typography.get("rationale", "")
        },
        "manifesto": brand_data.get("manifesto", ""),
        "brand_voice": brand_data.get("brand_voice", ""),
        "logo_urls": brand_data.get("logo_urls", []),
        "values": brand_data.get("values", []),
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.brands.insert_one(brand_doc)
    return {"id": brand_id, "message": "Brand saved successfully"}

@api_router.get("/brands")
async def get_brands(current_user: Dict = Depends(get_current_user)):
    brands = await db.brands.find({"user_id": current_user["user_id"]}, {"_id": 0}).to_list(100)
    return brands

@api_router.get("/brands/{brand_id}")
async def get_brand(brand_id: str, current_user: Dict = Depends(get_current_user)):
    brand = await db.brands.find_one({"id": brand_id, "user_id": current_user["user_id"]}, {"_id": 0})
    if not brand:
        raise HTTPException(status_code=404, detail="Brand not found")
    return brand

# Document Endpoints
@api_router.post("/documents/upload")
async def upload_document(doc: DocumentUpload, current_user: Dict = Depends(get_current_user)):
    doc_id = str(uuid.uuid4())
    
    doc_data = {
        "id": doc_id,
        "user_id": current_user["user_id"],
        "brand_id": doc.brand_id,
        "title": doc.title,
        "original_content": doc.content,
        "formatted_content": None,
        "structure_analysis": None,
        "status": "uploaded",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.documents.insert_one(doc_data)
    return {"id": doc_id, "message": "Document uploaded successfully"}

@api_router.post("/documents/{doc_id}/analyze")
async def analyze_document(doc_id: str, current_user: Dict = Depends(get_current_user)):
    doc = await db.documents.find_one({"id": doc_id, "user_id": current_user["user_id"]}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    
    try:
        analysis = await analyze_document_structure(doc["original_content"])
        
        await db.documents.update_one(
            {"id": doc_id},
            {"$set": {"structure_analysis": analysis, "status": "analyzed"}}
        )
        
        return analysis
    except Exception as e:
        logging.error(f"Document analysis error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to analyze document: {str(e)}")

@api_router.post("/documents/{doc_id}/format")
async def format_document(doc_id: str, current_user: Dict = Depends(get_current_user)):
    doc = await db.documents.find_one({"id": doc_id, "user_id": current_user["user_id"]}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    
    brand = None
    if doc.get("brand_id"):
        brand = await db.brands.find_one({"id": doc["brand_id"]}, {"_id": 0})
    
    # Apply formatting based on brand
    formatted = doc["original_content"]
    if brand:
        # Simple formatting application (in real app, this would be more sophisticated)
        formatted = f"""<div style="font-family: {brand['typography']['body']}; color: {brand['colors'][0] if brand['colors'] else '#000000'};">
{doc['original_content']}
</div>"""
    
    await db.documents.update_one(
        {"id": doc_id},
        {"$set": {"formatted_content": formatted, "status": "formatted"}}
    )
    
    return {"formatted_content": formatted, "message": "Document formatted successfully"}

@api_router.get("/documents")
async def get_documents(current_user: Dict = Depends(get_current_user)):
    docs = await db.documents.find({"user_id": current_user["user_id"]}, {"_id": 0}).to_list(100)
    return docs

@api_router.get("/documents/{doc_id}")
async def get_document(doc_id: str, current_user: Dict = Depends(get_current_user)):
    doc = await db.documents.find_one({"id": doc_id, "user_id": current_user["user_id"]}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return doc

# Project Endpoints
@api_router.post("/projects")
async def create_project(project_data: Dict[str, Any], current_user: Dict = Depends(get_current_user)):
    project_id = str(uuid.uuid4())
    
    project = {
        "id": project_id,
        "user_id": current_user["user_id"],
        "name": project_data.get("name", "Untitled Project"),
        "brand_id": project_data.get("brand_id"),
        "document_ids": project_data.get("document_ids", []),
        "status": "active",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.projects.insert_one(project)
    return {"id": project_id, "message": "Project created successfully"}

@api_router.get("/projects")
async def get_projects(current_user: Dict = Depends(get_current_user)):
    projects = await db.projects.find({"user_id": current_user["user_id"]}, {"_id": 0}).to_list(100)
    return projects

@api_router.get("/projects/{project_id}")
async def get_project(project_id: str, current_user: Dict = Depends(get_current_user)):
    project = await db.projects.find_one({"id": project_id, "user_id": current_user["user_id"]}, {"_id": 0})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Get associated brand and documents
    if project.get("brand_id"):
        brand = await db.brands.find_one({"id": project["brand_id"]}, {"_id": 0})
        project["brand"] = brand
    
    if project.get("document_ids"):
        documents = await db.documents.find({"id": {"$in": project["document_ids"]}}, {"_id": 0}).to_list(100)
        project["documents"] = documents
    
    return project

# Dashboard stats
@api_router.get("/dashboard/stats")
async def get_dashboard_stats(current_user: Dict = Depends(get_current_user)):
    user_id = current_user["user_id"]
    
    brands_count = await db.brands.count_documents({"user_id": user_id})
    documents_count = await db.documents.count_documents({"user_id": user_id})
    projects_count = await db.projects.count_documents({"user_id": user_id})
    
    recent_brands = await db.brands.find({"user_id": user_id}, {"_id": 0}).sort("created_at", -1).limit(3).to_list(3)
    recent_documents = await db.documents.find({"user_id": user_id}, {"_id": 0}).sort("created_at", -1).limit(3).to_list(3)
    
    return {
        "brands_count": brands_count,
        "documents_count": documents_count,
        "projects_count": projects_count,
        "recent_brands": recent_brands,
        "recent_documents": recent_documents
    }

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()