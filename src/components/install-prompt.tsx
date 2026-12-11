'use client';
import { useEffect, useState } from 'react';
type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };
const DISMISS_KEY = 'vendokit-install-dismissed-at';
const DISMISS_DAYS = 7;
export function InstallPrompt() {
  const [promptEvent,setPromptEvent]=useState<InstallPromptEvent|null>(null);
  const [visible,setVisible]=useState(false);
  const [ios,setIos]=useState(false);
  const [updateReady,setUpdateReady]=useState(false);
  useEffect(()=>{
    const standalone=window.matchMedia('(display-mode: standalone)').matches || ('standalone' in navigator && Boolean((navigator as Navigator & {standalone?:boolean}).standalone));
    if(standalone)return;
    const dismissed=Number(localStorage.getItem(DISMISS_KEY)||0);
    if(dismissed && Date.now()-dismissed<DISMISS_DAYS*86400000)return;
    const isIos=/iphone|ipad|ipod/i.test(navigator.userAgent) && /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    if(isIos){setIos(true);setVisible(true);}
    const before=(event:Event)=>{event.preventDefault();setPromptEvent(event as InstallPromptEvent);setVisible(true);};
    const installed=()=>{setVisible(false);setPromptEvent(null);};
    window.addEventListener('beforeinstallprompt',before);
    window.addEventListener('appinstalled',installed);
    void navigator.serviceWorker?.getRegistration().then(reg=>{
      if(reg?.waiting)setUpdateReady(true);
      reg?.addEventListener('updatefound',()=>{
        const worker=reg.installing;
        worker?.addEventListener('statechange',()=>{if(worker.state==='installed'&&navigator.serviceWorker.controller)setUpdateReady(true);});
      });
    });
    return()=>{window.removeEventListener('beforeinstallprompt',before);window.removeEventListener('appinstalled',installed);};
  },[]);
  function dismiss(){localStorage.setItem(DISMISS_KEY,String(Date.now()));setVisible(false);}
  async function install(){if(!promptEvent)return;await promptEvent.prompt();const result=await promptEvent.userChoice;if(result.outcome==='accepted'){setVisible(false);setPromptEvent(null);}else dismiss();}
  function update(){void navigator.serviceWorker?.getRegistration().then(reg=>{if(reg?.waiting){reg.waiting.postMessage({type:'SKIP_WAITING'});navigator.serviceWorker.addEventListener('controllerchange',()=>window.location.reload(),{once:true});}});}
  return <>
    {visible&&<aside className="install-card" role="dialog" aria-label="Installer Vendokit">
      <button className="install-close" type="button" onClick={dismiss} aria-label="Fermer">×</button>
      <div className="install-brand"><img src="/brand/app-icon-192.png" alt="" width="48" height="48"/><div><strong>Installer Vendokit</strong><span>Retrouve Vendokit comme une application.</span></div></div>
      {ios?<div className="install-instructions"><p>Sur iPhone ou iPad avec Safari :</p><ol><li>Appuie sur <strong>Partager</strong>.</li><li>Choisis <strong>Sur l’écran d’accueil</strong>, puis Ajouter.</li></ol></div>:<button className="install-button" type="button" disabled={!promptEvent} onClick={()=>void install()}>Installer Vendokit</button>}
    </aside>}
    {updateReady&&<div className="update-banner" role="status"><span>Nouvelle version disponible.</span><button type="button" onClick={update}>Mettre à jour</button></div>}
  </>;
}