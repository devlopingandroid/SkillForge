import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import Module from 'node:module'
import ts from 'typescript'
test('native server settings validate transport and clear tokens before changing server',async t=>{
 const data=new Map([['account-token','old-fixture-token']])
 const storage={getItemAsync:async k=>data.get(k)||null,setItemAsync:async(k,v)=>{data.set(k,v)},deleteItemAsync:async k=>{data.delete(k)}}
 const filename=path.resolve('src/account.ts')
 const compiled=ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText
 const mod=new Module(filename)
 mod.filename=filename
 mod.require=name=>name==='react-native'?{Platform:{OS:'android'}}:name==='expo-secure-store'?storage:Module.createRequire(filename)(name)
 mod._compile(compiled,filename)
 const api=mod.exports
 for(const url of ['http://evil.example','https://user:password@example.com','https://example.com/?token=secret','https://example.com/#token','not a url']){
 await assert.rejects(api.setApiBase(url))
 assert.equal(data.get('account-token'),'old-fixture-token')
 }
 await api.setApiBase('https://example.com/')
 assert.equal(data.has('account-token'),false)
 assert.equal(await api.getApiBase(),'https://example.com')
 data.set('account-token','same-server-fixture')
 await api.setApiBase('https://example.com')
 assert.equal(data.get('account-token'),'same-server-fixture')
 const request=t.mock.method(globalThis,'fetch',async()=>new Response(JSON.stringify({user:{name:'Sample'}}),{headers:{'Content-Type':'application/json'}}))
 await api.account('/auth/me')
 assert.equal(request.mock.calls[0].arguments[0],'https://example.com/auth/me')
 assert.equal(request.mock.calls[0].arguments[1].headers.Authorization,'Bearer same-server-fixture')
 await api.account('/auth/logout',{})
 assert.equal(data.has('account-token'),false)
 await api.setApiBase('http://127.0.0.1:8000')
 assert.equal(await api.getApiBase(),'http://127.0.0.1:8000')
})

