# YouTube Automation Skill (Hindi)

यह Claude Skill official YouTube Data API v3 के माध्यम से MP4 upload workflow समझाता/चलाने में मदद करता है।

## Claude में install
Claude → Customize → Skills → + Create skill → Upload a skill → ZIP select करें → Enable करें।

## Local setup
1. Google Cloud Console में project बनाकर YouTube Data API v3 enable करें।
2. OAuth consent screen configure करें।
3. OAuth Client ID में Desktop app बनाकर JSON डाउनलोड करें।
4. JSON को local project की scripts directory में client_secret.json नाम से रखें।
5. Python 3.10+ install करें।
6. CMD में चलाएँ:
   py -m venv .venv
   .venv\Scripts\activate
   py -m pip install -r requirements.txt
7. .env.example की copy .env बनाकर MP4 path और metadata भरें।
8. पहली बार private upload test करें।

## सुरक्षा
.env, client_secret.json और token.json को कभी GitHub पर commit न करें। Upload से पहले script confirmation मांगती है। Public upload के लिए अलग से स्पष्ट approval आवश्यक है।

Official docs:
https://developers.google.com/youtube/v3/guides/uploading_a_video
https://developers.google.com/youtube/v3/docs/videos/insert
https://support.claude.com/en/articles/12512180-use-skills-in-claude
