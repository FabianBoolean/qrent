<script setup>
/**
 * QR-Scanner mit Kamerabild und manueller Eingabe als Ausweichweg.
 * Die Komponente ruft keine API auf, sie meldet nur gültige Inventarnummern.
 * Die Kamera läuft, solange die Komponente angezeigt wird.
 *
 * Emits:
 * - detected: { inventoryNumber, source } – source ist 'camera' oder 'manual'.
 */
import { ref } from 'vue'
import { QrcodeStream, setZXingModuleOverrides } from 'vue-qrcode-reader'
import zxingWasmUrl from 'zxing-wasm/reader/zxing_reader.wasm?url'
import { normalizeInventoryNumber } from '@/utils/inventoryNumber.js'
import { cameraErrorMessage, createDuplicateFilter } from '@/utils/qrScanner.js'

// Die Erkennungsdatei (WASM) kommt aus unserem eigenen Build statt von einem fremden CDN:
// So funktioniert der Scanner im Schulnetz, und es werden keine Daten an Dritte übertragen.
setZXingModuleOverrides({
  locateFile: (path, prefix) => (path.endsWith('.wasm') ? zxingWasmUrl : prefix + path),
})

const emit = defineEmits(['detected'])

const cameraReady = ref(false)
const cameraError = ref('')
const scanHint = ref('')
const manualInput = ref('')
const manualForm = ref(null)
const shouldReport = createDuplicateFilter()

const manualRules = [
  (value) => !!normalizeInventoryNumber(value) || 'Die Inventarnummer hat 8 Ziffern.',
]

/**
 * Verarbeitet die vom Kamerabild erkannten Codes.
 * @param {Array<{ rawValue: string }>} detectedCodes Erkannte Codes des aktuellen Bildes.
 */
function onDetect(detectedCodes) {
  for (const { rawValue } of detectedCodes) {
    if (!shouldReport(rawValue)) continue

    const inventoryNumber = normalizeInventoryNumber(rawValue)
    if (!inventoryNumber) {
      scanHint.value = 'Dieser QR-Code ist kein QRent-Etikett.'
      continue
    }

    scanHint.value = ''
    // Kurze Vibration als Rückmeldung, wo das Gerät es unterstützt (nicht am iPhone).
    navigator.vibrate?.(100)
    emit('detected', { inventoryNumber, source: 'camera' })
  }
}

/** Meldet eine händisch eingegebene Nummer, z. B. bei defekter Kamera oder USB-Handscanner. */
async function submitManual() {
  const { valid } = await manualForm.value.validate()
  if (!valid) return

  emit('detected', {
    inventoryNumber: normalizeInventoryNumber(manualInput.value),
    source: 'manual',
  })
  manualForm.value.reset()
}
</script>

<template>
  <div>
    <v-alert v-if="cameraError" type="warning" variant="tonal" class="mb-4" role="alert">
      {{ cameraError }}
    </v-alert>
    <div v-else class="qr-scanner-camera mb-4">
      <QrcodeStream
        @detect="onDetect"
        @camera-on="cameraReady = true"
        @error="cameraError = cameraErrorMessage($event)"
      >
        <div v-if="!cameraReady" class="d-flex flex-column align-center justify-center h-100">
          <v-progress-circular indeterminate color="white" class="mb-2" />
          <span class="text-white">Kamera wird gestartet …</span>
        </div>
        <div v-else class="qr-scanner-target" aria-hidden="true" />
      </QrcodeStream>
    </div>

    <v-alert v-if="scanHint" type="info" variant="tonal" density="compact" class="mb-4">
      {{ scanHint }}
    </v-alert>

    <p class="text-body-2 mb-2">Kamera geht nicht? Nummer vom Etikett eingeben:</p>
    <v-form ref="manualForm" class="d-flex ga-2 align-start" @submit.prevent="submitManual">
      <v-text-field
        v-model="manualInput"
        :rules="manualRules"
        validate-on="submit"
        label="Inventarnummer"
        placeholder="0101 0002"
        class="flex-grow-1"
        inputmode="numeric"
        autocomplete="off"
      />
      <v-btn type="submit" color="primary" height="56">Übernehmen</v-btn>
    </v-form>
  </div>
</template>

<style scoped>
.qr-scanner-camera {
  position: relative;
  aspect-ratio: 1;
  max-height: 60vh;
  margin-inline: auto;
  overflow: hidden;
  background: #000;
  border-radius: 8px;
}

/* Zielrahmen in der Bildmitte, zeigt, wohin der QR-Code gehalten werden soll. */
.qr-scanner-target {
  position: absolute;
  inset: 20%;
  border: 3px solid rgba(255, 255, 255, 0.9);
  border-radius: 12px;
  box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.35);
}
</style>
