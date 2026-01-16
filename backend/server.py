from fastapi import FastAPI, APIRouter, HTTPException, Response, Request, Depends
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import httpx
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError
import certifi

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url, tlsCAFile=certifi.where())
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")


from google.oauth2 import id_token
from google.auth.transport import requests as google_requests

class User(BaseModel):
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None
    created_at: datetime

class SessionCreate(BaseModel):
    session_id: str

class SessionResponse(BaseModel):
    user: User
    session_token: str

class GoogleOAuthRequest(BaseModel):
    auth_code: Optional[str] = None
    redirect_uri: Optional[str] = None
    access_token: Optional[str] = None

class Sheet(BaseModel):
    sheet_id: str
    user_id: str
    google_sheet_id: str
    sheet_name: str
    schema: List[Dict[str, str]]
    api_key: str
    created_at: datetime
    updated_at: datetime

class SheetCreate(BaseModel):
    sheet_name: str
    columns: List[Dict[str, str]]

class SheetUpdate(BaseModel):
    sheet_name: Optional[str] = None
    columns: Optional[List[Dict[str, str]]] = None

class SheetDataQuery(BaseModel):
    limit: Optional[int] = 100
    offset: Optional[int] = 0

class SheetDataInsert(BaseModel):
    data: Dict[str, Any]

class SheetDataUpdate(BaseModel):
    id: str
    data: Dict[str, Any]

class SheetDataDelete(BaseModel):
    id: str

async def get_current_user(request: Request) -> User:
    session_token = request.cookies.get("session_token")
    if not session_token:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            session_token = auth_header.replace("Bearer ", "")
    
    if not session_token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    session_doc = await db.user_sessions.find_one(
        {"session_token": session_token},
        {"_id": 0}
    )
    
    if not session_doc:
        raise HTTPException(status_code=401, detail="Invalid session")
    
    expires_at = session_doc["expires_at"]
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="Session expired")
    
    user_doc = await db.users.find_one(
        {"user_id": session_doc["user_id"]},
        {"_id": 0}
    )
    
    if not user_doc:
        raise HTTPException(status_code=404, detail="User not found")
    
    return User(**user_doc)

async def get_user_google_creds(user_id: str) -> Optional[Credentials]:
    google_auth = await db.google_auth.find_one(
        {"user_id": user_id},
        {"_id": 0}
    )
    
    if not google_auth:
        logging.warning(f"No Google auth record found for user {user_id}")
        return None
    
    expiry = google_auth.get("token_expiry")
    logging.info(f"Checking creds for {user_id}, expiry: {expiry}")
    
    if isinstance(expiry, str):
        expiry = datetime.fromisoformat(expiry)
    
    # Google Auth library internal comparisons expect naive datetimes (UTC)
    if expiry and expiry.tzinfo is not None:
        expiry = expiry.astimezone(timezone.utc).replace(tzinfo=None)

    creds = Credentials(
        token=google_auth.get("access_token"),
        refresh_token=google_auth.get("refresh_token"),
        token_uri="https://oauth2.googleapis.com/token",
        client_id=os.environ.get("GOOGLE_CLIENT_ID"),
        client_secret=os.environ.get("GOOGLE_CLIENT_SECRET"),
        expiry=expiry
    )
    
    if creds.expired:
        logging.info(f"Creds expired for {user_id}. Refresh token present: {bool(creds.refresh_token)}")
        if not creds.refresh_token:
            # Implicit flow tokens cannot be refreshed.
            # If expired, we must treat as not connected.
            logging.warning(f"Implicit token expired for {user_id}. Treating as disconnected.")
            return None

    if creds.expired and creds.refresh_token:
        try:
            creds.refresh(google_requests.Request())
            await db.google_auth.update_one(
                {"user_id": user_id},
                {"$set": {
                    "access_token": creds.token,
                    "token_expiry": creds.expiry
                }}
            )
        except Exception as e:
            logging.error(f"Failed to refresh token for user {user_id}: {str(e)}")
            return None
    
    return creds

@api_router.post("/auth/session")
async def create_session(session_data: SessionCreate, response: Response):
    try:
        # Verify the Google ID token
        idinfo = id_token.verify_oauth2_token(
            session_data.session_id, 
            google_requests.Request(), 
            os.environ.get("GOOGLE_CLIENT_ID")
        )
        
        user_data = {
            "email": idinfo["email"],
            "name": idinfo.get("name", idinfo["email"]),
            "picture": idinfo.get("picture")
        }
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Invalid Google token: {str(e)}")
    
    user_id = f"user_{uuid.uuid4().hex[:12]}"
    existing_user = await db.users.find_one(
        {"email": user_data["email"]},
        {"_id": 0}
    )
    
    if existing_user:
        user_id = existing_user["user_id"]
        await db.users.update_one(
            {"user_id": user_id},
            {"$set": {
                "name": user_data["name"],
                "picture": user_data.get("picture")
            }}
        )
    else:
        user_doc = {
            "user_id": user_id,
            "email": user_data["email"],
            "name": user_data["name"],
            "picture": user_data.get("picture"),
            "created_at": datetime.now(timezone.utc)
        }
        await db.users.insert_one(user_doc)
    
    session_token = uuid.uuid4().hex
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    
    session_doc = {
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": expires_at,
        "created_at": datetime.now(timezone.utc)
    }
    await db.user_sessions.insert_one(session_doc)
    
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=7*24*60*60
    )
    
    user = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    return {"user": user, "session_token": session_token}

