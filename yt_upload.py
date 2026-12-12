# YouTube Data API ile yükleme (sadece standart kütüphane). Kullanım: python3 yt_upload.py out/<id>.json
import json, os, sys, urllib.request, urllib.parse
m = json.load(open(sys.argv[1], encoding='utf-8'))
tok = json.load(urllib.request.urlopen(urllib.request.Request('https://oauth2.googleapis.com/token', data=urllib.parse.urlencode({
    'client_id': os.environ['YT_CLIENT_ID'], 'client_secret': os.environ['YT_CLIENT_SECRET'],
    'refresh_token': os.environ['YT_REFRESH_TOKEN'], 'grant_type': 'refresh_token'}).encode())))['access_token']
body = {'snippet': {'title': m['title'][:100], 'description': m['description'], 'categoryId': '17',
                    'tags': ['kim kazanır', 'futbol', 'shorts']},
        'status': {'privacyStatus': os.environ.get('YT_PRIVACY', 'private'), 'selfDeclaredMadeForKids': False}}
vid = sys.argv[1][:-5] + '.mp4'; size = os.path.getsize(vid)
r = urllib.request.urlopen(urllib.request.Request(
    'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
    data=json.dumps(body).encode(), method='POST',
    headers={'Authorization': 'Bearer ' + tok, 'Content-Type': 'application/json; charset=UTF-8',
             'X-Upload-Content-Type': 'video/mp4', 'X-Upload-Content-Length': str(size)}))
loc = r.headers['Location']
with open(vid, 'rb') as f:
    res = json.load(urllib.request.urlopen(urllib.request.Request(loc, data=f.read(), method='PUT',
          headers={'Authorization': 'Bearer ' + tok, 'Content-Type': 'video/mp4'})))
print('Yüklendi: https://youtube.com/shorts/' + res['id'], res.get('status', {}).get('privacyStatus'))
