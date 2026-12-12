<script lang="ts" setup>
import type { StepperItemProps } from "reka-ui"
import type { HTMLAttributes } from "vue"
import { reactiveOmit } from "@vueuse/core"
import { cn } from "cn"
import { StepperItem, useForwardProps } from "reka-ui"

const props = defineProps<StepperItemProps & { class?: HTMLAttributes["class"] }>()

const delegatedProps = reactiveOmit(props, "class")

const forwarded = useForwardProps(delegatedProps)
</script>

<template>
  <StepperItem
    v-slot="slotProps"
    v-bind="forwarded"
    :class="cn('group flex items-center gap-3 rounded-lg border border-transparent p-3 data-[disabled]:pointer-events-none data-[state=inactive]:bg-muted data-[state=inactive]:text-muted-foreground data-[state=active]:border-info-solid data-[state=active]:bg-info data-[state=active]:text-info-foreground data-[state=completed]:bg-success data-[state=completed]:text-success-foreground', props.class)"
  >
    <slot v-bind="slotProps" />
  </StepperItem>
</template>
