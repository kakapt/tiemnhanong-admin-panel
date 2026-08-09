<template>
  <a-config-provider :locale="antdLocale">
    <div v-if="!isLoginPage" class="admin-layout">
      <div class="sidebar">
        <div class="logo">Bảng quản trị</div>
        <a-menu
          mode="inline"
          theme="dark"
          :selectedKeys="[currentRouteKey]"
        >
          <a-menu-item key="categories" @click="$router.push('/')">
            Quản lý danh mục
          </a-menu-item>
          <a-menu-item key="products" @click="$router.push('/products')">
            Quản lý sản phẩm
          </a-menu-item>
          <a-menu-item key="orders" @click="$router.push('/orders')">
            Quản lý đơn hàng
          </a-menu-item>
          <a-menu-item key="promotions" @click="$router.push('/promotions')">
            Khuyến mãi
          </a-menu-item>
          <a-menu-item key="customers" @click="$router.push('/customers')">
            Quản lý khách hàng
          </a-menu-item>
          <a-menu-item key="inventories" @click="$router.push('/inventories')">
            Quản lý kho hàng
          </a-menu-item>

          <div style="flex: 1"></div>

          <a-menu-item key="logout" @click="handleLogout" class="logout-item">
            Đăng xuất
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
import viVN from 'ant-design-vue/es/locale/vi_VN';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const antdLocale = viVN;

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