import { albumSettings } from './album-settings';
import listeningData from './listening-stats.generated.json';
const normalize=(title:string)=>title.normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('en');
const settingsByAlbum=new Map(Object.entries(albumSettings.albums).map(([title,settings])=>[normalize(title),settings]));
export const libraryAlbums=listeningData.albums.map(album=>{
  const settings=settingsByAlbum.get(normalize(album.album));
  return {...album,notes:settings?.notes?.trim()?settings.notes:undefined,overviewFeatured:settings?.overviewFeatured===true,favorite:settings?.favorite===true};
});
