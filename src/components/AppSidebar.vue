<script setup lang="ts">
import { Frame, HardDriveDownload, Map, PieChart, TerminalSquare, Zap } from 'lucide-vue-next'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  type SidebarProps,
} from './ui/sidebar'
import NavMain from './NavMain.vue'
import TeamSwitcher from './TeamSwitcher.vue'
import NavUser from './NavUser.vue'

const props = withDefaults(defineProps<SidebarProps>(), {
  collapsible: 'icon',
})

// This is sample data.
const data = {
  user: {
    name: 'shadcn',
    email: 'm@example.com',
    avatar: '/avatars/shadcn.jpg',
  },
  teams: [
    {
      name: 'نظام تحصيل الفواتير الألي',
      logo: Zap,
      plan: 'للمناطق',
    },
  ],
  navMain: [
    {
      title: 'استيراد البيانات',
      url: '#',
      icon: HardDriveDownload,
      isActive: true,
      items: [
        {
          title: 'استيراد الفواتير',
          url: '/import-bill',
          pageName: 'import-bill', // Fixed: should match route meta pageName
          pageId: 1,
          requiredPermission: 'SELECT',
        },
        {
          title: 'استيراد الفترات',
          url: '/import-period',
          pageName: 'import-period', // Fixed: should match route meta pageName
          pageId: 2,
          requiredPermission: 'SELECT',
        },
        {
          title: 'استيراد المشتركين',
          url: '/import-customers',
          pageName: 'import-customers', // Fixed: should match route meta pageName
          pageId: 3,
          requiredPermission: 'SELECT',
        },
        {
          title: 'استيراد أمناء الصندوق',
          url: '/import-cashiers',
          pageName: 'import-cashiers', // Fixed: should match route meta pageName
          pageId: 4,
          requiredPermission: 'SELECT',
        },
      ],
    },
    {
      title: 'العمليات',
      url: '#',
      icon: TerminalSquare,
      isActive: true,
      items: [
        {
          title: 'تحصيل الفواتير',
          url: '/payments',
          pageName: 'payments', // Fixed: should match route meta pageName
          pageId: 5,
          requiredPermission: 'SELECT',
        },
        {
          title: 'معالجة المدفوعات',
          url: '/process-payment',
          pageName: 'process-payment', // Fixed: should match route meta pageName
          pageId: 6,
          requiredPermission: 'SELECT',
        },
      ],
    },
    // Add more menu items as needed
    // {
    //   title: 'التقارير',
    //   url: '#',
    //   icon: PieChart,
    //   isActive: true,
    //   items: [
    //     {
    //       title: 'تقارير التحصيل',
    //       url: '/reports-payments',
    //       pageName: 'reports-payments',
    //       pageId: 7,
    //       requiredPermission: 'SELECT'
    //     },
    //     {
    //       title: 'إشعارات الكهرباء',
    //       url: '/electricity-bill',
    //       pageName: 'electricity-bill',
    //       pageId: 8,
    //       requiredPermission: 'SELECT'
    //     },
    //   ],
    // },
  ],
  projects: [
    {
      name: 'Design Engineering',
      url: '#',
      icon: Frame,
    },
    {
      name: 'Sales & Marketing',
      url: '#',
      icon: PieChart,
    },
    {
      name: 'Travel',
      url: '#',
      icon: Map,
    },
  ],
}
</script>

<template>
  <Sidebar v-bind="props" side="right" collapsible="offcanvas">
    <SidebarHeader>
      <TeamSwitcher :teams="data.teams" />
    </SidebarHeader>
    <SidebarContent>
      <NavMain :items="data.navMain" />
      <!-- <NavProjects :projects="data.projects" /> -->
    </SidebarContent>
    <SidebarFooter>
      <NavUser :user="data.user" />
    </SidebarFooter>
    <SidebarRail />
  </Sidebar>
</template>

<style></style>
