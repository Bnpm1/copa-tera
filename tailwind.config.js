// As classes neutras e de destaque seguem a paleta de tv/public/neo.css.
// O contraste de cada degrau equivale ao original do Tailwind.
export default {
 content:['./index.html','./src/**/*.{js,jsx}'],
 theme:{extend:{colors:{
  zinc:{50:'#f6f9ff',100:'#eaf1ff',200:'#d3def5',300:'#bccae8',400:'#9dafd6',500:'#7688b3',600:'#46567f',700:'#2b3863',800:'#18213f',900:'#0c1330',950:'#05070f'},
  amber:{50:'#fffde6',100:'#fff9c2',200:'#fff08a',300:'#ffe64d',400:'#ffd60a',500:'#f5c400',600:'#c79a00',700:'#8f6e00',800:'#5f4a08',900:'#40330d',950:'#241c05'},
  emerald:{100:'#d1faff',200:'#a3f3ff',300:'#6becff',400:'#19e3ff',500:'#00bcd9',600:'#0093ad',700:'#066b80',800:'#0a4d5e',900:'#0b3a49',950:'#061f29'}
 },fontSize:{xs:['13px','18px'],sm:['15px','22px']},borderRadius:{DEFAULT:'2px',md:'2px',lg:'2px',xl:'2px','2xl':'2px'}}},
 plugins:[]
};
