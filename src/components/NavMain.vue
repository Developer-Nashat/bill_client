<script setup lang="ts">
import type { LucideIcon } from 'lucide-vue-next'
import { ChevronLeft, Lock, LockKeyhole } from 'lucide-vue-next'
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from './ui/sidebar'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible'
import { useAuthStore } from '@/stores/auth'
import { computed } from 'vue'

interface SubMenuItem {
  title: string
  url: string
  pageName?: string
  pageId?: number
  requiredPermission?: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE'
}

interface MenuItem {
  title: string
  url: string
  icon?: LucideIcon
  isActive?: boolean
  items?: SubMenuItem[]
  pageName?: string
  pageId?: number
  requiredPermission?: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE'
}

const props = defineProps<{
  items: MenuItem[]
}>()

const auth = useAuthStore()

// Safe permission check wrapper
const hasPageAccess = (pageName?: string): boolean => {
  if (!pageName) return true // If no pageName specified, allow access
  return auth.hasPageAccess(pageName)
}

const hasPermission = (
  pageId?: number,
  operation?: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE',
): boolean => {
  if (!pageId || !operation) return true // If no permission specified, allow access
  return auth.hasPermission(pageId, operation)
}

// Check if a menu item is accessible
const isItemAccessible = (item: MenuItem): boolean => {
  // Check if menu item requires page access
  if (!hasPageAccess(item.pageName)) {
    return false
  }

  // Check if menu item requires specific CRUD permission
  if (!hasPermission(item.pageId, item.requiredPermission)) {
    return false
  }

  return true
}

// Check if a submenu item is accessible
const isSubItemAccessible = (subItem: SubMenuItem): boolean => {
  // Check page access
  if (!hasPageAccess(subItem.pageName)) {
    return false
  }
  // Check CRUD permission
  // if (!hasPermission(subItem.pageId, subItem.requiredPermission)) {
  //   return false
  // }

  return true
}

// Get all items (including inaccessible ones) with accessibility info
const itemsWithAccess = computed(() => {
  return props.items.map((item) => ({
    ...item,
    isAccessible: isItemAccessible(item),
    subItems: item.items
      ? item.items.map((subItem) => ({
          ...subItem,
          isAccessible: isSubItemAccessible(subItem),
        }))
      : [],
  }))
})

// Check if a menu item has any accessible subitems
const hasAccessibleSubItems = (item: (typeof itemsWithAccess.value)[0]) => {
  return item.subItems.some((subItem) => subItem.isAccessible)
}

// Check if a menu item should be collapsible (has subitems)
const shouldBeCollapsible = (item: (typeof itemsWithAccess.value)[0]) => {
  return item.items && item.items.length > 0
}
</script>

<template>
  <SidebarGroup>
    <SidebarGroupLabel>القائمة الرئيسية</SidebarGroupLabel>
    <SidebarMenu>
      <Collapsible
        v-for="item in itemsWithAccess"
        :key="item.title"
        as-child
        :default-open="item.isActive"
        class="group/collapsible"
      >
        <SidebarMenuItem>
          <!-- If item has subitems and should be collapsible -->
          <template v-if="shouldBeCollapsible(item)">
            <CollapsibleTrigger as-child>
              <SidebarMenuButton
                :tooltip="item.title"
                :class="{
                  'opacity-50 cursor-not-allowed': !item.isAccessible,
                  'cursor-pointer': item.isAccessible,
                }"
                :disabled="!item.isAccessible"
              >
                <component :is="item.icon" v-if="item.icon" />
                <span>{{ item.title }}</span>
                <div class="flex items-center mr-auto">
                  <Lock v-if="!item.isAccessible" class="w-3 h-3 mr-2 text-muted-foreground" />
                  <ChevronLeft
                    class="transition-transform duration-200 group-data-[state=open]/collapsible:-rotate-90"
                  />
                </div>
              </SidebarMenuButton>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarMenuSub>
                <SidebarMenuSubItem v-for="subItem in item.subItems" :key="subItem.title">
                  <SidebarMenuSubButton
                    as-child
                    :class="{
                      'opacity-50 cursor-not-allowed': !subItem.isAccessible,
                      'cursor-pointer': subItem.isAccessible,
                    }"
                    :disabled="!subItem.isAccessible"
                  >
                    <router-link
                      :to="subItem.isAccessible ? subItem.url : '#'"
                      class="flex items-center justify-between w-full"
                    >
                      <span>{{ subItem.title }}</span>
                      <LockKeyhole
                        v-if="!subItem.isAccessible"
                        class="w-3 h-3 text-muted-foreground"
                      />
                    </router-link>
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>
              </SidebarMenuSub>
            </CollapsibleContent>
          </template>

          <!-- If item doesn't have subitems or shouldn't be collapsible -->
          <template v-else>
            <SidebarMenuButton
              as-child
              :tooltip="item.title"
              :class="{
                'opacity-50 cursor-not-allowed': !item.isAccessible,
                'cursor-pointer': item.isAccessible,
              }"
              :disabled="!item.isAccessible"
            >
              <router-link
                :to="item.isAccessible ? item.url : '#'"
                class="flex items-center justify-between w-full"
              >
                <div class="flex items-center">
                  <component :is="item.icon" v-if="item.icon" />
                  <span>{{ item.title }}</span>
                </div>
                <Lock v-if="!item.isAccessible" class="w-3 h-3 text-muted-foreground" />
              </router-link>
            </SidebarMenuButton>
          </template>
        </SidebarMenuItem>
      </Collapsible>
    </SidebarMenu>
  </SidebarGroup>
</template>

<style scoped>
/* Additional styling for disabled states */
.cursor-not-allowed {
  cursor: not-allowed !important;
}

.opacity-50 {
  opacity: 0.5 !important;
}
</style>
