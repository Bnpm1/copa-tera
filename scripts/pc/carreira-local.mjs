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
  body:JSON.stringify({fields:{role:{stringValue:'admin'},since:{integerValue:String(Math.floor(Date.now()/1000))}}})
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
  if(dialog.type()==='confirm'&&dialog.message().startsWith('Criar a carreira no Firebase com ')&&dialog.message().includes('13 clubes?'))await dialog.accept()
  else await dialog.dismiss()
 })
 await page.getByRole('button',{name:importar?/Importar.*navegador/: 'Iniciar nova carreira'}).click().catch(async error=>{console.error((await page.locator('body').innerText()).slice(0,240));throw error})
 await page.getByRole('button',{name:'Jogadores',exact:true}).last().waitFor()
}
