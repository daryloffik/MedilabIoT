<script setup lang="ts">
// One measure per chart (see DESIGN.md). Subpath imports on purpose, same reason.
import VisAxis from '@unovis/vue/components/axis'
import VisLine from '@unovis/vue/components/line'
import VisPlotband from '@unovis/vue/components/plotband'
import VisScatter from '@unovis/vue/components/scatter'
import VisXYContainer from '@unovis/vue/containers/xy-container'
import { computed } from 'vue'
import {
  ChartContainer,
  ChartCrosshair,
  ChartTooltip,
  ChartTooltipContent,
  componentToString,
  type ChartConfig,
} from '@/components/ui/chart'
import { fr } from '@/lib/rules'

const props = defineProps<{
  values: number[]
  labels: string[]
  label: string
  color: string
  yDomain: [number, number]
  digits?: number
  /** Normal range, drawn as a horizontal band */
  normal?: [number, number]
  /** Points above this get a red marker */
  alertAbove?: number
  /** Named time spans, in point indexes */
  spans?: { from: number; to: number; label: string }[]
}>()

type Point = { i: number; value: number }
const points = computed(() => props.values.map((value, i) => ({ i, value })))
const x = (d: Point) => d.i
const y = (d: Point) => d.value
const flagged = (d: Point) => (d.value > (props.alertAbove ?? Infinity) ? d.value : undefined)
const tickX = (i: number) => props.labels[i] ?? ''
const tickY = (v: number) => fr(v, props.digits ?? 0)

const config: ChartConfig = { value: { label: props.label, color: props.color } }
const tooltip = componentToString(config, ChartTooltipContent, {
  labelFormatter: (i: number | Date) => tickX(Number(i)),
})
</script>

<template>
  <ChartContainer
    :config="config"
    class="h-52"
    cursor
    role="img"
    :aria-label="`${label} : ${values.map((v, i) => `${labels[i]} ${tickY(v)}`).join(', ')}`"
  >
    <VisXYContainer :data="points" :y-domain="yDomain" :margin="{ left: 8, top: 16 }">
      <VisPlotband
        v-if="normal"
        axis="y"
        :from="normal[0]"
        :to="normal[1]"
        color="var(--success)"
      />
      <VisPlotband
        v-for="span in spans"
        :key="span.from"
        axis="x"
        :from="span.from"
        :to="span.to"
        :label-text="span.label"
        :label-size="11"
        label-position="top-left-inside"
        :label-offset-x="4"
        label-color="var(--muted-foreground)"
        color="var(--muted)"
      />
      <VisLine :x="x" :y="y" color="var(--color-value)" curve-type="linear" />
      <VisScatter v-if="alertAbove" :x="x" :y="flagged" color="var(--danger-solid)" :size="9" />
      <VisAxis
        type="x"
        :grid-line="false"
        :num-ticks="Math.min(values.length, 7)"
        :tick-format="tickX"
      />
      <VisAxis type="y" :num-ticks="4" :tick-format="tickY" />
      <ChartTooltip />
      <ChartCrosshair :template="tooltip" color="var(--color-value)" />
    </VisXYContainer>
  </ChartContainer>
</template>
