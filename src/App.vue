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
          <a-menu-item key="promotions" @click="$router.push('/customers')">
            Customer Manager
          </a-menu-item>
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

// Detect if we are on the login page to hide the sidebar
const isLoginPage = computed(() => route.path === '/login');

// Highlight the correct menu item based on the URL
const currentRouteKey = computed(() => {
  if (route.path.startsWith('/products')) return 'products';
  if (route.path.startsWith('/orders')) return 'orders';
  if (route.path.startsWith('/promotions')) return 'promotions';
  if (route.path.startsWith('/customers')) return 'customers';
  return 'categories';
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

/* Push logout to bottom (optional) */
.logout-item { margin-top: auto; }
</style>
