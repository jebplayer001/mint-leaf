import * as auth from '../services/auth.js';
import { saveImage } from '../services/upload.js';

export const login = async (req, res) =>
  res.json({ token: await auth.login(req.body?.email, req.body?.password) });

export const upload = async (req, res) =>
  res.status(201).json({ path: await saveImage(req.body, req.headers['content-type']) });
