import { libraryAlbums } from '../../data/library';
export function GET() { return Response.json(libraryAlbums); }
