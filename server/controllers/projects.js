import * as projects from '../services/projects.js';

export const list = (req, res) => res.json(projects.findAll(req.query));
export const one = (req, res) => res.json(projects.findBySlug(req.params.slug));
export const categories = (req, res) => res.json(projects.categories());
export const create = (req, res) => res.status(201).json(projects.create(req.body));
export const update = (req, res) => res.json(projects.update(req.params.id, req.body));

export function remove(req, res) {
  projects.remove(req.params.id);
  res.json({ ok: true });
}
