import React from 'react'

export function screenGroup(load, dependencies, names) {
 let pending
 const resolve = () => pending ??= load().then(module => module.createScreens(dependencies()))
 return Object.fromEntries(names.split(' ').map(name => [name, deferScreen(resolve, name)]))
}

export function deferScreen(load,name){
 // A tab may outlive a deployment. A missing secondary chunk must never
 // unmount the session, the save controls or the competition menu.
 const Screen=React.lazy(()=>load().then(m=>({default:m[name]}),error=>{
  console.error('FutTera · painel indisponível',name,error)
  return {default:function Unavailable(){
   return React.createElement('section',{role:'alert','data-unavailable':name,className:'tera-panel p-4'},
    React.createElement('strong',null,'Este painel não carregou.'),
    React.createElement('p',null,'O menu continua disponível. Confira a conexão. Se o jogo foi atualizado, salve o progresso e recarregue a página ao terminar a partida.'))
  }}
 }))
 return function Deferred(props){
  return React.createElement(React.Suspense,{fallback:React.createElement('div',{className:'skeleton-screen',role:'status'},React.createElement('span',null,'Carregando…'),React.createElement('i'),React.createElement('i'),React.createElement('i'))},React.createElement(Screen,props))
 }
}
