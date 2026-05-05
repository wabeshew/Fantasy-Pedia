import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  listCreatures,
  listSpecies,
  getCreature,
  createCreature,
  updateCreature,
  deleteCreature,
} from './db.js';
import { generateCreatureImage } from './lib/gemini.js';
import { parseCreatureCsv } from './lib/csv.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '..', 'public');

const app = express();
app.use(express.json({ limit: '2mb' }));
app.use(express.static(PUBLIC_DIR));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
});

app.get('/api/creatures', (req, res) => {
  const species = req.query.species ? String(req.query.species) : undefined;
  res.json({
    creatures: listCreatures({ species }),
    species: listSpecies(),
  });
});

app.get('/api/creatures/:id', (req, res) => {
  const creature = getCreature(Number(req.params.id));
  if (!creature) return res.status(404).json({ error: 'not found' });
  res.json(creature);
});

app.post('/api/creatures', (req, res) => {
  try {
    const creature = createCreature(req.body ?? {});
    res.status(201).json(creature);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/creatures/:id', (req, res) => {
  try {
    const creature = updateCreature(Number(req.params.id), req.body ?? {});
    if (!creature) return res.status(404).json({ error: 'not found' });
    res.json(creature);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/creatures/:id', (req, res) => {
  const ok = deleteCreature(Number(req.params.id));
  if (!ok) return res.status(404).json({ error: 'not found' });
  res.status(204).end();
});

app.post('/api/creatures/:id/image', async (req, res) => {
  try {
    const creature = getCreature(Number(req.params.id));
    if (!creature) return res.status(404).json({ error: 'not found' });
    const imagePath = await generateCreatureImage(creature);
    const updated = updateCreature(creature.id, { image_path: imagePath });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/generate-image', async (req, res) => {
  try {
    const imagePath = await generateCreatureImage(req.body ?? {});
    res.json({ image_path: imagePath });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/creatures/import', upload.single('file'), (req, res) => {
  try {
    const text = req.file?.buffer?.toString('utf-8');
    if (!text) return res.status(400).json({ error: 'CSV ファイルが必要です' });
    const { rows, errors } = parseCreatureCsv(text);
    const created = [];
    for (const row of rows) {
      try {
        created.push(createCreature(row));
      } catch (err) {
        errors.push(`${row.name}: ${err.message}`);
      }
    }
    res.json({ imported: created.length, errors, creatures: created });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, () => {
  console.log(`Fantasy-Pedia is running on http://localhost:${PORT}`);
});
