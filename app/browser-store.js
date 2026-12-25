// Each record and its image blobs live in the same transaction. The DB is
// scoped to this browser profile and origin, with no shared server account.
const urls = new Map()

function display(row) {
  return {...row, photos:row.photos.map(({key,caption,blob}) => {
    if (!urls.has(key)) urls.set(key, URL.createObjectURL(blob))
    return {key,caption,localUrl:urls.get(key)}
  })}
}

function openLab() {
  return new Promise((resolve,reject) => {
    const open = indexedDB.open('plga-microlab',1)
    open.onupgradeneeded = () => {
      const rows = open.result.createObjectStore('records',{keyPath:'id'})
      rows.createIndex('uniqueName','uniqueName',{unique:true})
    }
    open.onsuccess = () => resolve(open.result)
    open.onerror = () => reject(open.error)
  })
}

function transact(db, method, row) {
  return new Promise((resolve,reject) => {
    const reading = method === 'GET'
    const tx = db.transaction('records',reading?'readonly':'readwrite')
    const records = tx.objectStore('records')
    let result, problem
    tx.oncomplete = () => resolve(result)
    tx.onabort = () => reject(problem || tx.error || new Error('保存失败，请重试。'))
    if (reading) {
      const all = records.getAll()
      all.onsuccess = () => { result = all.result }
      return
    }
    const request = records.get(row.id)
    request.onsuccess = () => {
      const old = request.result
      try {
        if ((old?.rev ?? 0) !== row.rev || (!old && method === 'DELETE')) {
          throw new Error('记录已在其他页面修改或删除，请刷新后核对。')
        }
        if (method === 'DELETE') {
          records.delete(row.id)
          return
        }
        const code = row.f.code.trim()
        const uniqueName = (row.sop?'s:':'b:') + code.toLowerCase()
        const photos = row.photos.map(({key,caption,file}) => {
          const blob = file || old?.photos.find(p=>p.key===key)?.blob
          if (!blob) throw new Error('图片读取失败，请重新选择。')
          return {key,caption,blob}
        })
        result = {...row, f:{...row.f,code}, uniqueName, photos, rev:row.rev+1}
        records.put(result)
      } catch (error) {
        problem = error
        tx.abort()
      }
    }
  })
}

export async function browserStore(method,row) {
  let db
  try {
    db = await openLab()
    const result = await transact(db,method,row)
    if (method === 'GET') return {list:result.map(display),after:''}
    const keep = new Set(result?.photos.map(p=>p.key))
    for (const [key,url] of urls) {
      if (key.startsWith(row.id+'/') && !keep.has(key)) {
        URL.revokeObjectURL(url)
        urls.delete(key)
      }
    }
    return result ? display(result) : {ok:true}
  } catch (error) {
    if (error.name === 'ConstraintError') throw new Error('编号或规程名称重复，请修改。')
    if (error.name === 'QuotaExceededError') throw new Error('浏览器空间不足，未保存。请先备份资料并释放空间。')
    if (error instanceof DOMException || !db) throw new Error('无法访问本机存储，请检查浏览器的网站数据权限。')
    throw error
  } finally {
    db?.close()
  }
}
