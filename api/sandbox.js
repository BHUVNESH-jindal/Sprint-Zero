import { getQuickJS } from 'quickjs-emscripten'
import { parentPort, workerData } from 'node:worker_threads'

// This worker has no database imports. Each case gets a new guest heap.
// Capture serialization before loading the submission. No host bindings are
// exposed to guest code. Expected answers never enter this worker.
const engine = await getQuickJS()
const deadline = Date.now() + 1100
function execute({ code, name, inputs, asyncTask }, args) {
  const vm = engine.newContext()
  const handles = []
  const keep = (h) => {
    handles.push(h)
    return h
  }
  const take = (result) => {
    if (result.error) {
      result.error.dispose()
      throw Error('Execution failed')
    }
    return keep(result.value)
  }
  vm.runtime.setMemoryLimit(8 * 1024 * 1024)
  vm.runtime.setMaxStackSize(256 * 1024)
  vm.runtime.setInterruptHandler(() => Date.now() > deadline)
  try {
    const harness = take(
      vm.evalCode(`(()=>{
      const encode=JSON.stringify
      const input=${JSON.stringify(args)}
      globalThis.console={log(){}}
      return async fn=>{
        if(${asyncTask}){
          let count=0
          const request=async()=>{
            const status=input[0][count++]
            if(status==null)throw 'unavailable'
            return {status,body:'parcel'}
          }
          const result=await fn(request)
          return encode([result,count])
        }
        return encode(await fn(...input))
      }
    })()`),
    )
    // Separate compilation prevents user source from closing over the harness.
    for (const file of code.split('\n// file: ledger.js\n')) {
      take(vm.evalCode('"use strict";\n' + file))
    }
    const fn = take(vm.evalCode(name))
    const promise = take(vm.callFunction(harness, vm.undefined, fn))
    const jobs = vm.runtime.executePendingJobs()
    if (jobs.error) {
      jobs.error.dispose()
      throw Error('Job failed')
    }
    const state = vm.getPromiseState(promise)
    if (state.type === 'rejected') keep(state.error)
    if (state.type !== 'fulfilled') throw Error('Incomplete')
    const result = keep(state.value)
    if (vm.typeof(result) !== 'string') throw Error('Return a JSON value')
    const value = vm.getString(result)
    if (value.length > 4096) throw Error('Output too large')
    return JSON.parse(value)
  } finally {
    for (const handle of handles.reverse()) handle.dispose()
    vm.dispose()
  }
}
try {
  const results = workerData.inputs.map((args) => execute(workerData, args))
  parentPort.postMessage({ results })
} catch {
  parentPort.postMessage({
    error:
      Date.now() >= deadline
        ? 'Time limit reached.'
        : 'Execution failed. Check syntax, return value and memory use.',
  })
}
