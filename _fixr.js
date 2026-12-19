const fs=require('fs');
let p='C:/Users/tamil/AppData/Local/Temp/opencode/ic-cf/src/app/api/admin/reviews/route.ts';
let s=fs.readFileSync(p,'utf8');
s=s.replaceAll("const body = await req.json().catch(() => ({}));","const body = await req.json().catch(() => ({})) as any;");
fs.writeFileSync(p,s); console.log('ok');
