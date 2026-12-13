// Student Space — Storage Engine

const storage = (() => {
    const cache = new Map(); let persistent = true;
    try { const k = 'pi-storage-probe'; window.localStorage.setItem(k,'1'); window.localStorage.removeItem(k); } catch (_) { persistent = false; }
    return { get persistent(){return persistent;}, getItem(k){if(cache.has(k))return cache.get(k);try{return window.localStorage.getItem(k);}catch(_){persistent=false;return null;}}, setItem(k,v){cache.set(k,String(v));try{window.localStorage.setItem(k,String(v));}catch(_){persistent=false;} const status=document.getElementById('storage-status');if(status)status.textContent=persistent?'Хранилище доступно. Экспортируйте данные перед заменой файла.':'Хранилище недоступно: изменения сохраняются только до закрытия файла. Используйте экспорт.'; } };
})();

export { storage };
