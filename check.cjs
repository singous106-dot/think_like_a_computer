const {chromium}=require('playwright-core');
(async()=>{
let browser=await chromium.launch({channel:'chrome'})
try{
let p=await browser.newPage({viewport:{width:1380,height:900}})
p.on('pageerror',e=>console.error(e.message))
await p.goto(require('node:url').pathToFileURL(require('node:path').join(__dirname,'data-structures','index.html')).href)
await p.waitForTimeout(350)
await p.screenshot({path:'desktop.png'})
console.log(await p.evaluate(()=>{
let report=[]
for(let k in catalog){
 if(k==='circular')continue
 key=k;init()
 while(pos<frames.length-1){
 let f=frames[pos],btn=f.options.length||f.answer===-1?document.querySelector('[data-answer="'+f.answer+'"]'):document.querySelector('[data-i="'+f.answer+'"]')
 btn.dispatchEvent(new MouseEvent('click',{bubbles:true}))
 if(frames[pos]===f)throw Error(k)
 }
 report.push([k,pos,frames[pos].a.join(),frames[pos].seq.join()])
}
key='bubble';init();return report
}))
await p.setViewportSize({width:390,height:844})
await p.screenshot({path:'mobile.png',fullPage:true})
await p.click('#auto');await p.click('#play');await p.waitForTimeout(1500);console.log(await p.evaluate(()=>pos))
}finally{await browser.close()}
})()
