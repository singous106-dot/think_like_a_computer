const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const p=await browser.newPage()
  const errs=[]
  p.on('pageerror',e=>errs.push(e.message))
  await p.goto(require('node:url').pathToFileURL(require('node:path').join(__dirname,'data-structures','index.html')).href+'#kmp')
  for(const width of [1380,375]){
   await p.setViewportSize({width,height:width>400?880:812})
   const report=await p.evaluate(()=>{
    const bad=[]
    for(const k of Object.keys(labs)){
     key=k;open=group();directory();init()
     $('#edit').click();$('#values').value='<>'
     $('#apply').click()
     if(!$('#error').textContent)throw Error('invalid '+k)
     $('#values').value=labs[k].examples[1];$('#apply').click()
     if(modal.open||data!==labs[k].examples[1])throw Error(k+' apply')
     $('#random').click()
     $('#reset').click()
     const f=frames[0]
     if(f.options.length){
      document.querySelector('[data-answer="'+((f.answer+1)%f.options.length)+'"]').click()
      if(pos!==0||!$('#feedback').textContent.includes('再试'))throw Error(k+' retry')
     }
     const clickRight=()=>document.querySelector(f.options.length?'[data-answer="'+f.answer+'"]':'[data-i="'+f.answer+'"]').click()
     clickRight()
     if(pos!==1)throw Error(k+' forward')
     $('#prev').click()
     if(pos!==0)throw Error(k+' undo')
     clickRight()
     if(pos!==1)throw Error(k+' redo')
     for(const idx of [0,Math.floor(frames.length/2),frames.length-1]){
      go(idx)
      for(const q of ['html','#visual','.control','#buttons','main']){
       const e=$(q)
       if(e.scrollWidth>e.clientWidth+3)bad.push([k,idx,q,e.scrollWidth,e.clientWidth])
      }
     }
     $('#auto').click();$('#play').click();$('#manual').click()
    }
    return bad
   })
   console.log(width,JSON.stringify(report.slice(0,12)),report.length)
   for(const id of ['kmp','adjList','nextval','bplus','critical']){
    await p.evaluate(id=>{key=id;open=group();directory();init();go(Math.floor(frames.length/2))},id)
    await p.waitForTimeout(250)
    await p.screenshot({path:id+width+'.png'})
   }
  }
  await p.click('#auto');await p.click('#play')
  const old=await p.evaluate(()=>pos)
  await p.waitForTimeout(1500)
  assert.ok(await p.evaluate(()=>pos)>old)
  assert.deepEqual(errs,[])
 }finally{await browser.close()}
})()
