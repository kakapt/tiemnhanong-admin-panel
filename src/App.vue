<template>
  <a-config-provider>
    <div v-if="!isLoginPage" class="admin-layout">
      <div class="sidebar">
        <div class="logo">Admin Panel</div>
        <a-menu
          mode="inline"
          theme="dark"
          :selectedKeys="[currentRouteKey]"
        >
          <a-menu-item key="categories" @click="$router.push('/')">
            Category Manager
          </a-menu-item>
          <a-menu-item key="products" @click="$router.push('/products')">
            Product Manager
          </a-menu-item>
          <a-menu-item key="orders" @click="$router.push('/orders')">
            Order Manager
          </a-menu-item>
          <a-menu-item key="promotions" @click="$router.push('/promotions')">
            Promotions
          </a-menu-item>
          <a-menu-item key="customers" @click="$router.push('/customers')">
            Customer Manager
          </a-menu-item>
          <a-menu-item key="inventories" @click="$router.push('/inventories')">
            Inventory Manager
          </a-menu-item>

          <div style="flex: 1"></div>

          <a-menu-item key="logout" @click="handleLogout" class="logout-item">
            Logout
          </a-menu-item>
        </a-menu>
      </div>

      <div class="content">
        <router-view />
      </div>
    </div>

    <router-view v-else />
  </a-config-provider>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const isLoginPage = computed(() => route.path === '/login');

/**
 * Logic: Matches the URL path to the menu keys.
 * Using startsWith allows sub-routes (e.g. /products/new) to keep
 * the main "products" sidebar item active.
 */
const currentRouteKey = computed(() => {
  const path = route.path;
  if (path === '/') return 'categories'; // Strict match for home
  if (path.startsWith('/products')) return 'products';
  if (path.startsWith('/orders')) return 'orders';
  if (path.startsWith('/promotions')) return 'promotions';
  if (path.startsWith('/customers')) return 'customers';
  if (path.startsWith('/inventories')) return 'inventories';
  return '';
});

const handleLogout = () => {
  authStore.logout();
  router.push('/login');
};
</script>

<style>
/* Global Resets */
body { margin: 0; padding: 0; background: #f0f2f5; }

/* Layout Grid */
.admin-layout { display: flex; min-height: 100vh; }

.sidebar {
  width: 250px;
  background: #001529;
  color: white;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

/* Ensure the Menu takes up the sidebar height to allow flex logout */
.sidebar .ant-menu {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.logo {
  height: 64px;
  line-height: 64px;
  text-align: center;
  font-size: 20px;
  font-weight: bold;
  background: #002140;
  color: white;
}

.content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}

/* Styles for the Bottom Logout */
.logout-item {
  margin-top: auto !important;
  background-color: rgba(255, 77, 79, 0.1);
}
.logout-item:hover {
  background-color: #ff4d4f !important;
  color: white !important;
}
</style>
