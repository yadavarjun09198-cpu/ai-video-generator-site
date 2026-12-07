"""Resumable YouTube Data API v3 uploader. Keep OAuth files private."""
import os
import sys
from pathlib import Path

from dotenv import load_dotenv
from google_auth_oauthlib.flow import InstalledAppFlow
from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload
from googleapiclient.errors import HttpError

SCOPES = ["https://www.googleapis.com/auth/youtube.upload"]

def get_youtube():
    client_file = Path(os.getenv("CLIENT_SECRETS_FILE", "client_secret.json"))
    token_file = Path(os.getenv("TOKEN_FILE", "token.json"))
    if not client_file.is_file():
        raise FileNotFoundError(f"OAuth client JSON not found: {client_file.resolve()}")
    creds = None
    if token_file.exists():
        creds = Credentials.from_authorized_user_file(str(token_file), SCOPES)
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            flow = InstalledAppFlow.from_client_secrets_file(str(client_file), SCOPES)
            creds = flow.run_local_server(port=0)
        token_file.write_text(creds.to_json(), encoding="utf-8")
        try:
            token_file.chmod(0o600)
        except OSError:
            pass
    return build("youtube", "v3", credentials=creds)

def main():
    load_dotenv()
    video = Path(os.environ["VIDEO_FILE"]).expanduser()
    if not video.is_file():
        raise FileNotFoundError(f"Video not found: {video}")
    title = os.environ["TITLE"].strip()
    if not title:
        raise ValueError("TITLE cannot be empty")
    description = os.getenv("DESCRIPTION", "")
    tags = [x.strip() for x in os.getenv("TAGS", "").split(",") if x.strip()]
    category = os.getenv("CATEGORY_ID", "22")
    privacy = os.getenv("PRIVACY_STATUS", "private").lower()
    kids = os.getenv("MADE_FOR_KIDS", "").lower()
    thumbnail = os.getenv("THUMBNAIL_FILE", "").strip()
    if thumbnail and not Path(thumbnail).expanduser().is_file():
        raise FileNotFoundError(f"Thumbnail not found: {thumbnail}")
    if privacy not in {"private", "unlisted", "public"}:
        raise ValueError("PRIVACY_STATUS must be private, unlisted, or public")
    if kids not in {"true", "false"}:
        raise ValueError("Set MADE_FOR_KIDS=true or false based on the content")

    body = {
        "snippet": {"title": title, "description": description, "tags": tags, "categoryId": category},
        "status": {"privacyStatus": privacy, "selfDeclaredMadeForKids": kids == "true"},
    }
    print("\nUPLOAD REVIEW")
    print("File:", video.resolve())
    print("Size MB:", round(video.stat().st_size / 1048576, 2))
    print("Title:", title)
    print("Description:", description)
    print("Tags:", tags)
    print("Category:", category, "| Privacy:", privacy, "| Made for kids:", kids)
    print("Thumbnail:", str(Path(thumbnail).expanduser()) if thumbnail else "Not set")
    if input('Type UPLOAD to start the real upload: ').strip() != "UPLOAD":
        print("Cancelled. No upload started.")
        return

    youtube = get_youtube()
    media = MediaFileUpload(str(video), chunksize=8 * 1024 * 1024, resumable=True, mimetype="video/*")
    request = youtube.videos().insert(part="snippet,status", body=body, media_body=media)
    response = None
    while response is None:
        status, response = request.next_chunk()
        if status:
            print(f"Progress: {int(status.progress() * 100)}%")
    video_id = response.get("id")
    if not video_id:
        raise RuntimeError("No video ID returned. Check YouTube Studio before retrying.")
    result = youtube.videos().list(part="snippet,status", id=video_id).execute()
    items = result.get("items", [])
    if not items:
        raise RuntimeError(f"Upload returned {video_id}, but verification read-back failed.")
    item = items[0]
    if thumbnail:
        thumb_path = Path(thumbnail).expanduser()
        youtube.thumbnails().set(videoId=video_id, media_body=MediaFileUpload(str(thumb_path))).execute()
        print("Thumbnail uploaded.")
    print("\nUPLOAD VERIFIED")
    print("Video ID:", video_id)
    print("URL:", f"https://www.youtube.com/watch?v={video_id}")
    print("Verified title:", item.get("snippet", {}).get("title"))
    print("Verified privacy:", item.get("status", {}).get("privacyStatus"))

if __name__ == "__main__":
    try:
        main()
    except HttpError as e:
        print("YouTube API error:", e, file=sys.stderr)
        raise SystemExit(2)
    except Exception as e:
        print("Error:", e, file=sys.stderr)
        raise SystemExit(1)