@api_router.get("/auth/me")
async def get_me(user: User = Depends(get_current_user)):
    return user

@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    session_token = request.cookies.get("session_token")
    if session_token:
        await db.user_sessions.delete_many({"session_token": session_token})
    response.delete_cookie("session_token", path="/")
    return {"message": "Logged out successfully"}

@api_router.post("/google/connect")
async def connect_google(oauth_request: GoogleOAuthRequest, user: User = Depends(get_current_user)):
    try:
        if oauth_request.access_token:
            # Client-side implicit flow: we already have the token
            access_token = oauth_request.access_token
            # Note: implicit flow tokens don't come with refresh tokens and are short-lived
            # We treat them as valid until they expire
            
            google_auth_doc = {
                "user_id": user.user_id,
                "access_token": access_token,
                "refresh_token": None, # Implicit flow doesn't provide refresh token
                "token_expiry": (datetime.now(timezone.utc) + timedelta(hours=1)).replace(tzinfo=None),
                "created_at": datetime.now(timezone.utc)
            }
            
            logging.info(f"Saving Google Auth for user: {user.user_id}")
            await db.google_auth.delete_many({"user_id": user.user_id})
            await db.google_auth.insert_one(google_auth_doc)
            
            return {"message": "Google account connected successfully"}

        elif oauth_request.auth_code and oauth_request.redirect_uri:
            # Server-side flow (legacy/alternative)
            from google_auth_oauthlib.flow import Flow
            
            flow = Flow.from_client_config(
                {
                    "web": {
                        "client_id": os.environ.get("GOOGLE_CLIENT_ID"),
                        "client_secret": os.environ.get("GOOGLE_CLIENT_SECRET"),
                        "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                        "token_uri": "https://oauth2.googleapis.com/token",
                        "redirect_uris": [oauth_request.redirect_uri]
                    }
                },
                scopes=[
                    "https://www.googleapis.com/auth/spreadsheets",
                    "https://www.googleapis.com/auth/drive.file"
                ]
            )
            flow.redirect_uri = oauth_request.redirect_uri
            
            flow.fetch_token(code=oauth_request.auth_code)
            credentials = flow.credentials
            
            google_auth_doc = {
                "user_id": user.user_id,
                "access_token": credentials.token,
                "refresh_token": credentials.refresh_token,
                "token_expiry": (datetime.now(timezone.utc) + timedelta(hours=1)).replace(tzinfo=None),
                "created_at": datetime.now(timezone.utc)
            }
            
            await db.google_auth.delete_many({"user_id": user.user_id})
            await db.google_auth.insert_one(google_auth_doc)
            
            return {"message": "Google account connected successfully"}
        
        else:
            raise HTTPException(status_code=400, detail="Either access_token or auth_code+redirect_uri is required")

    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to connect Google account: {str(e)}")

@api_router.get("/google/status")
async def google_connection_status(user: User = Depends(get_current_user)):
    creds = await get_user_google_creds(user.user_id)
    return {"connected": creds is not None}

@api_router.post("/sheets", response_model=Sheet)
async def create_sheet(sheet_create: SheetCreate, user: User = Depends(get_current_user)):
    # Validate sheet name: lowercase and no spaces
    if sheet_create.sheet_name != sheet_create.sheet_name.lower().replace(" ", ""):
        raise HTTPException(status_code=400, detail="Sheet name must be lowercase and contain no spaces")

    creds = await get_user_google_creds(user.user_id)
    if not creds:
        raise HTTPException(status_code=400, detail="Google account not connected")
    
    try:
        service = build('sheets', 'v4', credentials=creds)
        
        spreadsheet = {
            'properties': {
                'title': sheet_create.sheet_name
            }
        }
        spreadsheet = service.spreadsheets().create(body=spreadsheet).execute()
        google_sheet_id = spreadsheet['spreadsheetId']
        
        columns_with_id = [{"name": "id", "type": "text"}] + sheet_create.columns
        header_row = [col["name"] for col in columns_with_id]
        
        service.spreadsheets().values().update(
            spreadsheetId=google_sheet_id,
            range='Sheet1!A1',
            valueInputOption='RAW',
            body={'values': [header_row]}
        ).execute()
        
        sheet_id = f"sheet_{uuid.uuid4().hex[:12]}"
        api_key = f"sk_{uuid.uuid4().hex}"
        
        sheet_doc = {
            "sheet_id": sheet_id,
            "user_id": user.user_id,
            "google_sheet_id": google_sheet_id,
            "sheet_name": sheet_create.sheet_name,
            "schema": columns_with_id,
            "api_key": api_key,
            "created_at": datetime.now(timezone.utc),
            "updated_at": datetime.now(timezone.utc)
        }
        
        await db.sheets.insert_one(sheet_doc)
        return Sheet(**sheet_doc)
    
    except HttpError as e:
        raise HTTPException(status_code=500, detail=f"Google Sheets API error: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create sheet: {str(e)}")

