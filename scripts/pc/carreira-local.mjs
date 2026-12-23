import {randomUUID} from 'node:crypto'
import assert from 'node:assert/strict'

// Only disposable emulator identities. Never send test credentials to a remote origin.
export async function abrirCarreira(page,url,{importar=false}={}){
 assert.equal(new URL(url).hostname,'127.0.0.1')
 const projectId=process.env.TERA_PROJECT==='demo-copa-tera'?'demo-copa-tera':'demo-futtera'
 const config={projectId,apiKey:projectId,demo:true}
 const email=randomUUID()+'@example.test',password=randomUUID()
 const signup=await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key='+projectId,{
  method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password,returnSecureToken:true})
 })
 assert.ok(signup.ok,'Auth local indisponível')
 const {localId}=await signup.json()
 assert.ok(localId)
 const member=await fetch('http://127.0.0.1:8787/v1/projects/'+projectId+'/databases/(default)/documents/teraMembers/'+localId,{
  method:'PATCH',headers:{Authorization:'Bearer owner','Content-Type':'application/json'},
  body:JSON.stringify({fields:{role:{stringValue:'admin'},club:{nullValue:null},since:{integerValue:String(Math.floor(Date.now()/1000))}}})
 })
 assert.ok(member.ok,'Firestore local indisponível')
 await page.route('http://127.0.0.1:8899/club/config',route=>route.fulfill({json:config,headers:{'Access-Control-Allow-Origin':new URL(url).origin}}))

 await page.goto(url)
 await page.locator('input[name=login]').fill(email)
 await page.locator('input[name=password]').fill(password)
 await page.getByRole('button',{name:'Entrar',exact:true}).click()
 if(importar)await page.evaluate(async()=>{
  const {initialCareer}=await import('/src/App.jsx')
  const original=initialCareer()
  original.teams[0].name='Clube Teste Legado'
  localStorage.setItem('copa-tera-v4',JSON.stringify(original))
 })
 page.once('dialog',async dialog=>{
  if(dialog.type()==='confirm'&&dialog.message().startsWith('Publicar no Firebase o progresso')&&dialog.message().includes('13 clubes?'))await dialog.accept()
  else await dialog.dismiss()
 })
 // A carreira é uma só para todos os administradores: só a primeira conta precisa criá-la.
 const criar=page.getByRole('button',{name:importar?/Importar.*navegador/:/Usar progresso publicado/})
 await criar.or(page.locator('.tera-header')).first().waitFor()
 if(importar||await criar.count())await criar.click().catch(async error=>{console.error((await page.locator('body').innerText()).slice(0,240));throw error})
 await page.locator('.tera-header').waitFor()
}

export async function observarMotor(p,mode){
  p.on('worker',w=>w.on('close',()=>console.log(mode,'worker encerrado')))
  await p.addInitScript(hold=>{
   const Base=window.Worker
   window.Worker=class extends Base{
    postMessage(data,...other){
     if(data?.drain)console.info('Motor drenando')
     return super.postMessage(data,...other)
    }
    constructor(...args){
     super(...args)
     let pending=false
     this.addEventListener('message',event=>{
      const {data}=event
      if(hold&&data?.complete===false){
       if(pending&&!window.released){
        event.stopImmediatePropagation()
        window.releaseMinute=()=>{
         window.released=true
         this.dispatchEvent(new MessageEvent('message',{data}))
        }
        return
       }
       pending=true
      }
      if(data?.error)console.error('Motor',data.error)
      if(data?.complete)console.info('Fim do cálculo')
     })
    }
   }
  },mode==='pular'&&process.env.RETER_MINUTO==='1')
  p.on('console',m=>{if(/^(Motor |Fim do cálculo)/.test(m.text()))console.log(mode,m.text().slice(0,200))})
}

export async function pularEmTelaCheia(p,click){
    if(process.env.RETER_MINUTO==='1')await p.waitForFunction(()=>!!window.releaseMinute)
    await click('Pular p/ Fim')
    if(process.env.RETER_MINUTO==='1'){
     await p.getByText(/Calculando lances restantes/).first().waitFor()
     await p.evaluate(()=>window.releaseMinute())
     console.log('Resposta pendente liberada após o clique')
    }
}
