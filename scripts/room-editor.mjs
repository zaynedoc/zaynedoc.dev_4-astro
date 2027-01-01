import express from 'express';
import { writeFile } from 'node:fs/promises';

// Only the local Vite dev server mounts this endpoint. Save data, never executable code.
export default function roomEditor() {
  return {
    name: '1118-room-editor',
    configureServer(server) {
      const app = express();
      app.post('/api/editor/save-room', express.json({ limit: '5mb' }), async (req, res) => {
        const local = ['127.0.0.1', '::1', '::ffff:127.0.0.1'];
        if (!local.includes(req.socket.remoteAddress) ||
            req.headers.origin !== 'http://' + req.headers.host) {
          return res.status(403).json({ error: 'Save from the local development server.' });
        }

        const { room, tilesetSrc, backgroundSrc, register } = req.body ?? {};
        if (typeof room?.id !== 'string' || !/^[a-z][a-z0-9_-]{0,63}$/i.test(room.id) ||
            !Array.isArray(room.tiles) || room.tiles.length !== room.cols * room.rows ||
            !tilesetSrc?.startsWith('/1118-sprites/tilesets/')) {
          return res.status(400).json({ error: 'Invalid room name or map data.' });
        }

        const file = new URL('../src/components/1118/rooms/' + room.id + '.json', import.meta.url);
        try {
          await writeFile(file, JSON.stringify({ room, tilesetSrc, backgroundSrc }) + '\n',
            { flag: register ? 'wx' : 'w' });
          res.json({ ok: true });
        } catch (error) {
          res.status(409).json({ error: error.code === 'EEXIST' ? 'Room already exists.' : 'Save failed.' });
        }
      });
      server.middlewares.use(app);
    },
  };
}
