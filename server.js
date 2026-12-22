import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { tasks } from './labs.js'

const derive = promisify(scrypt)
const token = () => randomBytes(32).toString('hex')
function check(condition, message='Invalid request', status=400) {
  if (!condition) throw Object.assign(new Error(message), {status})
}
function field(value, max=1500, min=1) {
  check(typeof value==='string' && value.trim().length>=min && value.length<=max, 'Please check your field lengths.')
  return value.trim()
}

export function mount(server) {
  const testing = process.env.NODE_TEST_CONTEXT
  if (!testing) mkdirSync('.data',{recursive:true})
  const db = new DatabaseSync(testing ? ':memory:' : '.data/workspace.sqlite')
  server.httpServer?.once('close',()=>db.close())
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY, email TEXT UNIQUE, name TEXT, role TEXT,
      salt TEXT, hash BLOB, learning TEXT DEFAULT '{}'
    );
    CREATE TABLE IF NOT EXISTS sessions (sid TEXT PRIMARY KEY, uid INTEGER, expires INTEGER);
    CREATE TABLE IF NOT EXISTS briefs (
      id INTEGER PRIMARY KEY, owner INTEGER, task TEXT, title TEXT, question TEXT, open INTEGER DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS submissions (
      id INTEGER PRIMARY KEY, brief INTEGER, student INTEGER, code TEXT, explanation TEXT,
      status TEXT, feedback TEXT DEFAULT '', revision INTEGER DEFAULT 1, updated INTEGER,
      UNIQUE(brief, student)
    );
    CREATE TABLE IF NOT EXISTS versions (
      submission INTEGER, revision INTEGER, code TEXT, explanation TEXT, feedback TEXT,
      PRIMARY KEY(submission,revision)
    );
  `)
  const sql = query=>db.prepare(query)
  const limits=new Map()
  server.middlewares.use('/api',async(req,res)=>{
    res.setHeader('Content-Type','application/json')
    res.setHeader('Cache-Control','no-store')
    const send = value=>res.end(JSON.stringify(value))
    try {
      check(req.method==='POST' && req.headers['content-type']==='application/json')
      if(req.headers.origin) check(new URL(req.headers.origin).host===req.headers.host,'Origin mismatch',403)
      let body=''
      req.setEncoding('utf8')
      for await (const chunk of req) {
        body+=chunk
        check(body.length<=350000,'Request too large',413)
      }
      const data=JSON.parse(body)
      const action=req.url
      const sid=req.headers.cookie?.match(/(?:^|; *)sz=([a-f0-9]{64})/)?.[1]||''
      const user=sql('SELECT u.* FROM users u JOIN sessions s ON u.id=s.uid WHERE s.sid=? AND s.expires>?').get(sid,Date.now())
      function cookie(value,seconds){
        res.setHeader('Set-Cookie',`sz=${value}; HttpOnly; SameSite=Strict; Path=/api; Max-Age=${seconds}${req.socket.encrypted?'; Secure':''}`)
      }
      if(action==='/register'||action==='/login'){
        const ip=req.socket.remoteAddress
        const recent=(limits.get(ip)||[]).filter(x=>Date.now()-x<60000)
        check(recent.length<25,'Please wait a minute before trying again.',429)
        limits.set(ip,[...recent,Date.now()])
        const email=field(data.email,254).toLowerCase()
        check(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email),'Enter a valid email address.')
        field(data.password,128,8)
        const existing=sql('SELECT * FROM users WHERE email=?').get(email)
        const salt=existing?.salt||token()
        const hash=await derive(data.password,salt,64)
        let uid
        if(action==='/register'){
          check(['student','company'].includes(data.role))
          const result=sql('INSERT OR IGNORE INTO users(email,name,role,salt,hash) VALUES (?,?,?,?,?)').run(email,field(data.name,24),data.role,salt,hash)
          check(result.changes,'Email already registered. Sign in instead.')
          uid=result.lastInsertRowid
        }else{
          check(existing&&timingSafeEqual(existing.hash,hash),'Incorrect email or password.',401)
          uid=existing.id
        }
        const id=token()
        sql('DELETE FROM sessions WHERE sid=? OR expires<=?').run(sid,Date.now())
        sql('INSERT INTO sessions VALUES (?,?,?)').run(id,uid,Date.now()+604800000)
        cookie(id,604800)
        return send({ok:true})
      }
      if(action==='/logout'){
        sql('DELETE FROM sessions WHERE sid=?').run(sid)
        cookie('',0)
        return send({})
      }
      if(action==='/me')return send(user?{id:user.id,name:user.name,role:user.role,learning:JSON.parse(user.learning)}:null)
      check(user&&user.id===data.uid,'Account changed. Reload to sign in again.',401)
      const company=user.role==='company'
      if(action==='/board'){
        const visibility=company?'b.owner=?':'b.open=1 OR b.id IN (SELECT brief FROM submissions WHERE student=?)'
        const briefs=sql('SELECT b.*,u.name AS company FROM briefs b JOIN users u ON u.id=b.owner WHERE '+visibility+' ORDER BY b.id DESC').all(user.id)
        const entries=sql(`SELECT s.*,u.name FROM submissions s JOIN users u ON s.student=u.id
          JOIN briefs b ON b.id=s.brief WHERE ${company?'b.owner':'s.student'}=? ORDER BY s.updated DESC`).all(user.id)
        const history=sql('SELECT revision,code,explanation,feedback FROM versions WHERE submission=? ORDER BY revision DESC')
        for(const entry of entries)entry.history=history.all(entry.id)
        return send({briefs,entries})
      }
      if(company){
        if(action==='/publish'){
          check(tasks.some(t=>t.id===data.task))
          sql('INSERT INTO briefs(owner,task,title,question) VALUES(?,?,?,?)').run(user.id,data.task,field(data.title,80),field(data.question))
        }else if(action==='/toggle'){
          check(sql('UPDATE briefs SET open=1-open WHERE id=? AND owner=?').run(data.id,user.id).changes,'Brief unavailable',403)
        }else if(action==='/review'){
          check(['Changes requested','Shortlisted','Reviewed'].includes(data.status))
          check(sql(`UPDATE submissions SET status=?,feedback=?,updated=? WHERE id=? AND revision=?
            AND brief IN (SELECT id FROM briefs WHERE owner=?)`).run(data.status,field(data.feedback),Date.now(),data.id,data.revision,user.id).changes,'Submission unavailable or revised. Refresh and try again.',403)
        }else check(false,'Company access only',403)
      }else if(action==='/save'){
        const {name,goal,drafts,done,runs}=data.learning
        check(Number.isInteger(goal)&&goal>=1&&goal<=6)
        const clean={goal,drafts:{},done:{},runs:{}}
        for(const {id} of tasks){
          if(typeof drafts[id]==='string')clean.drafts[id]=drafts[id].slice(0,30000)
          if(Number.isSafeInteger(done[id])&&done[id]>0&&done[id]<=Date.now()+86400000)clean.done[id]=done[id]
          const r=runs?.[id]
          if(r&&[r.attempts,r.passed,r.time].every(Number.isSafeInteger))clean.runs[id]={attempts:r.attempts,passed:r.passed,time:r.time}
        }
        sql('UPDATE users SET name=?,learning=? WHERE id=?').run(field(name,24),JSON.stringify(clean),user.id)
      }else if(action==='/submit'){
        check(sql('SELECT id FROM briefs WHERE id=? AND open=1').get(data.id),'This brief is closed.')
        const code=field(data.code,30000), explanation=field(data.explanation)
        const old=sql('SELECT * FROM submissions WHERE brief=? AND student=?').get(data.id,user.id)
        if(!old){
          sql("INSERT INTO submissions(brief,student,code,explanation,status,updated) VALUES(?,?,?,?,'Pending',?)")
            .run(data.id,user.id,code,explanation,Date.now())
        }else{
          check(old.status==='Changes requested','Already submitted.')
          check(old.code!==code||old.explanation!==explanation,'Update your code or answer before resubmitting.')
          db.exec('BEGIN')
          try{
            sql('INSERT INTO versions VALUES(?,?,?,?,?)').run(old.id,old.revision,old.code,old.explanation,old.feedback)
            sql("UPDATE submissions SET code=?,explanation=?,status='Pending',feedback='',revision=revision+1,updated=? WHERE id=?")
              .run(code,explanation,Date.now(),old.id)
            db.exec('COMMIT')
          }catch(err){db.exec('ROLLBACK');throw err}
        }
      }else check(false,'Access denied',403)
      send({ok:true})
    }catch(error){
      res.statusCode=error.status||400
      send({error:error.status?error.message:'Unable to process request.'})
    }
  })
}
