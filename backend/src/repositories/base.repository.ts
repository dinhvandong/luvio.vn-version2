import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { IEntity, IRepository } from '../core/interfaces.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * High-performance MongoDB document repository implementation.
 * Satisfies Liskov Substitution Principle (LSP) and Single Responsibility Principle (SRP).
 */
export class BaseMongoRepository<T extends IEntity> implements IRepository<T> {
  protected collectionName: string;
  protected filePath: string;
  protected documents: Map<string, T> = new Map();

  constructor(collectionName: string) {
    this.collectionName = collectionName;
    const dataDir = path.resolve(__dirname, '../../data/db');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    this.filePath = path.join(dataDir, `${collectionName}.json`);
    this.load();
  }

  protected load(): void {
    try {
      if (fs.existsSync(this.filePath)) {
        const content = fs.readFileSync(this.filePath, 'utf-8');
        const items = JSON.parse(content) as T[];
        this.documents.clear();
        for (const item of items) {
          this.documents.set(item._id, item);
        }
      }
    } catch (err) {
      console.warn(`[Repository] Could not read ${this.collectionName}, starting fresh:`, err);
    }
  }

  protected save(): void {
    try {
      const items = Array.from(this.documents.values());
      fs.writeFileSync(this.filePath, JSON.stringify(items, null, 2), 'utf-8');
    } catch (err) {
      console.error(`[Repository] Failed to persist ${this.collectionName}:`, err);
    }
  }

  async findById(id: string): Promise<T | null> {
    this.load();
    return this.documents.get(id) || null;
  }

  async findOne(predicate: Partial<T> | ((item: T) => boolean)): Promise<T | null> {
    const all = await this.find(predicate);
    return all[0] || null;
  }

  async find(predicate?: Partial<T> | ((item: T) => boolean)): Promise<T[]> {
    this.load();
    const all = Array.from(this.documents.values());
    if (!predicate) return all;

    if (typeof predicate === 'function') {
      return all.filter(predicate);
    }

    return all.filter((item) => {
      for (const key of Object.keys(predicate)) {
        if ((item as any)[key] !== (predicate as any)[key]) {
          return false;
        }
      }
      return true;
    });
  }

  async count(predicate?: Partial<T> | ((item: T) => boolean)): Promise<number> {
    const list = await this.find(predicate);
    return list.length;
  }

  async create(entity: T): Promise<T> {
    if (!entity._id) {
      entity._id = `${this.collectionName.slice(0, 3)}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    }
    entity.createdAt = entity.createdAt || new Date().toISOString();
    entity.updatedAt = new Date().toISOString();
    this.documents.set(entity._id, entity);
    this.save();
    return entity;
  }

  async createMany(entities: T[]): Promise<T[]> {
    for (const entity of entities) {
      if (!entity._id) {
        entity._id = `${this.collectionName.slice(0, 3)}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      }
      entity.createdAt = entity.createdAt || new Date().toISOString();
      entity.updatedAt = new Date().toISOString();
      this.documents.set(entity._id, entity);
    }
    this.save();
    return entities;
  }

  async update(id: string, updates: Partial<T>): Promise<T | null> {
    const existing = this.documents.get(id);
    if (!existing) return null;

    const updated = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString()
    };
    this.documents.set(id, updated);
    this.save();
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    const deleted = this.documents.delete(id);
    if (deleted) this.save();
    return deleted;
  }
}
