// Run each submission in a disposable worker inside an opaque-origin frame.
function evaluateSubmission({data:{code,name,tests}}) {
  const logs=[]
  console.log=(...values)=>{
    if(logs.length<20) logs.push(values.join(' ').slice(0,500))
  }
  try {
    const create=new Function('"use strict";\n'+code+'\nreturn '+name)
    const results=tests.map(([args,expected])=>{
      try {
        const actual=create()(...args)
        const value=JSON.stringify(actual) ?? String(actual)
        return {ok:value===JSON.stringify(expected),value:value.slice(0,500)}
      } catch(e) {return {ok:false,value:String(e).slice(0,500)}}
    })
    postMessage({results,logs})
  } catch(e) {postMessage({error:String(e)})}
}

export function run(task,code) {
  return new Promise(resolve=>{
    const frame=document.createElement('iframe')
    frame.hidden=true
    frame.sandbox='allow-scripts'
    const channel=new MessageChannel()
    const finish=data=>{
      clearTimeout(timeout)
      channel.port1.close()
      frame.remove()
      resolve(data)
    }
    const timeout=setTimeout(()=>finish({error:'Time limit reached. Check your loops and try again.'}),3500)
    channel.port1.onmessage=e=>finish(e.data)
    frame.onload=()=>frame.contentWindow.postMessage({
      source:'onmessage='+evaluateSubmission.toString(),
      input:{code,name:task.starter.match(/function (\w+)/)[1],tests:task.tests}
    },'*',[channel.port2])
    frame.srcdoc=`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; worker-src blob:; script-src 'unsafe-inline' 'unsafe-eval'">
      <script>
        onmessage=({data,ports})=>{
          const worker=new Worker(URL.createObjectURL(new Blob([data.source],{type:'text/javascript'})))
          worker.onmessage=e=>{worker.terminate(); ports[0].postMessage(e.data)}
          worker.onerror=()=>ports[0].postMessage({error:'Worker failed to run.'})
          worker.postMessage(data.input)
        }
      </script>`
    document.body.append(frame)
  })
}