@api_router.get("/sheets", response_model=List[Sheet])
async def get_sheets(user: User = Depends(get_current_user)):
    sheets = await db.sheets.find({"user_id": user.user_id}, {"_id": 0}).to_list(1000)
    return sheets

@api_router.get("/sheets/{sheet_id}", response_model=Sheet)
async def get_sheet(sheet_id: str, user: User = Depends(get_current_user)):
    sheet = await db.sheets.find_one(
        {"sheet_id": sheet_id, "user_id": user.user_id},
        {"_id": 0}
    )
    if not sheet:
        raise HTTPException(status_code=404, detail="Sheet not found")
    return Sheet(**sheet)

@api_router.put("/sheets/{sheet_id}", response_model=Sheet)
async def update_sheet(sheet_id: str, sheet_update: SheetUpdate, user: User = Depends(get_current_user)):
    sheet = await db.sheets.find_one(
        {"sheet_id": sheet_id, "user_id": user.user_id},
        {"_id": 0}
    )
    if not sheet:
        raise HTTPException(status_code=404, detail="Sheet not found")
    
    update_data = {}
    if sheet_update.sheet_name:
        # Validate sheet name: lowercase and no spaces
        if sheet_update.sheet_name != sheet_update.sheet_name.lower().replace(" ", ""):
            raise HTTPException(status_code=400, detail="Sheet name must be lowercase and contain no spaces")
        update_data["sheet_name"] = sheet_update.sheet_name
    if sheet_update.columns:
        columns_with_id = [{"name": "id", "type": "text"}] + sheet_update.columns
        update_data["schema"] = columns_with_id
        
        creds = await get_user_google_creds(user.user_id)
        if creds:
            try:
                service = build('sheets', 'v4', credentials=creds)
                header_row = [col["name"] for col in columns_with_id]
                service.spreadsheets().values().update(
                    spreadsheetId=sheet["google_sheet_id"],
                    range='Sheet1!A1',
                    valueInputOption='RAW',
                    body={'values': [header_row]}
                ).execute()
            except Exception as e:
                logging.error(f"Failed to update Google Sheet headers: {e}")
    
    update_data["updated_at"] = datetime.now(timezone.utc)
    await db.sheets.update_one(
        {"sheet_id": sheet_id},
        {"$set": update_data}
    )
    
    updated_sheet = await db.sheets.find_one({"sheet_id": sheet_id}, {"_id": 0})
    return Sheet(**updated_sheet)

