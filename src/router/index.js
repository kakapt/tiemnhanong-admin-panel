import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import Login from '../views/auth/Login.vue';

const routes = [
  { path: '/login', component: Login },

  // Dynamic Imports (Lazy Loading)
  // These components will be split into separate .js files
  {
    path: '/',
    component: () => import('../views/category/CategoryManager.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/products',
    component: () => import('../views/product/ProductList.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/products/:id',
    component: () => import('../views/product/ProductEditor.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/orders',
    component: () => import('../views/order/OrderList.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/orders/:id',
    component: () => import('../views/order/OrderDetails.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/promotions',
    component: () => import('../views/promotion/CouponList.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/customers',
    component: () => import('../views/user/UserList.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/inventories',
    component: () => import('../views/inventory/InventoryList.vue'),
    meta: { requiresAuth: true }
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// Navigation Guard: Protect pages
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();

  if (to.meta.requiresAuth && !authStore.token) {
    next('/login');
  } else {
    next();
  }
});

export default router;
