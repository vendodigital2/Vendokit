type MailInput={to:string;subject:string;html:string};
export async function sendTransactionalEmail(input:MailInput):Promise<boolean>{
 const key=process.env.RESEND_API_KEY;const from=process.env.EMAIL_FROM;
 if(!key||!from)return false;
 const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({from,to:[input.to],subject:input.subject,html:input.html})});
 return response.ok;
}
export function emailLayout(title:string,body:string):string{
 const logo=(process.env.NEXT_PUBLIC_SITE_URL||'')+'/brand/logo-complet.png';
 return '<!doctype html><html lang="fr"><body style="margin:0;background:#f3f6ff;font-family:Arial,sans-serif;color:#0b1020;padding:24px"><main style="max-width:600px;margin:auto;background:#fff;border-radius:16px;padding:28px"><img src="'+logo+'" alt="Vendokit" style="width:220px;max-width:100%;height:auto"><h1>'+title+'</h1><div style="font-size:16px;line-height:1.6">'+body+'</div><p style="margin-top:28px"><a href="'+(process.env.NEXT_PUBLIC_SITE_URL||'')+'" style="color:#1d4ed8">Ouvrir Vendokit</a></p><p style="color:#667085;font-size:12px">Besoin d’aide ? Contacte le support depuis Vendokit.</p></main></body></html>';
}