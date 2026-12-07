---
name: youtube-automation
description: Prepare and upload user-approved videos to YouTube through the official YouTube Data API v3, including metadata, thumbnails, privacy settings, resumable upload and verification.
---

# YouTube Automation Skill

Help the user prepare and, only after explicit approval, upload a video using YouTube Data API v3.

## Safety and truthfulness
- A Skill is instructions, not a video model or an always-running service.
- Never request passwords, client secrets, refresh tokens, or API keys in chat.
- Never claim upload/publish success until the API returns a video ID and a follow-up videos.list read verifies the resource.
- Before every upload, show the exact local file, title, description, tags, category, made-for-kids setting, privacy, and thumbnail, then obtain explicit approval.
- Default privacy to private. Never switch to public or unlisted without explicit user confirmation.
- Never promise unlimited uploads, views, monetization, or unlimited free quota.
- Use official API docs and current quota rules. Stop on quotaExceeded; do not loop retries.
- Never commit .env, OAuth client secrets, token.json, or user data to GitHub.

## Workflow
1. Locate and validate the intended MP4.
2. Prepare accurate title, description, relevant tags, category and thumbnail.
3. Ask the user to confirm audience designation (made for kids or not); do not guess.
4. Show complete upload summary and request explicit confirmation.
5. Authenticate through Google OAuth 2.0; use the narrowest suitable scopes.
6. Upload with resumable upload support and retry only transient failures with backoff.
7. Record returned video ID.
8. Read resource back through videos.list and verify title and privacy.
9. Report verified YouTube URL and any pending actions.

## API
- YouTube Data API v3
- Upload: videos.insert, part=snippet,status
- Thumbnail: thumbnails.set
- Verification: videos.list
- Upload scope: https://www.googleapis.com/auth/youtube.upload

## Errors
- invalid_grant: re-run OAuth consent and renew local token.
- quotaExceeded: stop and inspect Google Cloud quota.
- insufficientPermissions: re-authorize required scope and confirm channel access.
- uploadLimitExceeded: stop; inspect channel/account restrictions.
- fileNotFound: correct the local path.
- network interruption: resume the existing resumable session; avoid duplicate uploads.

## Hindi response style
When user prefers Hindi, explain every step in simple Hindi/Hinglish, with exact Windows commands and common fixes.

## Required deliverables
Provide metadata proposal, upload checklist, OAuth setup, runnable instructions, private test guidance, and verified link only after successful read-back.
