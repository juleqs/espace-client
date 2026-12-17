// Preview only: a real email OTP and entirely fictitious records. No customer DB reads.
const URL_BASE = "https://cjkvwrraqdcmorpsxfik.supabase.co/auth/v1";
const PATH = "/api/demo-auth";
const COOKIE = "__Host-opli-demo";
const headers = {
  "Cache-Control": "no-store, private",
  "Content-Type": "text/html; charset=utf-8",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "same-origin",
  "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"
};
const configured = () => process.env.VERCEL_ENV === "preview" &&
  process.env.VERCEL_GIT_COMMIT_REF === "staging-auth-demo" &&
  /^sb_publishable_/.test(process.env.DEMO_AUTH_PUBLISHABLE_KEY || "") &&
  Boolean(process.env.DEMO_AUTH_EMAIL);
const norm = s => String(s || "").trim().toLowerCase();
const allowed = email => !!email && norm(email) === norm(process.env.DEMO_AUTH_EMAIL);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[c]);
const tokenFrom = req => (req.headers.get("cookie") || "").split(";").map(s=>s.trim()).find(s=>s.startsWith(COOKIE+"="))?.slice(COOKIE.length+1) || "";
const cookie = (token, maxAge) => COOKIE+"="+token+"; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age="+maxAge;
const page = (title,body,status=200,extra={}) => new Response(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} — OPLI TV</title><style>
*{box-sizing:border-box}body{margin:0;font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;background:#101722;color:#f5f7fb;min-height:100vh;display:grid;place-items:center;padding:24px}main{width:min(100%,510px);padding:36px;border:1px solid #293443;border-radius:26px;background:#171f2c;box-shadow:0 30px 70px #0004}header{text-align:center;margin-bottom:32px}header img{width:116px;max-height:46px;object-fit:contain;background:white;border-radius:8px;padding:6px}small,.muted{color:#a5afbf}h1{font-size:26px;line-height:1.2;margin:15px 0 10px}p{margin:12px 0}label{display:block;font-weight:600;margin:18px 0 6px}input,button{font:inherit;width:100%;padding:14px;border-radius:12px;border:1px solid #374759}input{background:#101722;color:white}button{background:#007aff;color:white;font-weight:650;border:0;margin-top:16px;cursor:pointer}button.secondary{background:#263344}input[name=code]{letter-spacing:.55em;font-size:26px;text-align:center;font-variant-numeric:tabular-nums}a{color:#8dbdff}.notice{padding:10px 14px;border-left:3px solid #79b3ff;background:#23354b;border-radius:7px}.sub{padding:16px;border:1px solid #354253;border-radius:16px;margin:14px 0}.sub h2{font-size:18px;margin:0 0 8px}.row{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:8px}code{color:#b8d8ff}strong.days{font-size:24px;color:#8dbdff}footer{text-align:center;margin-top:24px;font-size:13px;color:#a5afbf}@media(max-width:420px){main{padding:25px}}
</style></head><body><main><header><img src="/logo-oplitv.png" alt="OPLI TV"><p class="muted">Environnement de démonstration</p></header>${body}<footer>Aucune donnée réelle de client · OPLI TV</footer></main></body></html>`,{status,headers:{...headers,...extra}});
const login = (notice="") => page("Connexion",`<h1>Connectez-vous</h1><p class="muted">Test de connexion par code reçu par e-mail.</p>${notice?'<p class="notice" role="status">'+esc(notice)+'</p>':""}<form method="post" action="${PATH}"><input type="hidden" name="action" value="send"><label for="email">Adresse e-mail de test</label><input id="email" name="email" type="email" autocomplete="email" required placeholder="nom@exemple.com"><button>Recevoir mon code</button></form>`);
const verifyPage = (email,notice="Code envoyé. Vérifiez votre boîte de réception.") => page("Vérification",`<h1>Entrez votre code</h1><p class="muted">Saisissez les six chiffres reçus par e-mail.</p><p class="notice" role="status">${esc(notice)}</p><form method="post" action="${PATH}"><input type="hidden" name="action" value="verify"><input type="hidden" name="email" value="${esc(email)}"><label for="code">Code de vérification</label><input id="code" name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required autofocus><button>Vérifier mon code</button></form><form method="post" action="${PATH}"><input type="hidden" name="action" value="send"><input type="hidden" name="email" value="${esc(email)}"><button class="secondary">Renvoyer un code</button></form><p><a href="${PATH}">Changer d'adresse</a></p>`);
const unavailable = () => page("Test non configuré", "<h1>Configuration en attente</h1><p>Le test doit être activé uniquement sur la prévisualisation autorisée.</p>",503);
const redirect = (newCookie) => new Response(null,{status:303,headers:{Location:PATH,"Cache-Control":"no-store","Set-Cookie":newCookie}});
async function auth(endpoint, body, token) {
 const h = {apikey:process.env.DEMO_AUTH_PUBLISHABLE_KEY,"Content-Type":"application/json"};
 if (token) h.Authorization="Bearer "+token;
 const r=await fetch(URL_BASE+endpoint,{method:body===undefined?"GET":"POST",headers:h,...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(10000)});
 let data={}; try{data=await r.json()}catch{}
 return {ok:r.ok,data,status:r.status};
}
const days = date => Math.max(0,Math.ceil((Date.parse(date+"T00:00:00Z")-Date.now())/86400000));
const displayDate = date => new Intl.DateTimeFormat("fr-FR",{dateStyle:"long",timeZone:"UTC"}).format(new Date(date+"T00:00:00Z"));
function profile(email) {
 const samples=[["Abonnement 1","DEMO-001","DEMO-FICTIF-001","2027-06-01"],["Abonnement 2","DEMO-002","DEMO-FICTIF-002","2027-12-01"]];
 return page("Mon espace",`<h1>Connexion réussie</h1><p>Bienvenue, ${esc(email)}.</p><p class="muted">Abonnements et accès fictifs, sans service associé.</p>${samples.map(([name,id,pwd,date])=>`<section class="sub"><h2>${name}</h2><div class="row"><span>Jours restants</span><strong class="days">${days(date)}</strong></div><div class="row"><span>Expiration</span><strong>${displayDate(date)}</strong></div><div class="row"><span>Identifiant fictif</span><code>${id}</code></div><details><summary>Voir le mot de passe fictif</summary><code>${pwd}</code></details></section>`).join("")}<form method="post" action="${PATH}"><input type="hidden" name="action" value="logout"><button class="secondary">Se déconnecter</button></form>`);
}
export async function GET(request) {
 if (!configured()) return unavailable();
 const token=tokenFrom(request);
 if (!token) return login();
 try {
   const user=await auth("/user",undefined,token);
   if(user.ok && allowed(user.data.email)) return profile(user.data.email);
 }catch{}
 return redirect(cookie("",0));
}
export async function POST(request) {
 if(!configured()) return unavailable();
 const origin=request.headers.get("origin");
 if(origin!=="https://espace-client-git-staging-auth-demo-opli3.vercel.app" || (request.headers.get("sec-fetch-site") && request.headers.get("sec-fetch-site")!=="same-origin")) return page("Requête refusée","<h1>Requête refusée</h1>",403);
 try{
   const form=await request.formData();
   const action=form.get("action"), email=norm(form.get("email"));
   if(action==="logout"){
     const token=tokenFrom(request);
     if(token){try{await auth("/logout?scope=local",{},token)}catch{}}
     return redirect(cookie("",0));
   }
   if(!allowed(email)) return login("Cette adresse n'est pas autorisée pour ce test.");
   if(action==="send"){
     const sent=await auth("/otp",{email,create_user:false});
     if(!sent.ok)return login(sent.status===429?"Patientez une minute avant de réessayer.":"Envoi impossible. Vérifiez la configuration du test.");
     return verifyPage(email);
   }
   if(action==="verify"){
     const code=String(form.get("code")||"");
     if(!/^\d{6}$/.test(code))return verifyPage(email,"Le code doit contenir six chiffres.");
     const result=await auth("/verify",{email,token:code,type:"email"});
     if(!result.ok || !result.data.access_token || !allowed(result.data.user?.email))return verifyPage(email,"Code incorrect ou expiré. Réessayez.");
     const live=await auth("/user",undefined,result.data.access_token);
     if(!live.ok || !allowed(live.data.email))return login("Session non valide.");
     const maxAge=Math.max(1,Math.min(1800,Number(result.data.expires_in)||1800));
     return redirect(cookie(result.data.access_token,maxAge));
   }
   return login("Action inconnue.");
 }catch{return login("Le test est temporairement indisponible. Réessayez.")}
}
