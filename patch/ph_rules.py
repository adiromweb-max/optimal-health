import re,sys
p='app/index.html'
s=open(p,encoding='utf-8').read()
css=open('/tmp/ph/package/src/duotone/style.css',encoding='utf-8').read()
used=set(re.findall(r'<Ph name="([a-z0-9-]+)"',s))|set(re.findall(r'name=\{[^}]*?"([a-z0-9-]+)"\s*:\s*"([a-z0-9-]+)"',s) and [] )
for a,b in re.findall(r'<Ph name=\{[^}]*?"([a-z0-9-]+)"\s*:\s*"([a-z0-9-]+)"',s): used|={a,b}
mod=open('patch/clinic.jsx',encoding='utf-8').read()
names=set(re.findall(r'\.ph-duotone\.ph-([a-z0-9-]+):before',css))
used|={t for t in re.findall(r'"([a-z0-9-]+)"',mod) if t in names}
used|={'first-aid-kit','check','chat-text','link','device-mobile-camera','key','pencil-simple','plus'}
missing=[n for n in sorted(used) if f'.ph-duotone.ph-{n}:before' not in s]
out=[]
for n in missing:
    rules=re.findall(r'\.ph-duotone\.ph-'+re.escape(n)+r':(?:before|after) \{[^}]*\}',css)
    if not rules: print('NOFONT',n); continue
    out+=rules
i=s.index('.ph-duotone {')
s=s[:i]+'\n'.join(out)+'\n'+s[i:]
open(p,'w',encoding='utf-8').write(s)
print('added',missing)
