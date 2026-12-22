import * as requests from '../services/requests.js';

export const create = (req, res) => res.status(201).json({ id: requests.create(req.body).id });
export const list = (req, res) => res.json(requests.findAll(req.query.status));
export const setStatus = (req, res) => res.json(requests.setStatus(req.params.id, req.body?.status));

export function remove(req, res) {
  requests.remove(req.params.id);
  res.json({ ok: true });
}
