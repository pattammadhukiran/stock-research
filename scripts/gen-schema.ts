// Writes src/schema/report.schema.json from the zod schema (zod v4 built-in JSON Schema export).
import { writeFileSync } from 'node:fs'
import { z } from 'zod'
import { Report } from '../src/schema/report'

const schema = z.toJSONSchema(Report, { io: 'input' })
writeFileSync(new URL('../src/schema/report.schema.json', import.meta.url), JSON.stringify(schema, null, 2) + '\n')
console.log('wrote src/schema/report.schema.json')
