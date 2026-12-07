# Windows 11 – YouTube API Setup (Hindi)

## 1. Google Cloud
1. Open https://console.cloud.google.com/ and create/select a project.
2. Enable **YouTube Data API v3** in APIs & Services → Library.
3. Configure Google Auth Platform / OAuth consent screen.
4. Create an OAuth Client ID of type **Desktop app**.
5. Download the OAuth JSON and place it locally in this scripts folder as `client_secret.json`.
6. If the OAuth app is in Testing mode, add your Google account as a test user.

## 2. Python environment
Install Python 3.10+ and open Command Prompt in this scripts folder:

```bat
py -m venv .venv
.venv\\Scripts\\activate
py -m pip install -r requirements.txt
```

## 3. Configure
Copy `.env.example` to `.env`, then edit the MP4 path and metadata. Keep `PRIVACY_STATUS=private` for the first test. Confirm the made-for-kids setting is accurate.

Run:

```bat
py youtube_upload.py
```

The first run opens Google's OAuth consent flow. The local token is saved as `token.json`. Never share or commit `client_secret.json`, `token.json`, or `.env`.

## 4. Troubleshooting
- `file not found`: check the full MP4 path.
- `invalid_client`: download the correct Desktop OAuth JSON.
- `invalid_grant`: remove local token.json and authorize again.
- `quotaExceeded`: stop retries and check the Google Cloud quota dashboard.
- `insufficientPermissions`: verify API enablement, OAuth scopes and channel eligibility.

Official docs:
- https://developers.google.com/youtube/v3/guides/uploading_a_video
- https://developers.google.com/youtube/v3/docs/videos/insert
- https://developers.google.com/identity/protocols/oauth2
