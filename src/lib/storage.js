// localStorage that never throws, even in private mode
export const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* storage disabled */ } },
  del(k) { try { localStorage.removeItem(k); } catch { /* storage disabled */ } },
};
