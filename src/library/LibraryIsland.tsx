import { useEffect, useState } from 'react';
import LibraryView, { type Album } from './library-view';
import type { LibraryOverviewData } from './library-overview';
export default function LibraryIsland({ albums: initialAlbums, overview }: {albums: Album[]; overview: LibraryOverviewData}) {
  const [albums,setAlbums]=useState(initialAlbums);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState(false);
  useEffect(()=>{
    let active=true;
    let completed=false;
    let pending=false;
    async function loadTracks() {
      if(completed || pending || !location.hash || location.hash==='#albums') return;
      pending=true; setLoading(true); setError(false);
      try {
        const response=await fetch('/data/library.json');
        if(!response.ok) throw new Error('Track data unavailable');
        const fullAlbums=await response.json() as Album[];
        if(active) { setAlbums(fullAlbums); completed=true; }
      } catch { if(active) setError(true); }
      finally { pending=false; if(active) setLoading(false); }
    }
    loadTracks();
    const retry=()=>{ void loadTracks(); };
    window.addEventListener('hashchange',retry);
    window.addEventListener('online',retry);
    return ()=>{active=false;window.removeEventListener('hashchange',retry);window.removeEventListener('online',retry);};
  },[]);
  return <><LibraryView albums={albums} overview={overview}/>{loading && <span className="sr-only" role="status">Loading tracks</span>}{error && <div role="alert" style={{position:'fixed',bottom:'1rem',right:'1rem',background:'white',color:'#123c5c',padding:'1rem',zIndex:20}}>Tracks could not load. <button type="button" onClick={()=>location.reload()}>Retry</button></div>}</>;
}