@api_router.delete("/sheets/{sheet_id}")
async def delete_sheet(sheet_id: str, user: User = Depends(get_current_user)):
    result = await db.sheets.delete_one({"sheet_id": sheet_id, "user_id": user.user_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Sheet not found")
    return {"message": "Sheet deleted successfully"}

async def verify_api_key(request: Request) -> Sheet:
    api_key = request.headers.get("X-API-Key")
    if not api_key:
        raise HTTPException(status_code=401, detail="API key required")
    
    sheet = await db.sheets.find_one({"api_key": api_key}, {"_id": 0})
    if not sheet:
        raise HTTPException(status_code=401, detail="Invalid API key")
    
    return Sheet(**sheet)

@api_router.get("/v1/sheets/{sheet_id}")
async def get_sheet_data(
    sheet_id: str,
    limit: int = 100,
    offset: int = 0,
    sheet: Sheet = Depends(verify_api_key)
):
    if sheet.sheet_id != sheet_id:
        raise HTTPException(status_code=403, detail="API key does not match sheet")
    
    creds = await get_user_google_creds(sheet.user_id)
    if not creds:
        raise HTTPException(status_code=500, detail="Google credentials not found")
    
    try:
        service = build('sheets', 'v4', credentials=creds)
        result = service.spreadsheets().values().get(
            spreadsheetId=sheet.google_sheet_id,
            range='Sheet1'
        ).execute()
        
        values = result.get('values', [])
        if not values or len(values) < 2:
            return {"success": True, "data": []}
        
        headers = values[0]
        data_rows = values[1:]
        
        data = []
        for row in data_rows[offset:offset+limit]:
            row_dict = {}
            for i, header in enumerate(headers):
                row_dict[header] = row[i] if i < len(row) else ""
            data.append(row_dict)
        
        return {"success": True, "data": data, "total": len(data_rows)}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch data: {str(e)}")

@api_router.post("/v1/sheets/{sheet_id}")
async def add_sheet_data(
    sheet_id: str,
    data: Dict[str, Any],
    sheet: Sheet = Depends(verify_api_key)
):
    if sheet.sheet_id != sheet_id:
        raise HTTPException(status_code=403, detail="API key does not match sheet")
    
    creds = await get_user_google_creds(sheet.user_id)
    if not creds:
        raise HTTPException(status_code=500, detail="Google credentials not found")
    
    try:
        service = build('sheets', 'v4', credentials=creds)
        
        row_id = str(uuid.uuid4())[:8]
        headers = [col["name"] for col in sheet.schema]
        row_values = [row_id if header == "id" else data.get(header, "") for header in headers]
        
        service.spreadsheets().values().append(
            spreadsheetId=sheet.google_sheet_id,
            range='Sheet1',
            valueInputOption='RAW',
            body={'values': [row_values]}
        ).execute()
        
        return {"success": True, "id": row_id, "message": "Data added successfully"}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to add data: {str(e)}")

@api_router.put("/v1/sheets/{sheet_id}")
async def update_sheet_data(
    sheet_id: str,
    update_data: SheetDataUpdate,
    sheet: Sheet = Depends(verify_api_key)
):
    if sheet.sheet_id != sheet_id:
        raise HTTPException(status_code=403, detail="API key does not match sheet")
    
    creds = await get_user_google_creds(sheet.user_id)
    if not creds:
        raise HTTPException(status_code=500, detail="Google credentials not found")
    
    try:
        service = build('sheets', 'v4', credentials=creds)
        result = service.spreadsheets().values().get(
            spreadsheetId=sheet.google_sheet_id,
            range='Sheet1'
        ).execute()
        
        values = result.get('values', [])
        if not values:
            raise HTTPException(status_code=404, detail="No data found")
        
        headers = values[0]
        row_index = None
        
        for i, row in enumerate(values[1:], start=2):
            if row and row[0] == update_data.id:
                row_index = i
                break
        
        if row_index is None:
            raise HTTPException(status_code=404, detail="Row not found")
        
        updated_row = []
        for header in headers:
            if header == "id":
                updated_row.append(update_data.id)
            elif header in update_data.data:
                updated_row.append(update_data.data[header])
            else:
                col_index = headers.index(header)
                updated_row.append(values[row_index-1][col_index] if col_index < len(values[row_index-1]) else "")
        
        service.spreadsheets().values().update(
            spreadsheetId=sheet.google_sheet_id,
            range=f'Sheet1!A{row_index}',
            valueInputOption='RAW',
            body={'values': [updated_row]}
        ).execute()
        
        return {"success": True, "message": "Data updated successfully"}
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to update data: {str(e)}")

@api_router.delete("/v1/sheets/{sheet_id}")
async def delete_sheet_data(
    sheet_id: str,
    delete_data: SheetDataDelete,
    sheet: Sheet = Depends(verify_api_key)
):
    if sheet.sheet_id != sheet_id:
        raise HTTPException(status_code=403, detail="API key does not match sheet")
    
    creds = await get_user_google_creds(sheet.user_id)
    if not creds:
        raise HTTPException(status_code=500, detail="Google credentials not found")
    
    try:
        service = build('sheets', 'v4', credentials=creds)
        result = service.spreadsheets().values().get(
            spreadsheetId=sheet.google_sheet_id,
            range='Sheet1'
        ).execute()
        
        values = result.get('values', [])
        if not values:
            raise HTTPException(status_code=404, detail="No data found")
        
        row_index = None
        for i, row in enumerate(values[1:], start=1):
            if row and row[0] == delete_data.id:
                row_index = i
                break
        
        if row_index is None:
            raise HTTPException(status_code=404, detail="Row not found")
        
        request_body = {
            'requests': [
                {
                    'deleteDimension': {
                        'range': {
                            'sheetId': 0,
                            'dimension': 'ROWS',
                            'startIndex': row_index,
                            'endIndex': row_index + 1
                        }
                    }
                }
            ]
        }
        
        service.spreadsheets().batchUpdate(
            spreadsheetId=sheet.google_sheet_id,
            body=request_body
        ).execute()
        
        return {"success": True, "message": "Data deleted successfully"}
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to delete data: {str(e)}")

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