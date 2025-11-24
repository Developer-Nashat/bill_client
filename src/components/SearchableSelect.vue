<script setup lang="ts">
import { ref, computed } from 'vue'
import { Check, ChevronsUpDown } from 'lucide-vue-next'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

const props = defineProps<{
  modelValue: string | number | undefined
  items: any[]
  label?: string
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  itemValue?: string // e.g., 'BRANCH_NO'
  itemLabel?: string // e.g., 'BRANCH_NAME'
  disabled?: boolean
}>()

const emit = defineEmits(['update:modelValue'])
const open = ref(false)

const selectedLabel = computed(() => {
  if (!props.modelValue) return props.placeholder || 'اختر...'
  const item = props.items.find((i) => getValue(i) === props.modelValue)
  return item ? getLabel(item) : props.placeholder || 'اختر...'
})

// Helper to handle both object keys and primitive arrays
const getValue = (item: any) => (props.itemValue ? item[props.itemValue] : item)
const getLabel = (item: any) => (props.itemLabel ? item[props.itemLabel] : item)
</script>

<template>
  <div class="space-y-2">
    <label v-if="label" class="text-right block text-sm font-medium text-gray-700">
      {{ label }}
    </label>
    <Popover v-model:open="open">
      <PopoverTrigger as-child>
        <Button
          variant="outline"
          role="combobox"
          :aria-expanded="open"
          class="justify-between w-full h-11 text-right"
          :disabled="disabled"
        >
          {{ selectedLabel }}
          <ChevronsUpDown class="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent class="w-[var(--radix-popover-trigger-width)] p-0" align="start">
        <Command>
          <CommandInput class="text-right py-2" :placeholder="searchPlaceholder || '... بحث'" />
          <CommandEmpty class="text-center py-2">{{ emptyText || 'لا توجد نتائج' }}</CommandEmpty>
          <CommandList>
            <CommandGroup>
              <CommandItem
                v-for="item in items"
                :key="getValue(item)"
                :value="getLabel(item)"
                class="text-right cursor-pointer"
                @select="
                  () => {
                    emit('update:modelValue', getValue(item))
                    open = false
                  }
                "
              >
                <Check
                  :class="
                    cn('mr-2 h-4 w-4', modelValue === getValue(item) ? 'opacity-100' : 'opacity-0')
                  "
                />
                {{ getLabel(item) }}
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  </div>
</template>
