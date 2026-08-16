// lib/data.js
import { supabase } from './supabase';
import { db, addToQueue, isOnline, syncAll, checkConnectivity } from './sync';

let currentFarmId = localStorage.getItem('swinesync_active_farm') || null;

export const getActiveFarm = () => currentFarmId;
export const setActiveFarm = (id) => {
  currentFarmId = id;
  if (id) {
    localStorage.setItem('swinesync_active_farm', id);
  } else {
    localStorage.removeItem('swinesync_active_farm');
  }
};

function generateId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

function applyLocalOptions(records, options = {}) {
  let result = [...records];
  if (options.filters) {
    Object.entries(options.filters).forEach(([key, value]) => {
      if (typeof value === 'object') {
        Object.entries(value).forEach(([op, val]) => {
          if (op === 'gte') result = result.filter(r => r[key] >= val);
          else if (op === 'gt') result = result.filter(r => r[key] > val);
          else if (op === 'lte') result = result.filter(r => r[key] <= val);
          else if (op === 'lt') result = result.filter(r => r[key] < val);
          else if (op === 'eq') result = result.filter(r => r[key] === val);
          else if (op === 'neq') result = result.filter(r => r[key] !== val);
        });
      } else {
        result = result.filter(r => r[key] === value);
      }
    });
  }
  if (options.orderBy) {
    const { column, ascending } = options.orderBy;
    const asc = ascending !== false;
    result.sort((a, b) => {
      if (a[column] < b[column]) return asc ? -1 : 1;
      if (a[column] > b[column]) return asc ? 1 : -1;
      return 0;
    });
  }
  if (options.limit) {
    result = result.slice(0, options.limit);
  }
  return result;
}


