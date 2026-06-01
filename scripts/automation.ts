#!/usr/bin/env ts-node
/**
 * Standalone automation script
 * Run with: npx ts-node scripts/automation.ts
 * Or: npm run automation
 */

// Load env variables
import { config } from 'dotenv'
config({ path: '.env.local' })

import { runAutomation } from '../src/lib/automation/engine'

async function main() {
  console.log('================================================')
  console.log('🤖 AI News Portal - Automation Script')
  console.log('================================================')
  console.log(`⏰ Started: ${new Date().toLocaleString('id-ID')}`)
  console.log('')

  const startTime = Date.now()

  try {
    const result = await runAutomation()
    const duration = ((Date.now() - startTime) / 1000).toFixed(1)

    console.log('')
    console.log('================================================')
    console.log('📊 HASIL OTOMASI')
    console.log('================================================')
    console.log(`✅ Berhasil diproses : ${result.processed}`)
    console.log(`⏭  Dilewati (duplikat): ${result.skipped}`)
    console.log(`❌ Gagal             : ${result.failed}`)
    console.log(`📡 Total di-fetch    : ${result.fetched}`)
    console.log(`⏱  Durasi            : ${duration}s`)

    if (result.errors.length > 0) {
      console.log('')
      console.log('⚠️  ERRORS:')
      result.errors.forEach((e) => console.log(`  - ${e}`))
    }

    console.log('================================================')
    console.log(`⏰ Selesai: ${new Date().toLocaleString('id-ID')}`)
    process.exit(0)
  } catch (error) {
    console.error('💥 Fatal error:', error)
    process.exit(1)
  }
}

main()
