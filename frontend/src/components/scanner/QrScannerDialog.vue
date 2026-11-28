<script setup>
/**
 * Legt den QR-Scanner als Dialog über die Seite: am Handy im Vollbild, am Laptop als Fenster.
 * Schließen über X, „Abbrechen“, Esc oder Klick daneben. Beim Schließen wird der Scanner
 * entfernt und damit die Kamera sofort freigegeben.
 *
 * v-model: true = Dialog offen.
 * Emits:
 * - detected: wie bei QrScanner. Ob der Dialog danach offen bleibt, entscheidet die Seite.
 */
import { useDisplay } from 'vuetify'
import QrScanner from './QrScanner.vue'

const open = defineModel({ type: Boolean, default: false })
const emit = defineEmits(['detected'])
const { smAndDown } = useDisplay()
</script>

<template>
  <v-dialog v-model="open" :fullscreen="smAndDown" max-width="480">
    <v-card>
      <v-card-title class="d-flex align-center">
        <span class="flex-grow-1">QR-Code scannen</span>
        <v-btn
          icon="mdi-close"
          variant="text"
          aria-label="Scanner schließen"
          @click="open = false"
        />
      </v-card-title>
      <v-card-text>
        <!-- v-if statt v-show: Die Kamera läuft nur, solange der Scanner wirklich existiert. -->
        <QrScanner v-if="open" @detected="emit('detected', $event)" />
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn variant="text" @click="open = false">Abbrechen</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