// ------------------------------------------------------------------
// Fully implemented createAPI – supports offline‑first for any table
// ------------------------------------------------------------------
function createAPI(tableName) {
  // Global tables (no farm_id filtering)
  const isGlobal = ['profiles', 'farms', 'farm_members'].includes(tableName);

  return {
    async getAll(options = {}) {
      // If a non-global table is queried but no active farm is selected (e.g., new user), return empty data immediately
      if (!isGlobal && !currentFarmId) {
        return [];
      }

      let opts = { ...options };
      // Add farm_id filter automatically for non‑global tables
      if (!isGlobal && currentFarmId) {
        opts.filters = { ...opts.filters, farm_id: currentFarmId };
      }

      if (isOnline()) {
        try {
          let query = supabase.from(tableName).select('*');
          if (opts.filters) {
            Object.entries(opts.filters).forEach(([key, value]) => {
              if (typeof value === 'object') {
                Object.entries(value).forEach(([op, val]) => {
                  query = query.filter(key, op, val);
                });
              } else {
                query = query.eq(key, value);
              }
            });
          }
          if (opts.orderBy) {
            query = query.order(opts.orderBy.column, { ascending: opts.orderBy.ascending !== false });
          }
          if (opts.limit) {
            query = query.limit(opts.limit);
          }
          const { data, error } = await query;
          if (error) throw error;
          if (data && data.length > 0) {
            await db[tableName].bulkPut(data).catch(() => {});
          }
          
          // Smart merge: clean up local deleted records only if this was a full fetch for the farm
          const isFullFetch = !opts.limit && (!opts.filters || (Object.keys(opts.filters).length === 1 && opts.filters.farm_id));
          
          if (isFullFetch) {
            const remoteIds = new Set(data ? data.map(d => d.id) : []);
            const syncQueueItems = await db.syncQueue.where('table').equals(tableName).toArray().catch(() => []);
            const pendingInsertIds = new Set(syncQueueItems.filter(i => i.operation === 'insert').map(i => i.record.id));
            
            let localItems = await db[tableName].toArray().catch(() => []);
            if (!isGlobal && currentFarmId) {
              localItems = localItems.filter(item => item.farm_id === currentFarmId);
            }
            
            const idsToDelete = localItems
              .map(i => i.id)
              .filter(id => !remoteIds.has(id) && !pendingInsertIds.has(id));
              
            if (idsToDelete.length > 0) {
              await db[tableName].bulkDelete(idsToDelete).catch(() => {});
            }
          }
          
          let updatedLocalItems = await db[tableName].toArray().catch(() => []);
          return applyLocalOptions(updatedLocalItems, opts);
        } catch (err) {
          console.warn(`Online getAll failed for ${tableName}, falling back to local:`, err);
          checkConnectivity();
        }
      }

      // Offline fallback
      try {
        const localData = await db[tableName].toArray();
        return applyLocalOptions(localData, opts);
      } catch (localErr) {
        console.error(`Local read failed for ${tableName}:`, localErr);
        return [];
      }
    },

    async getById(id) {
      if (!isGlobal && !currentFarmId) {
        return null;
      }

      if (isOnline()) {
        try {
          let query = supabase.from(tableName).select('*').eq('id', id);
          if (!isGlobal && currentFarmId) {
            query = query.eq('farm_id', currentFarmId);
          }
          const { data, error } = await query.single();
          if (error && error.code !== 'PGRST116') throw error;
          if (data) {
            await db[tableName].put(data).catch(() => {});
          }
          return data || null;
        } catch (err) {
          console.warn(`Online getById failed for ${tableName}/${id}, falling back to local:`, err);
          checkConnectivity();
        }
      }
      try {
        return (await db[tableName].get(id)) || null;
      } catch (localErr) {
        console.error(`Local getById failed for ${tableName}/${id}:`, localErr);
        return null;
      }
    },

    async insert(record) {
      if (!isGlobal && !currentFarmId) {
        throw new Error("Cannot insert record: No active farm selected.");
      }

      const id = record.id || generateId();
      let newRecord = { ...record, id, updated_at: new Date().toISOString() };
      if (!isGlobal && currentFarmId && !newRecord.farm_id) {
        newRecord.farm_id = currentFarmId;
      }

      const saveOffline = async () => {
        await addToQueue(tableName, 'insert', newRecord);
        await db[tableName].put(newRecord);
        return newRecord;
      };

      if (!isOnline()) return saveOffline();

      try {
        // Remove auto‑generated fields if needed (e.g., id for notifications)
        let payload = { ...newRecord };
        if (tableName === 'notifications' && typeof payload.id === 'string') {
          delete payload.id;
        }
        if (tableName === 'health_records') {
          delete payload.notes; // example: remove computed field
        }
        const { data, error } = await supabase.from(tableName).insert([payload]).select();
        if (error) throw error;
        await db[tableName].put(data[0] || newRecord);
        return data[0];
      } catch (err) {
        console.warn(`Online insert failed for ${tableName}, falling back to local:`, err);
        checkConnectivity();
        return saveOffline();
      }
    },

    async update(id, updates) {
      if (!isGlobal && !currentFarmId) {
        throw new Error("Cannot update record: No active farm selected.");
      }

      const updatesWithTimestamp = { ...updates, updated_at: new Date().toISOString() };
      // For non‑global tables, ensure farm_id is not accidentally changed (optional)
      if (!isGlobal && currentFarmId && !updatesWithTimestamp.farm_id) {
        // keep existing farm_id – do nothing
      }

      const saveOffline = async () => {
        await addToQueue(tableName, 'update', { id, ...updatesWithTimestamp });
        const local = await db[tableName].get(id);
        if (local) {
          await db[tableName].put({ ...local, ...updatesWithTimestamp });
        }
        return { id, ...updatesWithTimestamp };
      };

      if (!isOnline()) return saveOffline();

      try {
        let payload = { ...updatesWithTimestamp };
        if (tableName === 'health_records') {
          delete payload.notes;
        }
        const { data, error } = await supabase.from(tableName).update(payload).eq('id', id).select();
        if (error) throw error;
        const updated = data[0] || { ...updatesWithTimestamp, id };
        await db[tableName].put(updated);
        return data[0];
      } catch (err) {
        console.warn(`Online update failed for ${tableName}, falling back to local:`, err);
        checkConnectivity();
        return saveOffline();
      }
    },

    async delete(id) {
      if (!isGlobal && !currentFarmId) {
        throw new Error("Cannot delete record: No active farm selected.");
      }

      const saveOffline = async () => {
        await addToQueue(tableName, 'delete', { id });
        await db[tableName].delete(id);
      };

      if (!isOnline()) return saveOffline();

      try {
        const { error } = await supabase.from(tableName).delete().eq('id', id);
        if (error) throw error;
        await db[tableName].delete(id);
      } catch (err) {
        console.warn(`Online delete failed for ${tableName}, falling back to local:`, err);
        checkConnectivity();
        return saveOffline();
      }
    },
  };
}



export const dataAPI = {
  pigs: createAPI('pigs'),
  breedings: createAPI('breedings'),
  farrowings: createAPI('farrowings'),
  weanings: createAPI('weanings'),
  feeding_schedules: createAPI('feeding_schedules'),
  feeding_logs: createAPI('feeding_logs'),
  inventory: createAPI('inventory'),
  inventory_restocks: createAPI('inventory_restocks'),
  feed_inventory: createAPI('feed_inventory'),
  feed_restocks: createAPI('feed_restocks'),
  financial_transactions: createAPI('financial_transactions'),
  growth_records: createAPI('growth_records'),
  mortality_records: createAPI('mortality_records'),
  health_records: createAPI('health_records'),
  profiles: createAPI('profiles'),
  notifications: createAPI('notifications'),
  farms: createAPI('farms'),
  farm_members: createAPI('farm_members'),
  audit_logs: createAPI('audit_logs'),
};
export async function getSingletonInventory() {
  const list = await dataAPI.inventory.getAll({ limit: 1 });
  if (list && list.length > 0) return list[0];
  
  // Create it dynamically if missing
  try {
    return await dataAPI.inventory.insert({
      feed_stock_kg: 0,
      min_threshold: 500,
      last_restock: new Date().toISOString().split('T')[0]
    });
  } catch(e) {
    return { feed_stock_kg: 0, min_threshold: 500, is_temporary: true };
  }
}
