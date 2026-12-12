import fs from 'node:fs'
import {normalizeLegacy} from '../src/legacy-catalog.ts'
const source=process.argv[2]||'D:/work/education/SkillForgeData/final-data/production-data.json'
const result=normalizeLegacy(JSON.parse(fs.readFileSync(source,'utf8')))
fs.writeFileSync('data/dsa.json',JSON.stringify(result.questions))
fs.writeFileSync('data/dsa-import-report.json',JSON.stringify({...result,questions:undefined},null,2))
console.log(result.questions.length,'canonical problems;',result.rejected,'rejected associations')

